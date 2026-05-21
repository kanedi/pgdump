import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';

const SETTINGS_FILE = process.env.SETTINGS_FILE || '/tmp/pgdump/settings.json';

export interface AppSettings {
  dumpDirectory: string;
}

function ensureDefaults() {
  const dir = dirname(SETTINGS_FILE);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  if (!existsSync(SETTINGS_FILE)) {
    const defaults: AppSettings = {
      dumpDirectory: '/tmp/pgdump',
    };
    writeFileSync(SETTINGS_FILE, JSON.stringify(defaults, null, 2));
  }
}

export function getSettings(): AppSettings {
  ensureDefaults();
  try {
    return JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8'));
  } catch {
    return { dumpDirectory: '/tmp/pgdump' };
  }
}

export function updateSettings(data: Partial<AppSettings>): AppSettings {
  ensureDefaults();
  const current = getSettings();
  const updated = { ...current, ...data };
  writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2));
  return updated;
}
