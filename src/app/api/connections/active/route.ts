import { NextResponse } from 'next/server';
import { getActiveConnection, setActiveConnection } from '@/lib/connections';

export async function GET() {
  try {
    const conn = getActiveConnection();
    const { password, ...safe } = conn;
    return NextResponse.json(safe);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: 'Connection ID is required' }, { status: 400 });
    }
    const conn = setActiveConnection(id);
    if (!conn) {
      return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    }
    const { password, ...safe } = conn;
    return NextResponse.json(safe);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
