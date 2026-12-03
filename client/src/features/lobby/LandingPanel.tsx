import { useState } from 'react';
import { AVATARS, PLAYER_NAME_MAX, PLAYER_NAME_MIN, ROOM_CODE_LENGTH, type AvatarId } from '@tokka/shared';
import { AvatarPreview } from '../../components/AvatarPreview';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useT } from '../../i18n/translations';
import { socketService } from '../../services/socket';

function initialRoomCode(): string {
  try {
    const code = new URLSearchParams(window.location.search).get('room') ?? '';
    return code.toUpperCase().slice(0, ROOM_CODE_LENGTH);
  } catch {
    return '';
  }
}

export function LandingPanel() {
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>('chintu');
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const t = useT();

  const trimmed = name.trim();
  const validName = trimmed.length >= PLAYER_NAME_MIN && trimmed.length <= PLAYER_NAME_MAX;
  const validCode = roomCode.trim().length === ROOM_CODE_LENGTH;

  const handleCreate = async () => {
    if (!validName || busy) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await socketService.createRoom(trimmed, avatarId);
    setBusy(false);
    if (!res.ok) setErrorMsg(res.message);
  };

  const handleJoin = async () => {
    if (!validName || !validCode || busy) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await socketService.joinRoom(roomCode.trim().toUpperCase(), trimmed, avatarId);
    setBusy(false);
    if (!res.ok) setErrorMsg(res.message);
  };

  return (
    <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-display font-bold text-sm uppercase tracking-wide">{t.nickname}</span>
          <input
            type="text"
            value={name}
            maxLength={PLAYER_NAME_MAX}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.nicknamePlaceholder}
            className="min-h-[48px] px-3 rounded-xl border-[3px] border-ink bg-white font-bold focus:outline-none focus:ring-2 focus:ring-sun-gold"
          />
          {name.length > 0 && !validName && (
            <span className="text-xs font-bold text-slap-red">{t.nameRule}</span>
          )}
        </label>

        <Button variant="primary" size="lg" disabled={!validName || busy} onClick={() => void handleCreate()}>
          {busy ? t.connecting : t.createRoom}
        </Button>

        <div className="flex items-center gap-2 text-xs font-bold text-soil-dark uppercase">
          <span className="h-[2px] flex-1 bg-ink/20" />
          <span>{t.orJoin}</span>
          <span className="h-[2px] flex-1 bg-ink/20" />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={roomCode}
            maxLength={ROOM_CODE_LENGTH}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            placeholder={t.codePlaceholder}
            className="w-32 min-h-[48px] px-3 rounded-xl border-[3px] border-ink bg-white font-mono font-bold uppercase tracking-widest text-center"
          />
          <Button variant="success" className="flex-1" disabled={!validName || !validCode || busy} onClick={() => void handleJoin()}>
            {t.join}
          </Button>
        </div>

        {errorMsg && <p className="text-sm font-bold text-slap-red">{errorMsg}</p>}
      </Card>

      <Card tone="parchment" className="flex flex-col gap-3">
        <span className="font-display font-bold text-sm uppercase tracking-wide">{t.pickAvatar}</span>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((a) => {
            const active = a.id === avatarId;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setAvatarId(a.id)}
                className={`min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 rounded-xl border-[3px] cursor-pointer transition-all active:translate-y-[2px] ${
                  active ? 'border-ink bg-sun-gold shadow-cartoon -translate-y-0.5' : 'border-ink/25 bg-sand-cream hover:border-ink hover:bg-sun-gold/40'
                }`}
              >
                <AvatarPreview avatarId={a.id} size={40} />
                <span className="text-xs font-bold leading-none">{t.avatars[a.id]}</span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
