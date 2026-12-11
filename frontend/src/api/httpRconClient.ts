import type {
  CommandResponse,
  ConsoleLogEntry,
  LoginRequest,
  LoginResponse,
  PlayerAction,
  PlayerInfo,
  RconClient,
  ServerStatus,
} from '../types/rcon';

/**
 * Клиент для реального FastAPI-бэкенда.
 * Запросы идут на /api/* и /ws/* через Vite proxy (localhost:8000).
 */
export class HttpRconClient implements RconClient {
  private token: string | null = null;

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    headers.set('Content-Type', 'application/json');
    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    const res = await fetch(`/api${path}`, { ...init, headers });
    if (!res.ok) {
      let detail = `Ошибка сервера (${res.status})`;
      try {
        const body = (await res.json()) as { detail?: string };
        if (body.detail) detail = body.detail;
      } catch {
        // Игнорируем не-JSON тело ошибки
      }
      throw new Error(detail);
    }

    return (await res.json()) as T;
  }

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const data = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.token = data.access_token;
    return data;
  }

  async logout(): Promise<void> {
    this.token = null;
  }

  getStatus(): Promise<ServerStatus> {
    return this.request<ServerStatus>('/server/status');
  }

  getPlayers(): Promise<PlayerInfo[]> {
    return this.request<PlayerInfo[]>('/server/players');
  }

  runPlayerAction(playerName: string, action: PlayerAction): Promise<CommandResponse> {
    return this.request<CommandResponse>(`/players/${encodeURIComponent(playerName)}/${action}`, {
      method: 'POST',
    });
  }

  executeCommand(command: string): Promise<CommandResponse> {
    return this.request<CommandResponse>('/rcon/command', {
      method: 'POST',
      body: JSON.stringify({ command }),
    });
  }

  subscribeLogs(onLog: (entry: ConsoleLogEntry) => void): () => void {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const tokenParam = this.token ? `?token=${encodeURIComponent(this.token)}` : '';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/console${tokenParam}`);

    ws.onmessage = (event) => {
      try {
        const entry = JSON.parse(String(event.data)) as ConsoleLogEntry;
        onLog(entry);
      } catch {
        onLog({
          id: `${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
          level: 'info',
          message: String(event.data),
        });
      }
    };

    return () => {
      ws.close();
    };
  }
}
