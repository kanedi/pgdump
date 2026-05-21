'use client';

interface ServerStatus {
  connected: boolean;
  version?: string;
  uptime?: string;
  totalDatabases?: number;
  totalSize?: string;
  error?: string;
  connectionName?: string;
}

export default function StatusCard({ status, loading, connectionName }: { status: ServerStatus | null; loading: boolean; connectionName?: string }) {
  if (loading) {
    return (
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 animate-pulse">
        <div className="h-4 w-24 bg-white/10 rounded mb-4" />
        <div className="space-y-3">
          <div className="h-3 w-48 bg-white/10 rounded" />
          <div className="h-3 w-36 bg-white/10 rounded" />
          <div className="h-3 w-40 bg-white/10 rounded" />
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
        <p className="text-red-400">Failed to load status</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl border border-white/10 p-6 hover:border-emerald-500/30 transition-all duration-300 group">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Server Status</h3>
        <span className={`relative flex h-3 w-3`}>
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.connected ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className={`relative inline-flex rounded-full h-3 w-3 ${status.connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
        </span>
      </div>

      {status.connected ? (
        <div className="space-y-2">
          {connectionName && (
            <div className="flex items-center gap-1.5 text-xs text-white/40 mb-1">
              <svg className="w-3.5 h-3.5 text-emerald-400/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>{connectionName}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-emerald-400 font-mono text-xs">●</span>
            <span className="text-white/80 font-medium truncate" title={status.version}>
              {status.version?.split(',')[0] || 'Connected'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white/50">
            <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {status.uptime && <span>Started: {status.uptime}</span>}
          </div>
          <div className="flex items-center gap-4 pt-2 mt-2 border-t border-white/5">
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
              <span className="text-white/70 font-semibold">{status.totalDatabases} DBs</span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span className="text-white/70 font-semibold">{status.totalSize}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-red-400 font-medium text-sm">{status.error || 'Connection failed'}</p>
          <p className="text-white/40 text-xs">Check your PostgreSQL connection settings</p>
        </div>
      )}
    </div>
  );
}
