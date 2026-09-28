import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required for admin metrics' } },
      { status: 401 }
    );
  }

  const backendUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');
  try {
    const res = await fetch(`${backendUrl}/admin/stats/overview`, {
      headers: {
        authorization: authHeader,
      },
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Failed to authorize admin metrics request' } },
      { status: 401 }
    );
  }
}

