import { NextResponse } from 'next/server';
import { getConnections, createConnection } from '@/lib/connections';

export async function GET() {
  try {
    const connections = getConnections();
    // Don't expose passwords to client
    const safe = connections.map(({ password, ...rest }) => rest);
    return NextResponse.json(safe);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const conn = createConnection(body);
    const { password, ...safe } = conn;
    return NextResponse.json(safe, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
