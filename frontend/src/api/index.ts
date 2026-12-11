import type { RconClient } from '../types/rcon';
import { HttpRconClient } from './httpRconClient';
import { MockRconClient } from './mockRconClient';

// По умолчанию включён mock-режим; для переключения на FastAPI задайте VITE_USE_MOCK=false в .env
const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

export const rconClient: RconClient = useMock ? new MockRconClient() : new HttpRconClient();
export const isMockMode = useMock;
