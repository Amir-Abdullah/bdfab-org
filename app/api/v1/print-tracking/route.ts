import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function GET(req: NextRequest): Promise<NextResponse> {
  return proxyToBackend(req, '/print-tracking');
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  return proxyToBackend(req, '/print-tracking');
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  try {
    const cloned = req.clone();
    const text = await cloned.text();
    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'BAD_REQUEST', message: 'Empty update payload' } },
        { status: 400 },
      );
    }
    const parsed = JSON.parse(text);
    if (!parsed || (typeof parsed === 'object' && Object.keys(parsed).length === 0)) {
      return NextResponse.json(
        { success: false, error: { code: 'BAD_REQUEST', message: 'Empty update payload' } },
        { status: 400 },
      );
    }
  } catch {}

  return proxyToBackend(req, '/print-tracking');
}

export async function PUT(req: NextRequest): Promise<NextResponse> {
  return proxyToBackend(req, '/print-tracking');
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  return proxyToBackend(req, '/print-tracking');
}
