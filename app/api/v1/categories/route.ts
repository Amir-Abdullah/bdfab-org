import { NextRequest, NextResponse } from 'next/server';
import { CATEGORIES } from '@/lib/mock-data';

export async function GET(req: NextRequest) {
  return NextResponse.json({ success: true, data: CATEGORIES });
}
