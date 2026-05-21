'use client';

import { useEffect, useState, useCallback } from 'react';
import StatusCard from '@/components/StatusCard';
import DatabaseCard from '@/components/DatabaseCard';
import DumpHistoryCard from '@/components/DumpHistoryCard';
import ConnectionSwitcher from '@/components/ConnectionSwitcher';
import ConnectionManager from '@/components/ConnectionManager';
import SettingsModal from '@/components/SettingsModal';

interface ServerStatus {
  connected: boolean;
  version?: string;
  uptime?: string;
  totalDatabases?: number;
  totalSize?: string;
  error?: string;
  connectionName?: string;
}

interface Database {
  name: string;
  owner: string;
  encoding: string;
  size: string;
  tablesCount: number;
}

interface DumpRecord {
  database: string;
  filename: string;
  filepath: string;
  size: string;
  timestamp: string;
}

interface Connection {
  id: string;
  name: string;
  type: string;
  host: string;
  port: number;
  containerName: string;
  isActive: boolean;
}

export default function Home() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [databases, setDatabases] = useState<Database[]>([]);
  const [dbsLoading, setDbsLoading] = useState(true);
  const [dumps, setDumps] = useState<DumpRecord[]>([]);
  const [dumpsLoading, setDumpsLoading] = useState(true);
  const [dumpDir, setDumpDir] = useState('/tmp/pgdump');
  const [dumpLoading, setDumpLoading] = useState<string | null>(null);
  const [dumpMessage, setDumpMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeConnId, setActiveConnId] = useState<string | null>(null);
  const [showConnManager, setShowConnManager] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const fetchConnections = useCallback(async () => {
    try {
      const [listRes, activeRes] = await Promise.all([
        fetch('/api/connections'),
        fetch('/api/connections/active'),
      ]);
      const list = await listRes.json();
      const active = await activeRes.json();
      setConnections(Array.isArray(list) ? list : []);
      setActiveConnId(active?.id || null);
    } catch {
      // ignore
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setStatusLoading(true);
    setDbsLoading(true);
    setDumpsLoading(true);

    try {
      const [statusRes, dbsRes, dumpsRes, settingsRes] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/databases'),
        fetch('/api/dumps'),
        fetch('/api/settings/dump-directory'),
      ]);

      const [statusData, dbsData, dumpsData, settingsData] = await Promise.all([
        statusRes.json(),
        dbsRes.json(),
        dumpsRes.json(),
        settingsRes.json(),
      ]);

      setStatus(statusData);
      setDatabases(Array.isArray(dbsData) ? dbsData : []);
      setDumps(Array.isArray(dumpsData) ? dumpsData : []);
      setDumpDir(settingsData.dumpDirectory || '/tmp/pgdump');
    } catch (error) {
      setStatus({ connected: false, error: 'Failed to fetch data' });
      setDatabases([]);
      setDumps([]);
    } finally {
      setStatusLoading(false);
      setDbsLoading(false);
      setDumpsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSwitchConnection = async (id: string) => {
    try {
      await fetch('/api/connections/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      setActiveConnId(id);
      fetchAll();
    } catch (error) {
      console.error('Failed to switch connection:', error);
    }
  };

  const handleDump = async (dbName: string) => {
    setDumpLoading(dbName);
    setDumpMessage(null);

    try {
      const res = await fetch('/api/dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ database: dbName }),
      });

      const data = await res.json();

      if (data.success) {
        setDumpMessage({ type: 'success', text: `✅ Dump ${dbName} berhasil: ${data.filename}` });
        fetchAll();
      } else {
        setDumpMessage({ type: 'error', text: `❌ Gagal dump ${dbName}: ${data.error}` });
      }
    } catch (error: any) {
      setDumpMessage({ type: 'error', text: `❌ Error: ${error.message}` });
    } finally {
      setDumpLoading(null);
    }
  };

  const filteredDatabases = databases.filter((db) =>
    db.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gradient">PgDump Monitor</h1>
                <p className="text-[10px] text-white/30 font-medium -mt-0.5">PostgreSQL Backup Manager</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ConnectionSwitcher
                connections={connections}
                activeId={activeConnId}
                onSwitch={handleSwitchConnection}
                onManage={() => setShowConnManager(true)}
              />
              <div className="hidden sm:flex items-center gap-2 text-xs text-white/40">
                <span className={`w-2 h-2 rounded-full ${status?.connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
                {status?.connected ? 'Connected' : 'Disconnected'}
              </div>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg hover:bg-white/5 transition-all text-white/40 hover:text-white/70"
                title="Settings"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
              <button
                onClick={fetchAll}
                className="p-2 rounded-lg hover:bg-white/5 transition-all text-white/40 hover:text-white/70"
                title="Refresh"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toast notification */}
        {dumpMessage && (
          <div className={`mb-6 px-5 py-3 rounded-xl border backdrop-blur-xl flex items-center gap-3 animate-in slide-in-from-top ${
            dumpMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-red-500/10 border-red-500/20 text-red-300'
          }`}>
            <p className="text-sm flex-1">{dumpMessage.text}</p>
            <button onClick={() => setDumpMessage(null)} className="text-white/30 hover:text-white/60">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Status Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <StatusCard status={status} loading={statusLoading} connectionName={status?.connectionName} />

          {/* Quick stats */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4">Quick Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Databases', value: databases.length.toString(), icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4', color: 'text-emerald-400' },
                { label: 'Tables Total', value: databases.reduce((a, b) => a + b.tablesCount, 0).toString(), icon: 'M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', color: 'text-blue-400' },
                { label: 'Dumps Taken', value: dumps.length.toString(), icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4', color: 'text-purple-400' },
                { label: 'Total Size', value: status?.totalSize || '-', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', color: 'text-amber-400' },
              ].map((stat, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className={`w-4 h-4 ${stat.color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
                    </svg>
                    <span className="text-white/40 text-[10px] uppercase tracking-wider font-medium">{stat.label}</span>
                  </div>
                  <p className="text-xl font-bold text-white mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Database list compact */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4">Top Databases</h3>
            <div className="space-y-2">
              {databases.slice(0, 5).map((db, i) => (
                <div key={db.name} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white/20 text-xs font-mono w-4">{i + 1}</span>
                    <span className="text-white/70 text-sm truncate">{db.name}</span>
                  </div>
                  <span className="text-white/40 text-xs font-mono flex-shrink-0">{db.size}</span>
                </div>
              ))}
              {databases.length > 5 && (
                <p className="text-white/20 text-xs text-center pt-1">+{databases.length - 5} more databases</p>
              )}
            </div>
          </div>
        </div>

        {/* Search & Database List */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white/80">Databases</h2>
            <span className="text-xs text-white/30 font-mono">{filteredDatabases.length} databases</span>
          </div>
          <div className="relative mb-4">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search databases..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white/70 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
            />
          </div>

          {dbsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10" />
                    <div>
                      <div className="h-3 w-24 bg-white/10 rounded mb-1" />
                      <div className="h-2 w-16 bg-white/5 rounded" />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-3 w-16 bg-white/5 rounded" />
                    <div className="h-3 w-20 bg-white/5 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredDatabases.map((db) => (
                <div key={db.name} className="relative">
                  {dumpLoading === db.name && (
                    <div className="absolute inset-0 rounded-2xl bg-black/50 backdrop-blur-sm z-10 flex items-center justify-center">
                      <div className="flex items-center gap-2 text-emerald-400 text-sm">
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Dumping...
                      </div>
                    </div>
                  )}
                  <DatabaseCard db={db} onDump={handleDump} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dump History */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-white/80 mb-4">Dump History</h2>
          <DumpHistoryCard dumps={dumps} loading={dumpsLoading} dumpDir={dumpDir} />
        </div>

        {/* Footer */}
        <footer className="mt-20 mb-10">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.05]"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-5 text-sm text-white/20 bg-background tracking-wide">
                Made with <span className="text-emerald-400/50">&#9829;</span> by Kanedi &middot; 2026
              </span>
            </div>
          </div>
        </footer>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        onSaved={() => fetchAll()}
      />

      {/* Connection Manager Modal */}
      <ConnectionManager
        open={showConnManager}
        onClose={() => setShowConnManager(false)}
        onConnectionsChange={() => {
          fetchConnections();
          fetchAll();
        }}
      />
    </div>
  );
}
