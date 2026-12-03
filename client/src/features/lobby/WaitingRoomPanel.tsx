import { AVATARS, MAX_PLAYERS, MIN_PLAYERS, type ProjectedRoomState } from '@tokka/shared';
import { Check, Copy, Crown } from 'lucide-react';
import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useT } from '../../i18n/translations';
import { socketService } from '../../services/socket';
import { useGameStore } from '../../stores/gameStore';
import { HostSettingsPanel } from './HostSettingsPanel';

export function WaitingRoomPanel({ room, localPlayerId }: { room: ProjectedRoomState; localPlayerId: string | null }) {
  const pushToast = useGameStore((s) => s.pushToast);
  const t = useT();
  const me = room.players.find((p) => p.id === localPlayerId);
  const isHost = Boolean(me?.isHost);
  const humans = room.players.filter((p) => !p.isBot);
  const allHumansReady = humans.every((p) => p.ready);
  const canStart = isHost && room.players.length >= MIN_PLAYERS && allHumansReady;

  const copyInvite = async () => {
    const url = `${window.location.origin}/?room=${room.roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      pushToast({ id: String(Date.now()), level: 'success', message: `${t.copiedLink} (${room.roomCode})` });
    } catch {
      pushToast({ id: String(Date.now()), level: 'info', message: `${t.roomCodeToast}: ${room.roomCode}` });
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase text-soil-dark">{t.roomLabel}</span>
          <span className="font-mono text-2xl font-bold tracking-widest px-3 py-1 rounded-xl bg-parchment border-2 border-ink">
            {room.roomCode}
          </span>
          <Button variant="secondary" size="sm" onClick={() => void copyInvite()}>
            <Copy className="w-4 h-4" /> {t.copyLink}
          </Button>
        </div>
        <Badge tone="teal">{room.players.length} / {MAX_PLAYERS} {t.playersCount}</Badge>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <Card className="flex flex-col gap-3">
          <h3 className="font-display text-lg font-bold">{t.playersTitle}</h3>
          <div className="space-y-2 h-[218px] overflow-y-auto pr-1">
            {room.players.map((p) => (
              <div key={p.id} className="min-h-[58px] flex items-center justify-between gap-2 p-2 rounded-xl bg-parchment border-2 border-ink">
                <div className="flex items-center gap-2 min-w-0">
                  <AvatarPreview avatarId={p.avatarId} size={38} />
                  <span className="font-bold truncate">{p.name}{p.id === localPlayerId ? ` ${t.youTag}` : ''}</span>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
                  {p.isHost && <Badge tone="gold"><Crown className="w-3 h-3" /> {t.host}</Badge>}
                  {p.isBot && <Badge tone="plum">{t.bot}</Badge>}
                  {!p.connected && <Badge tone="red">{t.reconnecting}</Badge>}
                  {p.ready && <Badge tone="green"><Check className="w-3 h-3" /> {t.ready}</Badge>}
                </div>
              </div>
            ))}
          </div>

          {me && (
            <div className="pt-2 border-t-2 border-ink/15 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {AVATARS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => socketService.updateProfile({ avatarId: a.id })}
                    className={`p-1 rounded-full border-2 cursor-pointer ${
                      me.avatarId === a.id ? 'border-ink bg-sun-gold' : 'border-transparent hover:border-ink/40'
                    }`}
                  >
                    <AvatarPreview avatarId={a.id} size={34} />
                  </button>
                ))}
              </div>
              {!isHost && (
                <Button variant={me.ready ? 'secondary' : 'success'} className="w-full" onClick={() => socketService.toggleReady(!me.ready)}>
                  {me.ready ? t.unready : t.readyUp}
                </Button>
              )}
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <HostSettingsPanel settings={room.settings} isHost={isHost} humanCount={humans.length} />

          <Card className="flex flex-col gap-2">
            {isHost ? (
              <Button variant="primary" size="lg" disabled={!canStart} onClick={() => socketService.startMatch()}>
                {room.players.length < MIN_PLAYERS ? t.needPlayers : !allHumansReady ? t.waitingReady : t.startMatch}
              </Button>
            ) : (
              <p className="text-center font-bold text-sm text-soil-dark py-2">{t.waitingHostStart}</p>
            )}
            <Button variant="secondary" size="sm" onClick={() => socketService.leaveRoom()}>
              {t.leaveRoom}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
