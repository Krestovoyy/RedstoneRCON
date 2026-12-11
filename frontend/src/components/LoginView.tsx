import { useState, type FormEvent } from 'react';
import { isMockMode } from '../api';
import { useRconSession } from '../context/RconContext';

export function LoginView() {
  const { connect, isConnecting, authError, clearError } = useRconSession();

  const [host, setHost] = useState(
    () => localStorage.getItem('redstone_last_host') ?? 'play.redstone.local',
  );
  const [port, setPort] = useState(
    () => localStorage.getItem('redstone_last_port') ?? '25575',
  );
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const errorMessage = validationError ?? authError;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const parsedPort = Number(port);
    if (!host.trim()) {
      setValidationError('Введите адрес сервера (host).');
      return;
    }
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      setValidationError('Порт должен быть целым числом от 1 до 65535.');
      return;
    }
    if (!password.trim()) {
      setValidationError('Введите RCON-пароль.');
      return;
    }

    await connect({
      host: host.trim(),
      port: parsedPort,
      password,
    });
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl"
      >
        <header className="mb-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-3 w-3 rounded-full bg-[var(--accent-redstone)]"
                aria-hidden="true"
              />
              <h1 id="login-title" className="text-xl font-semibold tracking-tight">
                RedstoneRCON
              </h1>
            </div>
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-muted)]">
              {isMockMode ? 'Mock API' : 'FastAPI'}
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Подключитесь к серверу Minecraft для управления консолью и игроками.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="rcon-host" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Хост сервера
              </label>
              <input
                id="rcon-host"
                type="text"
                value={host}
                onChange={(e) => {
                  setHost(e.target.value);
                  if (authError) clearError();
                }}
                placeholder="127.0.0.1"
                autoComplete="off"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-redstone)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rcon-port" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Порт
              </label>
              <input
                id="rcon-port"
                type="number"
                min={1}
                max={65535}
                value={port}
                onChange={(e) => {
                  setPort(e.target.value);
                  if (authError) clearError();
                }}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-redstone)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rcon-password" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Пароль RCON
            </label>
            <input
              id="rcon-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (authError) clearError();
              }}
              placeholder="••••••••"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-redstone)] focus:outline-none"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isConnecting}
            className="w-full rounded-lg bg-[var(--accent-redstone)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-redstone-hover)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isConnecting ? 'Подключение...' : 'Подключиться'}
          </button>
        </form>

        {isMockMode && (
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            Подсказка: в Mock-режиме подойдёт любой пароль, кроме <code className="font-mono text-[var(--text-primary)]">wrong</code> (имитация ошибки 401).
          </p>
        )}
      </section>
    </main>
  );
}
