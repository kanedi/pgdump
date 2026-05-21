'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface TableInfo {
  name: string;
  size: string;
  columns_count: number;
  estimated_rows: number;
}

interface DatabaseDetail {
  name: string;
  size: string;
  tables: TableInfo[];
}

export default function DatabaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dbName = decodeURIComponent(params.name as string);
  const [detail, setDetail] = useState<DatabaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [dumpLoading, setDumpLoading] = useState(false);
  const [dumpResult, setDumpResult] = useState<{ success: boolean; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/databases/${encodeURIComponent(dbName)}`);
        if (!res.ok) throw new Error('Database not found');
        const data = await res.json();
        setDetail(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [dbName]);

  const handleDump = async () => {
    setDumpLoading(true);
    setDumpResult(null);
    try {
      const res = await fetch('/api/dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ database: dbName }),
      });
      const data = await res.json();
      if (data.success) {
        setDumpResult({ success: true, text: `✅ Dump berhasil: ${data.filename}` });
      } else {
        setDumpResult({ success: false, text: `❌ Gagal: ${data.error}` });
      }
    } catch (err: any) {
      setDumpResult({ success: false, text: `❌ Error: ${err.message}` });
    } finally {
      setDumpLoading(false);
    }
  };

  const totalSize = detail?.tables.reduce((acc, t) => {
    const num = parseFloat(t.size);
    if (t.size.includes('GB')) return acc + num * 1024;
    if (t.size.includes('MB')) return acc + num;
    if (t.size.includes('kB')) return acc + num / 1024;
    return acc;
  }, 0);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/')}
                className="p-1.5 rounded-lg hover:bg-white/5 transition-all text-white/30 hover:text-white/60"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">{dbName}</h1>
                <p className="text-[10px] text-white/30 font-medium -mt-0.5">Database Details</p>
              </div>
            </div>

            <button
              onClick={handleDump}
              disabled={dumpLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {dumpLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Dumping...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Dump Now
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dump result */}
        {dumpResult && (
          <div className={`mb-6 px-5 py-3 rounded-xl border backdrop-blur-xl flex items-center gap-3 ${
            dumpResult.success
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-red-500/10 border-red-500/20 text-red-300'
          }`}>
            <p className="text-sm flex-1">{dumpResult.text}</p>
            <button onClick={() => setDumpResult(null)} className="text-white/30 hover:text-white/60">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 animate-pulse">
                <div className="h-4 w-32 bg-white/10 rounded mb-4" />
                <div className="space-y-3">
                  <div className="h-3 w-48 bg-white/10 rounded" />
                  <div className="h-3 w-36 bg-white/10 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 backdrop-blur-xl rounded-2xl border border-red-500/20 p-6">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => router.push('/')}
              className="mt-4 text-sm text-white/50 hover:text-white/80"
            >
              ← Back to dashboard
            </button>
          </div>
        ) : detail ? (
          <>
            {/* Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 backdrop-blur-xl rounded-2xl border border-emerald-500/20 p-6">
                <p className="text-xs text-emerald-400/60 uppercase tracking-wider font-medium mb-1">Total Size</p>
                <p className="text-2xl font-bold text-emerald-400">{detail.size}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-xl rounded-2xl border border-blue-500/20 p-6">
                <p className="text-xs text-blue-400/60 uppercase tracking-wider font-medium mb-1">Tables</p>
                <p className="text-2xl font-bold text-blue-400">{detail.tables.length}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6">
                <p className="text-xs text-purple-400/60 uppercase tracking-wider font-medium mb-1">Est. Total Size</p>
                <p className="text-2xl font-bold text-purple-400">
                  {totalSize ? `${totalSize.toFixed(1)} MB` : '-'}
                </p>
              </div>
            </div>

            {/* Tables */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Tables</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left px-6 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">#</th>
                      <th className="text-left px-6 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Table Name</th>
                      <th className="text-right px-6 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Size</th>
                      <th className="text-right px-6 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Columns</th>
                      <th className="text-right px-6 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Est. Rows</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.tables.map((table, i) => (
                      <tr
                        key={table.name}
                        className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-6 py-4 text-xs text-white/20 font-mono">{i + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-400/60 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            <span className="text-white/80 text-sm font-medium">{table.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-white/50 text-sm font-mono">{table.size}</td>
                        <td className="px-6 py-4 text-right text-white/50 text-sm">{table.columns_count}</td>
                        <td className="px-6 py-4 text-right text-white/50 text-sm">
                          {table.estimated_rows ? table.estimated_rows.toLocaleString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
