import { NextResponse } from 'next/server';
import { listDatabases } from '@/lib/db';

export async function GET() {
  try {
    const databases = await listDatabases();
    return NextResponse.json(databases);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
