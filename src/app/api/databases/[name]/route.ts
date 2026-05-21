import { NextResponse } from 'next/server';
import { getDatabaseDetail } from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  try {
    const detail = await getDatabaseDetail(decodeURIComponent(name));
    return NextResponse.json(detail);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
