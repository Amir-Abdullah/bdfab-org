import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/lib/mock-data';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const decodedSlug = decodeURIComponent(slug);
    const product = PRODUCTS.find(
      (p) => p.slug === decodedSlug || p.id === decodedSlug
    );

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
      data: product,
      message: 'Product fetched'
    });
  } catch (error: any) {
    console.error('Error fetching mock product:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Error occurred' },
      { status: 500 }
    );
  }
}
