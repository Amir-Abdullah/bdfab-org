import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function GET(req: NextRequest) {
  try {
    const { search } = new URL(req.url);
    const authHeader = req.headers.get('authorization');

    const headers: Record<string, string> = {};
    if (authHeader) {
      headers['authorization'] = authHeader;
    }

    const response = await fetch(`${BACKEND_URL}/admin/model-pipeline/search${search}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: 'Failed to proxy model pipeline search: ' + err.message },
      { status: 502 }
    );
  }
}
