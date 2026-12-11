import type { PlayerAction, PlayerInfo } from '../types/rcon';

interface PlayersPanelProps {
  players: PlayerInfo[];
  busyPlayer: string | null;
  onAction: (playerName: string, action: PlayerAction) => Promise<void>;
}

export function PlayersPanel({ players, busyPlayer, onAction }: PlayersPanelProps) {
  return (
    <section
      aria-labelledby="players-title"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-3">
        <h2 id="players-title" className="text-sm font-semibold">
          Игроки онлайн
        </h2>
        <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-xs tabular-nums text-[var(--text-muted)]">
          {players.length}
        </span>
      </div>

      {players.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)] py-8 text-center">
          Сейчас на сервере нет игроков.
        </p>
      ) : (
        <ul className="space-y-2 overflow-y-auto">
          {players.map((player) => {
            const isBusy = busyPlayer === player.name;
            return (
              <li
                key={player.uuid}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium truncate">{player.name}</span>
                    {player.is_op && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        OP
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-[var(--text-muted)] shrink-0">
                    {player.ping_ms} ms
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] capitalize text-[var(--text-muted)]">
                    {player.gamemode}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onAction(player.name, player.is_op ? 'deop' : 'op')}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-[11px] hover:border-amber-400/60 disabled:opacity-50 cursor-pointer"
                    >
                      {player.is_op ? 'DeOP' : 'OP'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onAction(player.name, 'kick')}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-[11px] hover:border-amber-400/60 disabled:opacity-50 cursor-pointer"
                    >
                      Kick
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onAction(player.name, 'ban')}
                      className="rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] text-red-300 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      Ban
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
