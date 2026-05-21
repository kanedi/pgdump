import { NextResponse } from 'next/server';
import { triggerDump } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { database } = await req.json();

    if (!database) {
      return NextResponse.json(
        { error: 'Database name is required' },
        { status: 400 }
      );
    }

    const result = await triggerDump(database);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
