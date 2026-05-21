import { Pool } from 'pg';
import { execSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { getActiveConnection, type ConnectionConfig } from './connections';
import { getSettings } from './settings';

export interface DatabaseInfo {
  name: string;
  owner: string;
  encoding: string;
  size: string;
  tablesCount: number;
}

export interface ServerStatus {
  connected: boolean;
  version?: string;
  uptime?: string;
  totalDatabases?: number;
  totalSize?: string;
  error?: string;
  connectionName?: string;
}

function getConn() {
  return getActiveConnection();
}

function createPool(database: string = 'postgres'): Pool {
  const conn = getConn();
  return new Pool({
    host: conn.host,
    port: conn.port,
    user: conn.user,
    password: conn.password,
    database,
  });
}

export async function getServerStatus(): Promise<ServerStatus> {
  const conn = getConn();
  let pool: Pool | null = null;
  try {
    pool = createPool();
    const client = await pool.connect();
    try {
      const versionResult = await client.query('SELECT version()');
      const version = versionResult.rows[0].version;

      const uptimeResult = await client.query(
        "SELECT pg_postmaster_start_time as uptime FROM pg_postmaster_start_time()"
      );
      const uptime = uptimeResult.rows[0].uptime;

      const dbCountResult = await client.query(
        "SELECT count(*) FROM pg_database WHERE datistemplate = false"
      );
      const totalDatabases = parseInt(dbCountResult.rows[0].count);

      const sizeResult = await client.query(
        "SELECT pg_size_pretty(SUM(pg_database_size(datname))) as total FROM pg_database WHERE datistemplate = false"
      );
      const totalSize = sizeResult.rows[0].total || '0 bytes';

      return {
        connected: true,
        version,
        uptime: new Date(uptime).toLocaleString(),
        totalDatabases,
        totalSize,
        connectionName: conn.name,
      };
    } finally {
      client.release();
    }
  } catch (error: any) {
    return {
      connected: false,
      error: error.message,
      connectionName: conn.name,
    };
  } finally {
    if (pool) await pool.end();
  }
}

export async function listDatabases(): Promise<DatabaseInfo[]> {
  const pool = createPool();
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT
        d.datname as name,
        pg_catalog.pg_get_userbyid(d.datdba) as owner,
        pg_catalog.pg_encoding_to_char(d.encoding) as encoding,
        pg_catalog.pg_size_pretty(pg_catalog.pg_database_size(d.datname)) as size
      FROM pg_catalog.pg_database d
      WHERE d.datistemplate = false
      ORDER BY pg_catalog.pg_database_size(d.datname) DESC
    `);

    const databases: DatabaseInfo[] = [];

    for (const row of result.rows) {
      try {
        const tableCountResult = await client.query(
          `SELECT count(*)::int as count FROM information_schema.tables WHERE table_catalog = $1 AND table_schema = 'public' AND table_type = 'BASE TABLE'`,
          [row.name]
        );
        databases.push({
          name: row.name,
          owner: row.owner,
          encoding: row.encoding,
          size: row.size,
          tablesCount: parseInt(tableCountResult.rows[0].count) || 0,
        });
      } catch {
        databases.push({
          name: row.name,
          owner: row.owner,
          encoding: row.encoding,
          size: row.size,
          tablesCount: 0,
        });
      }
    }

    return databases;
  } finally {
    client.release();
    await pool.end();
  }
}

export async function getDatabaseDetail(dbName: string) {
  const pool = createPool(dbName);
  const client = await pool.connect();
  try {
    const tablesResult = await client.query(`
      SELECT
        t.table_name as name,
        pg_size_pretty(pg_total_relation_size(quote_ident(t.table_schema) || '.' || quote_ident(t.table_name))) as size,
        (SELECT count(*)::int FROM information_schema.columns WHERE table_schema = t.table_schema AND table_name = t.table_name) as columns_count,
        (SELECT n_live_tup::int FROM pg_stat_user_tables WHERE relname = t.table_name) as estimated_rows
      FROM information_schema.tables t
      WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
      ORDER BY pg_total_relation_size(quote_ident(t.table_schema) || '.' || quote_ident(t.table_name)) DESC
    `);

    const sizeResult = await client.query(
      "SELECT pg_size_pretty(pg_database_size($1)) as size",
      [dbName]
    );

    return {
      name: dbName,
      size: sizeResult.rows[0].size,
      tables: tablesResult.rows,
    };
  } finally {
    client.release();
    await pool.end();
  }
}

export async function triggerDump(dbName: string): Promise<{ success: boolean; filename?: string; error?: string }> {
  const conn = getConn();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${conn.name.replace(/[^a-zA-Z0-9]/g, '_')}_${dbName}_${timestamp}.sql`;
  const settings = getSettings();
  const dumpDir = settings.dumpDirectory;
  const filepath = `${dumpDir}/${filename}`;

  try {
    mkdirSync(dumpDir, { recursive: true });

    if (conn.type === 'docker') {
      // Docker: run pg_dump inside container, copy to host
      const containerTmpPath = `/tmp/${filename}`;
      execSync(
        `docker exec ${conn.containerName} pg_dump -U ${conn.user} -d ${dbName} --no-owner --no-acl -f ${containerTmpPath}`,
        { timeout: 300000 }
      );
      execSync(`docker cp ${conn.containerName}:${containerTmpPath} ${filepath}`);
      execSync(`docker exec ${conn.containerName} rm ${containerTmpPath}`);
    } else {
      // Direct: use pg_dump on host directly
      execSync(
        `PGPASSWORD='${conn.password}' pg_dump -h ${conn.host} -p ${conn.port} -U ${conn.user} -d ${dbName} --no-owner --no-acl -f ${filepath}`,
        { timeout: 300000 }
      );
    }

    const sizeResult = execSync(`ls -lh ${filepath} | awk '{print $5}'`).toString().trim();

    // Save to history
    const historyFile = `${dumpDir}/dump_history.json`;
    let history: any[] = [];
    if (existsSync(historyFile)) {
      history = JSON.parse(readFileSync(historyFile, 'utf-8'));
    }
    history.push({
      connection: conn.name,
      database: dbName,
      filename,
      filepath,
      size: sizeResult,
      timestamp: new Date().toISOString(),
    });
    writeFileSync(historyFile, JSON.stringify(history, null, 2));

    return { success: true, filename };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getDumpHistory() {
  const settings = getSettings();
  const dumpDir = settings.dumpDirectory;
  const historyFile = `${dumpDir}/dump_history.json`;

  if (!existsSync(historyFile)) {
    return [];
  }

  return JSON.parse(readFileSync(historyFile, 'utf-8'));
}
