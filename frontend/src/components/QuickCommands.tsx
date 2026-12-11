import { useState, type FormEvent } from 'react';

interface QuickCommandsProps {
  onRunCommand: (command: string) => Promise<void>;
  disabled?: boolean;
}

const PRESET_COMMANDS = [
  { label: 'Сохранить мир', command: 'save-all' },
  { label: 'День', command: 'time set day' },
  { label: 'Ночь', command: 'time set night' },
  { label: 'Ясно', command: 'weather clear' },
  { label: 'Дождь', command: 'weather rain' },
];

export function QuickCommands({ onRunCommand, disabled }: QuickCommandsProps) {
  const [broadcast, setBroadcast] = useState('');

  const handleBroadcast = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = broadcast.trim();
    if (!text) return;
    await onRunCommand(`say ${text}`);
    setBroadcast('');
  };

  const handleStop = async () => {
    if (window.confirm('Остановить сервер Minecraft?')) {
      await onRunCommand('stop');
    }
  };

  return (
    <section
      aria-labelledby="quick-commands-title"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="quick-commands-title" className="text-sm font-semibold">
          Быстрые команды
        </h2>
        <button
          type="button"
          disabled={disabled}
          onClick={() => void handleStop()}
          className="rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer transition-colors"
        >
          Стоп сервера
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_COMMANDS.map((item) => (
          <button
            key={item.command}
            type="button"
            disabled={disabled}
            onClick={() => void onRunCommand(item.command)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-redstone)] disabled:opacity-50 cursor-pointer transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleBroadcast} className="flex gap-2">
        <input
          type="text"
          value={broadcast}
          onChange={(e) => setBroadcast(e.target.value)}
          disabled={disabled}
          placeholder="Объявление в чат (/say)..."
          className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-redstone)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={disabled || !broadcast.trim()}
          className="rounded-lg bg-[var(--accent-redstone)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-redstone-hover)] disabled:opacity-50 cursor-pointer transition-colors"
        >
          Отправить
        </button>
      </form>
    </section>
  );
}
