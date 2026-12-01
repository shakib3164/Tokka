import type { AddressInfo } from 'node:net';
import type { ClientToServerEvents, ProjectedRoomState, RoomAckResponse, ServerToClientEvents } from '@tokka/shared';
import { io as ioc, type Socket } from 'socket.io-client';
import { afterEach, describe, expect, it } from 'vitest';
import { createTokkaServer } from '../../src/index.js';

type ClientSock = Socket<ServerToClientEvents, ClientToServerEvents>;

function waitFor<T>(fn: () => T | undefined, timeoutMs = 2000): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      const val = fn();
      if (val !== undefined) {
        clearInterval(timer);
        resolve(val);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        reject(new Error('Timed out waiting for condition'));
      }
    }, 15);
  });
}

describe('Socket.IO Victim anti-cheat redaction (integration)', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) await cleanups.pop()!();
  });

  it('never leaks slapperId or false-starter IDs to Victim socket before REVEAL_AND_SWAP', async () => {
    const srv = createTokkaServer();
    await new Promise<void>((r) => srv.httpServer.listen(0, '127.0.0.1', () => r()));
    const port = (srv.httpServer.address() as AddressInfo).port;
    const url = `http://127.0.0.1:${port}`;

    const clients: ClientSock[] = [ioc(url), ioc(url), ioc(url)];
    const states = new Map<ClientSock, ProjectedRoomState[]>();
    const falseStarts = new Map<ClientSock, string[]>();
    const buzzerGos = new Map<ClientSock, number>();
    const slapImpacts = new Map<ClientSock, Array<string | null>>();

    for (const c of clients) {
      states.set(c, []);
      falseStarts.set(c, []);
      buzzerGos.set(c, 0);
      slapImpacts.set(c, []);
      c.on('room:state', (s) => states.get(c)!.push(s));
      c.on('game:false_start', (p) => falseStarts.get(c)!.push(p.playerId));
      c.on('game:buzzer_go', () => buzzerGos.set(c, (buzzerGos.get(c) ?? 0) + 1));
      c.on('game:slap_impact', (p) => slapImpacts.get(c)!.push(p.slapperId));
    }

    cleanups.push(async () => {
      for (const c of clients) c.disconnect();
      await srv.close();
      await new Promise<void>((r) => srv.httpServer.close(() => r()));
    });

    const ack1 = await new Promise<RoomAckResponse>((r) =>
      clients[0]!.emit('room:create', { name: 'Anik', avatarId: 'chintu' }, r),
    );
    expect(ack1.ok).toBe(true);
    if (!ack1.ok) return;
    const roomCode = ack1.roomCode;

    const ack2 = await new Promise<RoomAckResponse>((r) =>
      clients[1]!.emit('room:join', { roomCode, name: 'Sara', avatarId: 'meera' }, r),
    );
    const ack3 = await new Promise<RoomAckResponse>((r) =>
      clients[2]!.emit('room:join', { roomCode, name: 'Kabir', avatarId: 'kabir' }, r),
    );
    if (!ack2.ok || !ack3.ok) throw new Error('Join failed');

    clients[1]!.emit('room:toggle_ready', { ready: true });
    clients[2]!.emit('room:toggle_ready', { ready: true });
    await waitFor(() => (states.get(clients[0]!)!.at(-1)?.players.every((p) => p.ready) ? true : undefined));

    clients[0]!.emit('room:start_match', {});
    const assigned = await waitFor(() => {
      const s = states.get(clients[0]!)!.at(-1);
      return s?.phase === 'ROLE_ASSIGN' ? s : undefined;
    });

    const victimId = assigned.round!.victimId;
    const byId = [
      { id: ack1.playerId, sock: clients[0]! },
      { id: ack2.playerId, sock: clients[1]! },
      { id: ack3.playerId, sock: clients[2]! },
    ];
    const victimSock = byId.find((x) => x.id === victimId)!.sock;
    const attackers = byId.filter((x) => x.id !== victimId);

    srv.dispatch(roomCode, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'ROLE_ASSIGN', roundNumber: 1 });
    await waitFor(() => (states.get(victimSock)!.at(-1)?.phase === 'BUZZER_COUNTDOWN' ? true : undefined));

    // Attacker 0 false-starts
    attackers[0]!.sock.emit('game:buzz', {});
    await waitFor(() => (falseStarts.get(attackers[1]!.sock)!.length === 1 ? true : undefined));

    expect(falseStarts.get(victimSock)).toEqual([]);
    expect(states.get(victimSock)!.at(-1)?.round?.lockedOutAttackerIds).toEqual([]);

    // Open BUZZER_DRAW and Attacker 1 slaps
    srv.dispatch(roomCode, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'BUZZER_COUNTDOWN', roundNumber: 1 });
    await waitFor(() => (buzzerGos.get(attackers[1]!.sock) === 1 ? true : undefined));
    expect(buzzerGos.get(victimSock)).toBe(0);

    attackers[1]!.sock.emit('game:buzz', {});
    await waitFor(() => (states.get(victimSock)!.at(-1)?.phase === 'SLAP_ANIMATION' ? true : undefined));

    expect(slapImpacts.get(victimSock)).toEqual([null]);
    expect(slapImpacts.get(attackers[0]!.sock)).toEqual([attackers[1]!.id]);

    srv.dispatch(roomCode, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'SLAP_ANIMATION', roundNumber: 1 });
    await waitFor(() => (states.get(victimSock)!.at(-1)?.phase === 'GUESS_PHASE' ? true : undefined));

    const victimGuessState = states.get(victimSock)!.at(-1)!;
    expect(victimGuessState.round?.slapperId).toBeNull();
    expect(victimGuessState.round?.lockedOutAttackerIds).toEqual([]);

    // Victim guesses and REVEAL_AND_SWAP reveals true slapper
    victimSock.emit('game:guess', { targetPlayerId: attackers[1]!.id });
    const revealed = await waitFor(() => {
      const s = states.get(victimSock)!.at(-1);
      return s?.phase === 'REVEAL_AND_SWAP' ? s : undefined;
    });
    expect(revealed.round?.slapperId).toBe(attackers[1]!.id);
  });
});
