import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';

const CONFIG_FILE = process.env.CONNECTIONS_FILE || '/tmp/pgdump/connections.json';

export interface ConnectionConfig {
  id: string;
  name: string;
  type: 'docker' | 'direct';
  host: string;
  port: number;
  user: string;
  password: string;
  containerName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function ensureDefaults() {
  if (!existsSync(CONFIG_FILE)) {
    const dir = CONFIG_FILE.substring(0, CONFIG_FILE.lastIndexOf('/'));
    mkdirSync(dir, { recursive: true });
    const defaults: ConnectionConfig[] = [
      {
        id: 'default',
        name: process.env.DB_NAME || 'Local PostgreSQL (Docker)',
        type: (['docker', 'direct'].includes(process.env.DB_TYPE || '') ? process.env.DB_TYPE as 'docker' | 'direct' : 'docker'),
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '123456',
        containerName: process.env.DB_CONTAINER || 'postgres-kane',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    writeFileSync(CONFIG_FILE, JSON.stringify(defaults, null, 2));
  }
}

export function getConnections(): ConnectionConfig[] {
  ensureDefaults();
  return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
}

function saveConnections(connections: ConnectionConfig[]) {
  writeFileSync(CONFIG_FILE, JSON.stringify(connections, null, 2));
}

export function getActiveConnection(): ConnectionConfig {
  const connections = getConnections();
  const active = connections.find((c) => c.isActive);
  return active || connections[0];
}

export function createConnection(data: Omit<ConnectionConfig, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): ConnectionConfig {
  const connections = getConnections();
  const newConn: ConnectionConfig = {
    ...data,
    id: randomUUID(),
    isActive: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  connections.push(newConn);
  saveConnections(connections);
  return newConn;
}

export function updateConnection(id: string, data: Partial<Omit<ConnectionConfig, 'id' | 'createdAt'>>): ConnectionConfig | null {
  const connections = getConnections();
  const idx = connections.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  connections[idx] = {
    ...connections[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  saveConnections(connections);
  return connections[idx];
}

export function deleteConnection(id: string): boolean {
  if (id === 'default') return false; // can't delete default
  const connections = getConnections();
  const idx = connections.findIndex((c) => c.id === id);
  if (idx === -1) return false;

  // If deleting active connection, move active to first available
  if (connections[idx].isActive && connections.length > 1) {
    const nextIdx = idx === 0 ? 1 : 0;
    connections[nextIdx].isActive = true;
  }

  connections.splice(idx, 1);
  saveConnections(connections);
  return true;
}

export function setActiveConnection(id: string): ConnectionConfig | null {
  const connections = getConnections();
  let found: ConnectionConfig | null = null;
  const updated = connections.map((c) => {
    if (c.id === id) {
      found = { ...c, isActive: true };
      return { ...c, isActive: true, updatedAt: new Date().toISOString() };
    }
    return { ...c, isActive: false };
  });
  if (!found) return null;
  saveConnections(updated);
  return found;
}
