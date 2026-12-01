import type { AddressInfo } from 'node:net';
import type { ClientToServerEvents, ErrorCode, ProjectedRoomState, RoomAckResponse, ServerToClientEvents } from '@tokka/shared';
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

describe('Socket.IO room validation, sessionToken reconnect & host migration', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) await cleanups.pop()!();
  });

  it('rejects malformed Zod payloads, restores sessionToken reconnects, and migrates host on leave', async () => {
    const srv = createTokkaServer();
    await new Promise<void>((r) => srv.httpServer.listen(0, '127.0.0.1', () => r()));
    const port = (srv.httpServer.address() as AddressInfo).port;
    const url = `http://127.0.0.1:${port}`;

    const c1: ClientSock = ioc(url);
    const c2: ClientSock = ioc(url);
    const errors: ErrorCode[] = [];
    let latestC2State: ProjectedRoomState | undefined;

    c1.on('room:error', (e) => errors.push(e.code));
    c2.on('room:state', (s) => {
      latestC2State = s;
    });

    cleanups.push(async () => {
      c1.disconnect();
      c2.disconnect();
      await srv.close();
      await new Promise<void>((r) => srv.httpServer.close(() => r()));
    });

    // Malformed payload triggers Zod INVALID_PAYLOAD
    const badAck = await new Promise<RoomAckResponse>((r) =>
      c1.emit('room:create', { name: 'X', avatarId: 'chintu' }, r),
    );
    expect(badAck.ok).toBe(false);
    await waitFor(() => (errors.includes('INVALID_PAYLOAD') ? true : undefined));

    const ack1 = await new Promise<RoomAckResponse>((r) =>
      c1.emit('room:create', { name: 'Anik', avatarId: 'chintu' }, r),
    );
    if (!ack1.ok) throw new Error('Create failed');

    const ack2 = await new Promise<RoomAckResponse>((r) =>
      c2.emit('room:join', { roomCode: ack1.roomCode, name: 'Sara', avatarId: 'meera' }, r),
    );
    if (!ack2.ok) throw new Error('Join failed');

    // Disconnect c2 and reconnect with same sessionToken on a fresh socket
    c2.disconnect();
    await waitFor(() => (srv.store.rooms.get(ack1.roomCode)?.state.players[1]?.connected === false ? true : undefined));

    const c2Reconnect: ClientSock = ioc(url);
    cleanups.push(async () => {
      c2Reconnect.disconnect();
    });
    c2Reconnect.on('room:state', (s) => {
      latestC2State = s;
    });

    const recAck = await new Promise<RoomAckResponse>((r) =>
      c2Reconnect.emit(
        'room:join',
        { roomCode: ack1.roomCode, name: 'Sara', avatarId: 'meera', sessionToken: ack2.sessionToken },
        r,
      ),
    );
    expect(recAck.ok).toBe(true);
    if (recAck.ok) expect(recAck.playerId).toBe(ack2.playerId);

    // Host leaves -> c2 becomes host
    c1.emit('room:leave', {});
    await waitFor(() => (latestC2State?.players.find((p) => p.id === ack2.playerId)?.isHost ? true : undefined));
    expect(latestC2State?.players).toHaveLength(1);
  });
});
