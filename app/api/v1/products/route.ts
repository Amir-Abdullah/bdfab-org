import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS, CATEGORIES } from '@/lib/mock-data';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryQuery = searchParams.get('category'); // e.g. "fdm,sla"
    const materialsQuery = searchParams.get('materials') || searchParams.get('material'); // e.g. "PLA,ABS"
    const minPriceQuery = searchParams.get('minPrice');
    const maxPriceQuery = searchParams.get('maxPrice');
    const ratingQuery = searchParams.get('rating');
    const sortQuery = searchParams.get('sort');

    let filtered = [...PRODUCTS];

    // 1. Filter by category (including subcategories if parent matches)
    if (categoryQuery) {
      const activeSlugs = categoryQuery.split(',').map(s => s.trim().toLowerCase());
      
      // Compute recursively matching subcategories
      const matchedIds = new Set<string>();
      
      const addCategoryAndChildren = (slugOrId: string) => {
        const cat = CATEGORIES.find(c => c.slug === slugOrId || c.id === slugOrId);
        if (!cat) return;
        matchedIds.add(cat.id);
        
        // Find children
        const children = CATEGORIES.filter(c => c.parentId === cat.id);
        children.forEach(child => {
          addCategoryAndChildren(child.id);
        });
      };

      activeSlugs.forEach(slug => {
        addCategoryAndChildren(slug);
      });

      filtered = filtered.filter(p => matchedIds.has(p.categoryId));
    }

    // 2. Filter by Material
    if (materialsQuery) {
      const activeMaterials = materialsQuery.split(',').map(m => m.trim().toUpperCase());
      filtered = filtered.filter(p => 
        p.materials.some(m => activeMaterials.includes(m.toUpperCase()))
      );
    }

    // 3. Filter by Price Range
    if (minPriceQuery) {
      const min = parseFloat(minPriceQuery);
      if (!isNaN(min)) {
        filtered = filtered.filter(p => p.price >= min);
      }
    }
    if (maxPriceQuery) {
      const max = parseFloat(maxPriceQuery);
      if (!isNaN(max)) {
        filtered = filtered.filter(p => p.price <= max);
      }
    }

    // 4. Filter by Rating
    if (ratingQuery) {
      const minRating = parseFloat(ratingQuery);
      if (!isNaN(minRating)) {
        filtered = filtered.filter(p => p.rating >= minRating);
      }
    }

    // 5. Sorting
    if (sortQuery) {
      if (sortQuery === 'price_asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortQuery === 'price_desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortQuery === 'rating_desc') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (sortQuery === 'name_asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    return NextResponse.json({
      success: true,
      count: filtered.length,
      products: filtered,
      data: filtered,
      message: 'Products fetched',
      meta: { page: 1, limit: 20, total: filtered.length, totalPages: 1 }
    });
  } catch (error: any) {
    console.error('Error fetching mock products:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
