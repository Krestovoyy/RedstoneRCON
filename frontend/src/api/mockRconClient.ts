import type {
  CommandResponse,
  ConsoleLogEntry,
  LoginRequest,
  LoginResponse,
  LogLevel,
  PlayerAction,
  PlayerInfo,
  RconClient,
  ServerStatus,
} from '../types/rcon';

const INITIAL_PLAYERS: PlayerInfo[] = [
  {
    name: 'Alex_Builder',
    uuid: '8f14e45f-ea12-4c9a-9c41-000000000001',
    ping_ms: 24,
    is_op: true,
    gamemode: 'creative',
  },
  {
    name: 'SteveMiner',
    uuid: 'c9f0f895-fb98-4b20-9000-000000000002',
    ping_ms: 48,
    is_op: false,
    gamemode: 'survival',
  },
  {
    name: 'RedstonePro',
    uuid: '45c48cce-2e2d-4e92-8000-000000000003',
    ping_ms: 63,
    is_op: false,
    gamemode: 'survival',
  },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nowTime(): string {
  return new Date().toLocaleTimeString('ru-RU', { hour12: false });
}

function makeLog(level: LogLevel, message: string): ConsoleLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: nowTime(),
    level,
    message,
  };
}

export class MockRconClient implements RconClient {
  private host = 'play.redstone.local';
  private port = 25575;
  private players: PlayerInfo[] = [...INITIAL_PLAYERS];
  private online = true;
  private startedAt = Date.now();
  private listeners = new Set<(entry: ConsoleLogEntry) => void>();

  private emit(level: LogLevel, message: string): void {
    const entry = makeLog(level, message);
    this.listeners.forEach((cb) => cb(entry));
  }

  async login(payload: LoginRequest): Promise<LoginResponse> {
    await delay(350);

    if (!payload.host.trim() || !payload.password.trim()) {
      throw new Error('Укажите хост и пароль RCON.');
    }
    if (payload.password === 'wrong') {
      throw new Error('Неверный пароль RCON (401 Unauthorized).');
    }

    this.host = payload.host.trim();
    this.port = payload.port || 25575;
    this.online = true;
    this.startedAt = Date.now();
    this.players = [...INITIAL_PLAYERS];

    return {
      access_token: 'mock-jwt-token-redstone-rcon',
      token_type: 'bearer',
      server_name: 'Redstone Survival SMP',
    };
  }

  async logout(): Promise<void> {
    await delay(100);
    this.listeners.clear();
  }

  async getStatus(): Promise<ServerStatus> {
    await delay(150);
    const tps = this.online ? Number((19.7 + Math.random() * 0.3).toFixed(2)) : 0;
    return {
      online: this.online,
      server_name: 'Redstone Survival SMP',
      host: this.host,
      port: this.port,
      players_online: this.online ? this.players.length : 0,
      players_max: 20,
      tps,
      version: 'Paper 1.21.4',
      uptime_seconds: Math.floor((Date.now() - this.startedAt) / 1000),
    };
  }

  async getPlayers(): Promise<PlayerInfo[]> {
    await delay(150);
    return this.online ? [...this.players] : [];
  }

  async runPlayerAction(playerName: string, action: PlayerAction): Promise<CommandResponse> {
    const commandMap: Record<PlayerAction, string> = {
      kick: `kick ${playerName} Вы были кикнуты администратором`,
      ban: `ban ${playerName} Заблокирован через RedstoneRCON`,
      op: `op ${playerName}`,
      deop: `deop ${playerName}`,
    };
    return this.executeCommand(commandMap[action]);
  }

  async executeCommand(rawCommand: string): Promise<CommandResponse> {
    const command = rawCommand.trim();
    if (!command) {
      throw new Error('Команда не может быть пустой.');
    }

    this.emit('command', `> ${command}`);
    await delay(180);

    const output = this.handleMockCommand(command);
    this.emit('response', output);

    return {
      command,
      output,
      executed_at: new Date().toISOString(),
    };
  }

  subscribeLogs(onLog: (entry: ConsoleLogEntry) => void): () => void {
    this.listeners.add(onLog);

    onLog(makeLog('info', `[RCON] Подключено к ${this.host}:${this.port} (mock-режим)`));
    onLog(makeLog('info', '[Server] Done (4.213s)! For help, type "help"'));

    const timer = window.setInterval(() => {
      if (!this.online) return;
      const samples: Array<[LogLevel, string]> = [
        ['info', '[Server] Автосохранение мира завершено.'],
        ['info', '[SteveMiner] Добыто 12x Redstone Ore'],
        ['warn', '[Server] Небольшой скачок тика: 54ms (TPS 19.6)'],
      ];
      const [level, msg] = samples[Math.floor(Math.random() * samples.length)];
      this.emit(level, msg);
    }, 9000);

    return () => {
      window.clearInterval(timer);
      this.listeners.delete(onLog);
    };
  }

  private handleMockCommand(command: string): string {
    const [cmd, ...args] = command.split(/\s+/);
    const lower = cmd.toLowerCase();

    if (lower === 'help') {
      return 'Доступные команды: help, list, say <текст>, time set <day|night>, weather <clear|rain>, save-all, kick <игрок>, ban <игрок>, op <игрок>, deop <игрок>, stop';
    }

    if (lower === 'list') {
      const names = this.players.map((p) => p.name).join(', ');
      return `Игроков онлайн (${this.players.length}/20): ${names || 'нет'}`;
    }

    if (lower === 'say') {
      return `[Server] ${args.join(' ') || '(пустое сообщение)'}`;
    }

    if (lower === 'save-all') {
      return 'Мир сохранён (Saved the game).';
    }

    if (lower === 'time' && args[0] === 'set') {
      return `Время установлено на ${args[1] ?? 'day'}.`;
    }

    if (lower === 'weather') {
      return `Погода изменена на ${args[0] ?? 'clear'}.`;
    }

    if (lower === 'kick' || lower === 'ban') {
      const target = args[0];
      if (!target) return `Использование: ${lower} <игрок>`;
      const before = this.players.length;
      this.players = this.players.filter((p) => p.name.toLowerCase() !== target.toLowerCase());
      return this.players.length < before
        ? `Игрок ${target} ${lower === 'ban' ? 'забанен' : 'кикнут'}.`
        : `Игрок ${target} не найден на сервере.`;
    }

    if (lower === 'op' || lower === 'deop') {
      const target = args[0];
      if (!target) return `Использование: ${lower} <игрок>`;
      const player = this.players.find((p) => p.name.toLowerCase() === target.toLowerCase());
      if (!player) return `Игрок ${target} не найден.`;
      player.is_op = lower === 'op';
      return player.is_op
        ? `Игроку ${player.name} выданы права оператора.`
        : `У игрока ${player.name} сняты права оператора.`;
    }

    if (lower === 'stop') {
      this.online = false;
      this.players = [];
      return 'Сервер останавливается...';
    }

    return `Команда "${command}" выполнена.`;
  }
}
