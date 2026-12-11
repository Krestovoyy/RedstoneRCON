import { useCallback, useEffect, useState } from 'react';
import { rconClient } from '../api';
import type { ConsoleLogEntry, PlayerAction, PlayerInfo, ServerStatus } from '../types/rcon';
import { ConsolePanel } from './ConsolePanel';
import { PlayersPanel } from './PlayersPanel';
import { QuickCommands } from './QuickCommands';
import { StatusCards } from './StatusCards';

export function DashboardView() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [logs, setLogs] = useState<ConsoleLogEntry[]>([]);
  const [busyPlayer, setBusyPlayer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshServerData = useCallback(async () => {
    try {
      const [nextStatus, nextPlayers] = await Promise.all([
        rconClient.getStatus(),
        rconClient.getPlayers(),
      ]);
      setStatus(nextStatus);
      setPlayers(nextPlayers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления данных сервера.');
    }
  }, []);

  useEffect(() => {
    void refreshServerData();
    const timer = window.setInterval(() => {
      void refreshServerData();
    }, 5000);

    const unsubscribe = rconClient.subscribeLogs((entry) => {
      setLogs((prev) => [...prev.slice(-199), entry]);
    });

    return () => {
      window.clearInterval(timer);
      unsubscribe();
    };
  }, [refreshServerData]);

  const handleExecuteCommand = useCallback(
    async (command: string) => {
      try {
        await rconClient.executeCommand(command);
        await refreshServerData();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Не удалось выполнить команду.');
      }
    },
    [refreshServerData],
  );

  const handlePlayerAction = useCallback(
    async (playerName: string, action: PlayerAction) => {
      setBusyPlayer(playerName);
      try {
        await rconClient.runPlayerAction(playerName, action);
        await refreshServerData();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Не удалось выполнить действие с игроком.');
      } finally {
        setBusyPlayer(null);
      }
    },
    [refreshServerData],
  );

  return (
    <main className="flex-1 mx-auto w-full max-w-6xl p-4 sm:p-6 space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs text-red-300"
        >
          {error}
        </div>
      )}

      <StatusCards status={status} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-4">
          <ConsolePanel
            logs={logs}
            onClearLogs={() => setLogs([])}
            onExecuteCommand={handleExecuteCommand}
          />
          <QuickCommands onRunCommand={handleExecuteCommand} disabled={status?.online === false} />
        </div>

        <div className="lg:col-span-4">
          <PlayersPanel players={players} busyPlayer={busyPlayer} onAction={handlePlayerAction} />
        </div>
      </div>
    </main>
  );
}
