import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { ConsoleLogEntry, LogLevel } from '../types/rcon';

interface ConsolePanelProps {
  logs: ConsoleLogEntry[];
  onClearLogs: () => void;
  onExecuteCommand: (command: string) => Promise<void>;
}

const LEVEL_STYLES: Record<LogLevel, string> = {
  info: 'text-[var(--text-muted)]',
  warn: 'text-[var(--accent-amber)]',
  error: 'text-red-400',
  command: 'text-sky-300 font-semibold',
  response: 'text-[var(--accent-emerald)]',
};

export function ConsolePanel({ logs, onClearLogs, onExecuteCommand }: ConsolePanelProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isSending, setIsSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const command = input.trim();
    if (!command || isSending) return;

    setIsSending(true);
    setInput('');
    setHistory((prev) => [command, ...prev.slice(0, 49)]);
    setHistoryIndex(-1);

    try {
      await onExecuteCommand(command);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      if (history.length === 0) return;
      event.preventDefault();
      const nextIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (event.key === 'ArrowDown') {
      if (historyIndex < 0) return;
      event.preventDefault();
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setInput(nextIndex >= 0 ? history[nextIndex] : '');
    }
  };

  return (
    <section
      aria-labelledby="console-title"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col"
    >
      <div className="flex items-center justify-between mb-3">
        <h2 id="console-title" className="text-sm font-semibold">
          Живая консоль RCON
        </h2>
        <button
          type="button"
          onClick={onClearLogs}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
        >
          Очистить
        </button>
      </div>

      <div
        role="log"
        aria-live="polite"
        className="h-80 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-[var(--font-mono)] text-xs space-y-1"
      >
        {logs.length === 0 ? (
          <p className="text-[var(--text-muted)]">Ожидание логов сервера...</p>
        ) : (
          logs.map((entry) => (
            <div key={entry.id} className="leading-relaxed break-words">
              <span className="text-[var(--text-muted)]/60 mr-2 select-none">
                [{entry.timestamp}]
              </span>
              <span className={LEVEL_STYLES[entry.level]}>{entry.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите команду (например: help, list, save-all)..."
          className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-redstone)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="rounded-lg bg-[var(--accent-redstone)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-redstone-hover)] disabled:opacity-50 cursor-pointer transition-colors"
        >
          Выполнить
        </button>
      </form>
    </section>
  );
}
