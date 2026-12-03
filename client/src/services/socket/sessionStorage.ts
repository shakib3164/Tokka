import type { AvatarId } from '@tokka/shared';

const STORAGE_KEY = 'tokka_session_v1';

export interface StoredSession {
  roomCode: string;
  playerId: string;
  sessionToken: string;
  name: string;
  avatarId: AvatarId;
}

export function loadStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (!parsed.roomCode || !parsed.playerId || !parsed.sessionToken || !parsed.name || !parsed.avatarId) {
      return null;
    }
    return parsed as StoredSession;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredSession): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredSession(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
