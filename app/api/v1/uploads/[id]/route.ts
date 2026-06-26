import { NextRequest, NextResponse } from 'next/server';
import { mockUploads } from '@/lib/mock-uploads';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const idx = mockUploads.findIndex((u) => u.id === id);
    if (idx !== -1) {
      mockUploads.splice(idx, 1);
    }
    return NextResponse.json({
      success: true,
      message: 'Upload deleted successfully'
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
