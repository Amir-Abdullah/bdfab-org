import { NextRequest, NextResponse } from 'next/server';
import { globalWishlist } from '@/lib/wishlist-store';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const idx = globalWishlist.findIndex(p => p.id === id);
    if (idx !== -1) {
      globalWishlist.splice(idx, 1);
    }
    return NextResponse.json({
      success: true,
      message: 'Item removed from wishlist successfully',
      data: globalWishlist
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
