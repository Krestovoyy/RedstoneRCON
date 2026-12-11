import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { rconClient } from '../api';
import type { LoginRequest } from '../types/rcon';

export interface RconSession {
  token: string;
  serverName: string;
  host: string;
  port: number;
}

interface RconContextValue {
  session: RconSession | null;
  isConnecting: boolean;
  authError: string | null;
  connect: (payload: LoginRequest) => Promise<void>;
  disconnect: () => Promise<void>;
  clearError: () => void;
}

const RconContext = createContext<RconContextValue | null>(null);

export function RconProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<RconSession | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const connect = useCallback(async (payload: LoginRequest) => {
    setIsConnecting(true);
    setAuthError(null);
    try {
      const response = await rconClient.login(payload);
      localStorage.setItem('redstone_last_host', payload.host.trim());
      localStorage.setItem('redstone_last_port', String(payload.port));

      setSession({
        token: response.access_token,
        serverName: response.server_name,
        host: payload.host.trim(),
        port: payload.port,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось подключиться к серверу.';
      setAuthError(message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await rconClient.logout();
    setSession(null);
    setAuthError(null);
  }, []);

  const clearError = useCallback(() => {
    setAuthError(null);
  }, []);

  return (
    <RconContext.Provider
      value={{
        session,
        isConnecting,
        authError,
        connect,
        disconnect,
        clearError,
      }}
    >
      {children}
    </RconContext.Provider>
  );
}

export function useRconSession(): RconContextValue {
  const ctx = useContext(RconContext);
  if (!ctx) {
    throw new Error('useRconSession должен использоваться внутри <RconProvider>');
  }
  return ctx;
}
