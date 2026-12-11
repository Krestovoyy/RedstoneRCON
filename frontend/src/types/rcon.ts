export interface LoginRequest {
  host: string;
  port: number;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
  server_name: string;
}

export interface ServerStatus {
  online: boolean;
  server_name: string;
  host: string;
  port: number;
  players_online: number;
  players_max: number;
  tps: number;
  version: string;
  uptime_seconds: number;
}

export interface PlayerInfo {
  name: string;
  uuid: string;
  ping_ms: number;
  is_op: boolean;
  gamemode: 'survival' | 'creative' | 'adventure' | 'spectator';
}

export type PlayerAction = 'kick' | 'ban' | 'op' | 'deop';

export interface CommandResponse {
  command: string;
  output: string;
  executed_at: string;
}

export type LogLevel = 'info' | 'warn' | 'error' | 'command' | 'response';

export interface ConsoleLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
}

export interface RconClient {
  login(payload: LoginRequest): Promise<LoginResponse>;
  logout(): Promise<void>;
  getStatus(): Promise<ServerStatus>;
  getPlayers(): Promise<PlayerInfo[]>;
  runPlayerAction(playerName: string, action: PlayerAction): Promise<CommandResponse>;
  executeCommand(command: string): Promise<CommandResponse>;
  subscribeLogs(onLog: (entry: ConsoleLogEntry) => void): () => void;
}
