import { DashboardView } from './components/DashboardView';
import { LoginView } from './components/LoginView';
import { RconProvider, useRconSession } from './context/RconContext';

function AppShell() {
  const { session, disconnect } = useRconSession();

  if (!session) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-redstone)] shrink-0"
            aria-hidden="true"
          />
          <span className="font-semibold truncate">{session.serverName}</span>
          <span className="hidden sm:inline text-xs font-mono text-[var(--text-muted)]">
            {session.host}:{session.port}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void disconnect()}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-redstone)] transition-colors cursor-pointer shrink-0"
        >
          Отключиться
        </button>
      </header>

      <DashboardView />
    </div>
  );
}

export function App() {
  return (
    <RconProvider>
      <AppShell />
    </RconProvider>
  );
}
