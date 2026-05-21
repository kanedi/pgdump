import { NextResponse } from 'next/server';
import { createReadStream, existsSync } from 'fs';
import { stat } from 'fs/promises';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filepath = searchParams.get('file');

  if (!filepath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 });
  }

  if (!existsSync(filepath)) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  try {
    const filename = filepath.split('/').pop() || 'dump.sql';
    const fileStats = await stat(filepath);
    const stream = createReadStream(filepath);

    return new NextResponse(stream as any, {
      headers: {
        'Content-Type': 'application/sql',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': fileStats.size.toString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
