import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [
      { id: 'pt-1', quotationId: 'q-1', status: 'PRINTING', estimatedCompletion: '2026-06-07T00:00:00.000Z', notes: 'On Printer 3' },
      { id: 'pt-2', quotationId: 'q-2', status: 'QUEUED', estimatedCompletion: null, notes: null }
    ],
    message: 'Print jobs fetched'
  });
}
