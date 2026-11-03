import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function GET(req: NextRequest) {
  try {
    const response = await fetch(`${BACKEND_URL}/brands`, {
      method: 'GET',
    });
    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    }
  } catch (err) {
    // Fallback if backend is warming up
  }

  // Fallback in-house brands
  return NextResponse.json({
    success: true,
    data: [
      {
        id: 'pet-accessories',
        name: 'PawFab Lab',
        slug: 'pet-accessories',
        description: 'Ergonomic feeding stands, modular cat wheels, safety tags, and custom 3D printed pet accessories.',
        logoUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200',
        status: 'ACTIVE',
      },
      {
        id: 'hydroponic-towers',
        name: 'HydroFab Ecosystem',
        slug: 'hydroponic-towers',
        description: 'Circular economy vertical hydroponic & aeroponic modular tower kits, net-pot modules, and bio-friendly urban farming components.',
        logoUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=200',
        status: 'ACTIVE',
      },
      {
        id: 'bdfab-core',
        name: 'BDFAB Core',
        slug: 'bdfab-core',
        description: 'Flagship engineering parts, calibrated printer accessories, and laboratory grade spares.',
        logoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=200',
        status: 'ACTIVE',
      }
    ]
  });
}
