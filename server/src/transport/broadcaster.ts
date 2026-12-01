import crypto from 'node:crypto';
import type { ClientToServerEvents, ServerToClientEvents } from '@tokka/shared';
import type { Server } from 'socket.io';
import { projectStateForPlayer, type EngineEffect } from '../engine/index.js';
import type { ServerRoomRecord } from './roomStore.js';
import { schedulePhaseTimer } from './timerManager.js';

export type TokkaIo = Server<ClientToServerEvents, ServerToClientEvents>;

export function applyEngineEffects(
  io: TokkaIo,
  rec: ServerRoomRecord,
  effects: EngineEffect[],
  onPhaseAdvance: (expectedPhase: Extract<EngineEffect, { type: 'schedule_phase' }>['expectedPhase'], roundNumber: number) => void,
): void {
  const victimId = rec.state.round?.victimId ?? null;

  for (const effect of effects) {
    switch (effect.type) {
      case 'broadcast_state': {
        for (const [playerId, socketId] of rec.socketsByPlayerId.entries()) {
          io.to(socketId).emit('room:state', projectStateForPlayer(rec.state, playerId));
        }
        break;
      }
      case 'schedule_phase':
        schedulePhaseTimer(rec, effect.delayMs, effect.expectedPhase, effect.roundNumber, onPhaseAdvance);
        break;
      case 'emit_buzzer_go': {
        for (const [playerId, socketId] of rec.socketsByPlayerId.entries()) {
          if (playerId !== victimId) {
            io.to(socketId).emit('game:buzzer_go', {
              roundNumber: effect.roundNumber,
              serverTimestampMs: effect.serverTimestampMs,
            });
          }
        }
        break;
      }
      case 'emit_false_start': {
        for (const [playerId, socketId] of rec.socketsByPlayerId.entries()) {
          if (playerId !== victimId) {
            io.to(socketId).emit('game:false_start', {
              roundNumber: effect.roundNumber,
              playerId: effect.playerId,
            });
          }
        }
        break;
      }
      case 'emit_slap_impact': {
        for (const [playerId, socketId] of rec.socketsByPlayerId.entries()) {
          const isVictim = playerId === victimId;
          io.to(socketId).emit('game:slap_impact', {
            roundNumber: effect.roundNumber,
            slapperId: isVictim ? null : effect.slapperId,
            impactAtMs: effect.impactAtMs,
          });
        }
        break;
      }
      case 'emit_emote':
        io.to(rec.state.roomCode).emit('game:emote_broadcast', {
          roundNumber: effect.roundNumber,
          playerId: effect.playerId,
          emote: effect.emote,
          sentAtMs: effect.sentAtMs,
        });
        break;
      case 'emit_toast':
        io.to(rec.state.roomCode).emit('room:toast', {
          id: crypto.randomUUID(),
          level: effect.level,
          message: effect.message,
        });
        break;
      case 'emit_error': {
        const socketId = rec.socketsByPlayerId.get(effect.playerId);
        if (socketId) {
          io.to(socketId).emit('room:error', { code: effect.code, message: effect.message });
        }
        break;
      }
    }
  }
}
