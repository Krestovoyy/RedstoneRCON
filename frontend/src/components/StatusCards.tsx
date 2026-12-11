import type { ServerStatus } from '../types/rcon';

function formatUptime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}ч ${minutes}м`;
  if (minutes > 0) return `${minutes}м ${seconds}с`;
  return `${seconds}с`;
}

export function StatusCards({ status }: { status: ServerStatus | null }) {
  const tpsColor =
    !status || !status.online
      ? 'text-[var(--text-muted)]'
      : status.tps >= 19.5
        ? 'text-[var(--accent-emerald)]'
        : status.tps >= 17
          ? 'text-[var(--accent-amber)]'
          : 'text-[var(--accent-redstone)]';

  return (
    <section aria-label="Статус сервера" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="text-xs text-[var(--text-muted)]">Состояние</p>
        <p className="mt-1 flex items-center gap-2 text-lg font-semibold">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              status?.online ? 'bg-[var(--accent-emerald)]' : 'bg-[var(--accent-redstone)]'
            }`}
            aria-hidden="true"
          />
          {status ? (status.online ? 'Онлайн' : 'Офлайн') : '—'}
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{status?.version ?? 'Загрузка...'}</p>
      </article>

      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="text-xs text-[var(--text-muted)]">Игроки</p>
        <p className="mt-1 text-lg font-semibold tabular-nums">
          {status ? `${status.players_online} / ${status.players_max}` : '—'}
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Сейчас на сервере</p>
      </article>

      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="text-xs text-[var(--text-muted)]">TPS</p>
        <p className={`mt-1 text-lg font-semibold tabular-nums ${tpsColor}`}>
          {status ? status.tps.toFixed(2) : '—'}
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Норма: 20.00</p>
      </article>

      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="text-xs text-[var(--text-muted)]">Аптайм</p>
        <p className="mt-1 text-lg font-semibold tabular-nums">
          {status ? formatUptime(status.uptime_seconds) : '—'}
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">С момента запуска</p>
      </article>
    </section>
  );
}
