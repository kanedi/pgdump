import { NextResponse } from 'next/server';
import { updateConnection, deleteConnection } from '@/lib/connections';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const conn = updateConnection(id, body);
    if (!conn) {
      return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    }
    const { password, ...safe } = conn;
    return NextResponse.json(safe);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const deleted = deleteConnection(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Cannot delete default connection or not found' }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
