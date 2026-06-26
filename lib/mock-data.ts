export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  description?: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  priceDelta: number;
  stock: number;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userName: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  description: string;
  shortDescription: string;
  price: number; // in BDT
  images: string[];
  materials: string[];
  rating: number;
  specifications: Record<string, string>;
  variants: ProductVariant[];
  reviews: Review[];
  featured: boolean;
}

export const CATEGORIES: Category[] = [
  { id: '3d-printing', name: '3D Printing', slug: '3d-printing', parentId: null, description: 'Additive manufacturing services and filaments' },
  { id: 'fdm', name: 'FDM Technology', slug: 'fdm', parentId: '3d-printing', description: 'Fused Deposition Modeling printing' },
  { id: 'sla', name: 'SLA/Resin', slug: 'sla', parentId: '3d-printing', description: 'Stereolithography high-precision resin printing' },
  { id: 'sls', name: 'SLS', slug: 'sls', parentId: '3d-printing', description: 'Selective Laser Sintering industrial nylon' },
  
  { id: 'cnc-machining', name: 'CNC Machining', slug: 'cnc-machining', parentId: null, description: 'Subtractive milling and routing services' },
  { id: 'metal-milling', name: 'Metal Milling', slug: 'metal-milling', parentId: 'cnc-machining' },
  { id: 'wood-routing', name: 'Wood Routing', slug: 'wood-routing', parentId: 'cnc-machining' },

  { id: 'sheet-metal', name: 'Sheet Metal', slug: 'sheet-metal', parentId: null, description: 'Precision sheet fabrication' },
  { id: 'laser-cutting', name: 'Laser Cutting', slug: 'laser-cutting', parentId: 'sheet-metal' },
  { id: 'bending', name: 'Bending & Forming', slug: 'bending', parentId: 'sheet-metal' },

  { id: 'injection-molding', name: 'Injection Molding', slug: 'injection-molding', parentId: null, description: 'Production volume plastic parts' },
  { id: 'molding-prototyping', name: 'Prototyping', slug: 'molding-prototyping', parentId: 'injection-molding' },
  { id: 'molding-production', name: 'Production', slug: 'molding-production', parentId: 'injection-molding' }
];

export const mockProducts = [
  {
    id: 'prod-1',
    title: 'Premium PLA Filament (1kg Spool)',
    slug: 'premium-pla-filament-1kg',
    basePrice: 1800,
    comparePrice: 2200,
    material: 'PLA',
    isFeatured: true,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'fdm', name: 'FDM Technology', slug: 'fdm' },
    brand: { id: 'bambu-lab', name: 'Bambu Lab' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/pla1/600/600', altText: 'Premium PLA Filament' },
    variants: [
      { id: 'v1', variantName: 'Charcoal Black', price: 1800, stockQuantity: 45, color: 'Black' },
      { id: 'v2', variantName: 'Polar White', price: 1800, stockQuantity: 30, color: 'White' },
      { id: 'v3', variantName: 'Crimson Red', price: 1900, stockQuantity: 12, color: 'Red' },
      { id: 'v4', variantName: 'Signal Blue', price: 1900, stockQuantity: 15, color: 'Blue' }
    ],
    images: [
      { id: 'img-1-1', imageUrl: 'https://picsum.photos/seed/pla1/600/600', altText: 'Premium PLA Filament' },
      { id: 'img-1-2', imageUrl: 'https://picsum.photos/seed/pla2/600/600', altText: 'PLA Spool Angled View' }
    ],
    reviews: [
      { id: 'r1', rating: 5, title: 'Clean and Dry', comment: 'Hands-down the cleanest PLA available in Bangladesh. No issues with wet filament, very dry and vacuum-sealed.', user: { firstName: 'Rezaul' } },
      { id: 'r2', rating: 4, title: 'Beautiful finish', comment: 'Nice layer adhesion, white color looks perfect for mockup conceptual shells.', user: { firstName: 'Farhana' } }
    ],
    averageRating: 4.8,
    _count: { reviews: 2 },
    description: 'Our premium grade Polylactic Acid (PLA) filament is specifically optimized for high-reliability 3D printing. Sourced with strict diameter consistency tolerance (+/- 0.02mm), this filament prevents clogging and provides superb layer adhesion, minimal warping, and gorgeous surface finishes. Perfect for architectural scale models, functional product enclosures, and quick design iterations.',
    shortDescription: 'High quality biodegradabile PLA filament perfect for rapid prototyping in Dhaka.',
    specifications: {
      'Diameter': '1.75 mm',
      'Printing Temp': '190°C - 220°C',
      'Bed Temp': '50°C - 60°C',
      'Tolerance': '± 0.02 mm',
      'Spool Weight': '1.0 kg (Net)'
    }
  },
  {
    id: 'prod-2',
    title: 'Tough ABS Industrial Filament',
    slug: 'tough-abs-industrial-filament',
    basePrice: 2200,
    comparePrice: 2600,
    material: 'ABS',
    isFeatured: true,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'fdm', name: 'FDM Technology', slug: 'fdm' },
    brand: { id: 'creality', name: 'Creality' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/abs1/600/600', altText: 'Tough ABS Industrial Filament' },
    variants: [
      { id: 'v5', variantName: 'Industrial Grey', price: 2200, stockQuantity: 20, color: 'Grey' },
      { id: 'v6', variantName: 'Stealth Black', price: 2200, stockQuantity: 25, color: 'Black' }
    ],
    images: [
      { id: 'img-2-1', imageUrl: 'https://picsum.photos/seed/abs1/600/600', altText: 'Tough ABS Industrial Filament' },
      { id: 'img-2-2', imageUrl: 'https://picsum.photos/seed/abs2/600/600', altText: 'ABS Filament Spool' }
    ],
    reviews: [
      { id: 'r3', rating: 5, title: 'Drone Strength', comment: 'Used this for custom drone arms. Extremely rigid and strong after aceton vapor smoothing.', user: { firstName: 'Saiful' } },
      { id: 'r4', rating: 4, title: 'Good Heat Resistance', comment: 'Handles Dhaka summer heat well without softening.', user: { firstName: 'Jamil' } }
    ],
    averageRating: 4.5,
    _count: { reviews: 2 },
    description: 'Acrylonitrile Butadiene Styrene (ABS) is a robust mechanical industrial grade filament designed for impact-resistant components. It exhibits excellent stiffness, high heat capability up to 85°C, and performs wonderfully under load. Active heated bed and ventilated enclosure are recommended for optimization.',
    shortDescription: 'Impact resistant, durable engineering thermoplastic for mechanical brackets.',
    specifications: {
      'Diameter': '1.75 mm',
      'Printing Temp': '230°C - 250°C',
      'Bed Temp': '80°C - 100°C',
      'Tolerance': '± 0.03 mm',
      'Heat Deflection': '89°C'
    }
  },
  {
    id: 'prod-3',
    title: 'Rapid PETG Chemical-Resistant Filament',
    slug: 'rapid-petg-chemical-resistant',
    basePrice: 2000,
    comparePrice: 2400,
    material: 'PETG',
    isFeatured: false,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'fdm', name: 'FDM Technology', slug: 'fdm' },
    brand: { id: 'prusa-research', name: 'Prusa Research' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/petg1/600/600', altText: 'Rapid PETG Chemical-Resistant Filament' },
    variants: [
      { id: 'v7', variantName: 'Translucent Orange', price: 2050, stockQuantity: 18, color: 'Orange' },
      { id: 'v8', variantName: 'Deep Space Black', price: 2000, stockQuantity: 40, color: 'Black' }
    ],
    images: [
      { id: 'img-3-1', imageUrl: 'https://picsum.photos/seed/petg1/600/600', altText: 'Rapid PETG Filament' },
      { id: 'img-3-2', imageUrl: 'https://picsum.photos/seed/petg2/600/600', altText: 'PETG Spool View' }
    ],
    reviews: [
      { id: 'r5', rating: 4.8, title: 'Excellent Weatherproofing', comment: 'Prints water bottles and brackets cleanly with nice outdoor durability.', user: { firstName: 'Mahmud' } },
      { id: 'r6', rating: 4.5, title: 'Shiny Layers', comment: 'Very low stringing if printed slowly around 235 degrees Celsius.', user: { firstName: 'Tamim' } }
    ],
    averageRating: 4.65,
    _count: { reviews: 2 },
    description: 'Polyethylene Terephthalate Glycol (PETG) filament merges user-friendly print profiles with substantial mechanical parameters. It delivers high durability, weather proofing, chemical resistance, and lower shrinkage parameters during printing. Highly recommended for end-use mounts and mechanical fixtures facing outdoor moisture.',
    shortDescription: 'Combines the ease of PLA and functional durability of ABS with chemical resistance.',
    specifications: {
      'Diameter': '1.75 mm',
      'Printing Temp': '225°C - 245°C',
      'Bed Temp': '70°C - 80°C',
      'Flexural Strength': '76 MPa'
    }
  },
  {
    id: 'prod-4',
    title: 'Standard SLA Resin (1.0L Bottle)',
    slug: 'standard-sla-resin-1l',
    basePrice: 4500,
    comparePrice: 5200,
    material: 'Resin',
    isFeatured: true,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'sla', name: 'SLA/Resin', slug: 'sla' },
    brand: { id: 'creality', name: 'Creality' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/resin1/600/600', altText: 'Standard SLA Resin Bottle' },
    variants: [
      { id: 'v9', variantName: 'Solid Grey', price: 4500, stockQuantity: 14, color: 'Grey' },
      { id: 'v10', variantName: 'Optically Clear', price: 4900, stockQuantity: 8, color: 'Clear' }
    ],
    images: [
      { id: 'img-4-1', imageUrl: 'https://picsum.photos/seed/resin1/600/600', altText: 'Standard SLA Resin Bottle' },
      { id: 'img-4-2', imageUrl: 'https://picsum.photos/seed/resin2/600/600', altText: 'SLA High Polish Miniatures' }
    ],
    reviews: [
      { id: 'r7', rating: 5, title: 'Hyper Detailed', comment: 'Absolute beast. Print details on dental impressions are incredibly precise.', user: { firstName: 'Tariqul' } },
      { id: 'r8', rating: 4.8, title: 'Smooth Finish', comment: 'Perfect for SLA miniatures with zero layer-lines visible to the eyes.', user: { firstName: 'Nusrat' } }
    ],
    averageRating: 4.9,
    _count: { reviews: 2 },
    description: 'Engineered for SLA, MSLA, and LCD printers. Offers rapid curing times, excellent stability, and hyper-precise details of up to 25-micron layer resolutions. The ideal medium for jewelry patterns, detailed miniatures, and complex electronic port configurations with zero visible layer lines.',
    shortDescription: 'High precision photosensitive polymer liquid resin for detailed dental and jewelry molds.',
    specifications: {
      'Wavelength': '405 nm',
      'Viscosity': '150-200 mPa.s',
      'Density': '1.13 g/cm³',
      'Hardness': '84D Shore'
    }
  },
  {
    id: 'prod-5',
    title: 'Aluminum 6061-T6 CNC Prototype Block',
    slug: 'aluminum-6061-t6-cnc-block',
    basePrice: 3500,
    comparePrice: 4200,
    material: 'Resin', // Fallback mapped
    isFeatured: false,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'metal-milling', name: 'Metal Milling', slug: 'metal-milling' },
    brand: { id: 'prusa-research', name: 'Prusa Research' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/cnc1/600/600', altText: 'Aluminum Block' },
    variants: [
      { id: 'v11', variantName: 'Standard Raw Mill Finish', price: 3500, stockQuantity: 5, color: 'Metal' }
    ],
    images: [
      { id: 'img-5-1', imageUrl: 'https://picsum.photos/seed/cnc1/600/600', altText: 'Aluminum Block raw' },
      { id: 'img-5-2', imageUrl: 'https://picsum.photos/seed/cnc2/600/600', altText: 'CNC Machined block' }
    ],
    reviews: [
      { id: 'r9', rating: 5, title: 'Excellent Machinability', comment: 'Pure CNC billet metal. High strength, perfect for locally-machined tooling.', user: { firstName: 'Naimul' } },
      { id: 'r10', rating: 4.5, title: 'Premium Finish', comment: 'Extremely professional tolerances, and anodizes very well.', user: { firstName: 'Zahid' } }
    ],
    averageRating: 4.75,
    _count: { reviews: 2 },
    description: 'Precision milled billet block of 6061-T6 temper aluminum. Excellent machinability, structural integrity, and outstanding anodizing characteristics. Perfect for brackets, robotic manifolds, or functional components machined locally in Bangladesh.',
    shortDescription: 'Aircraft-grade structural aluminum block prepared for CNC mill setup and custom designs.',
    specifications: {
      'Alloy': '6061-T6 Aluminum',
      'Dimensions': '150mm x 100mm x 50mm',
      'Tensile Strength': '310 MPa',
      'Yield Strength': '276 MPa'
    }
  },
  {
    id: 'prod-6',
    title: 'Laser Cut Mild Steel Plate (3mm)',
    slug: 'laser-cut-mild-steel-3mm',
    basePrice: 1200,
    comparePrice: 1500,
    material: 'Nylon', // Mapped for fallback filters
    isFeatured: false,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'laser-cutting', name: 'Laser Cutting', slug: 'laser-cutting' },
    brand: { id: 'creality', name: 'Creality' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/sheet1/600/600', altText: 'Laser Cut Steel' },
    variants: [
      { id: 'v12', variantName: 'Oiled & Clean Raw Sheet', price: 1200, stockQuantity: 100, color: 'Steel' }
    ],
    images: [
      { id: 'img-6-1', imageUrl: 'https://picsum.photos/seed/sheet1/600/600', altText: 'Laser Cut Plate' },
      { id: 'img-6-2', imageUrl: 'https://picsum.photos/seed/sheet2/600/600', altText: 'Laser cutting process' }
    ],
    reviews: [
      { id: 'r11', rating: 4, title: 'Clean Edges', comment: 'Sharp laser cut edge, very minimal dross at the bottom surface.', user: { firstName: 'Mithun' } },
      { id: 'r12', rating: 4.5, title: 'High Grade Steel', comment: 'Superb weldability and excellent dimensions as requested in Dhaka.', user: { firstName: 'Rashed' } }
    ],
    averageRating: 4.25,
    _count: { reviews: 2 },
    description: 'For sheet metal designs and framing components. Low-carbon grade mild steel offers superb weldability and post-forming capabilities, cleanly laser cut with sharp edges and optimal surface quality.',
    shortDescription: 'Industrial precision cut steel brackets with precise tolerances and high tensile profiles.',
    specifications: {
      'Thickness': '3.0 mm',
      'Carbon Content': '0.15% - 0.20%',
      'Cutting Precision': '± 0.1 mm',
      'Yield Point': '250 MPa'
    }
  },
  {
    id: 'prod-7',
    title: 'Carbon Fiber Reinforced Nylon Spool',
    slug: 'carbon-fiber-reinforced-nylon-spool',
    basePrice: 3800,
    comparePrice: 4500,
    material: 'Nylon',
    isFeatured: true,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'sls', name: 'SLS', slug: 'sls' },
    brand: { id: 'bambu-lab', name: 'Bambu Lab' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/nyloncf1/600/600', altText: 'Carbon Fiber Nylon' },
    variants: [
      { id: 'v13', variantName: 'Carbon Matte Black', price: 3800, stockQuantity: 12, color: 'Black' }
    ],
    images: [
      { id: 'img-7-1', imageUrl: 'https://picsum.photos/seed/nyloncf1/600/600', altText: 'CF Nylon Spool' },
      { id: 'img-7-2', imageUrl: 'https://picsum.photos/seed/nyloncf2/600/600', altText: 'CF Nylon Printed Gear' }
    ],
    reviews: [
      { id: 'r13', rating: 5, title: 'Extremely Strong', comment: 'Unbelievably rigid. Structural brackets print with a clean matte gray appearance.', user: { firstName: 'Asif' } },
      { id: 'r14', rating: 5, title: 'Worth the Price', comment: 'Incredible layer adhesion and absolute rock-solid durability for industrial rigs.', user: { firstName: 'Kazi' } }
    ],
    averageRating: 5.0,
    _count: { reviews: 2 },
    description: 'Premium Nylon (PA) filament loaded with 20% high-modulus chopped carbon fibers. Delivers exceptional mechanical strength, stiffness, thermal resistance up to 150°C, and excellent outer finish consistency.',
    shortDescription: 'Ultra-tough, stiff structural grade material for structural load bearing fixtures.',
    specifications: {
      'Diameter': '1.75 mm',
      'Printing Temp': '260°C - 290°C',
      'Bed Temp': '80°C - 100°C',
      'Carbon Content': '20% Fiber Fill',
      'Heat Resistance': '150°C'
    }
  },
  {
    id: 'prod-8',
    title: 'High-Precision UV SLA Pro Resin',
    slug: 'high-precision-uv-sla-pro-resin',
    basePrice: 5500,
    comparePrice: 6500,
    material: 'Resin',
    isFeatured: true,
    status: 'ACTIVE' as const,
    productType: 'PHYSICAL' as const,
    category: { id: 'sla', name: 'SLA/Resin', slug: 'sla' },
    brand: { id: 'prusa-research', name: 'Prusa Research' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/resinpro1/600/600', altText: 'Pro SLA Resin Bottle' },
    variants: [
      { id: 'v14', variantName: 'Emerald Green', price: 5500, stockQuantity: 10, color: 'Green' },
      { id: 'v15', variantName: 'Obsidian Black', price: 5500, stockQuantity: 15, color: 'Black' }
    ],
    images: [
      { id: 'img-8-1', imageUrl: 'https://picsum.photos/seed/resinpro1/600/600', altText: 'Pro SLA Resin' },
      { id: 'img-8-2', imageUrl: 'https://picsum.photos/seed/resinpro2/600/600', altText: 'Precision SLA print detail' }
    ],
    reviews: [
      { id: 'r15', rating: 5, title: 'Perfect for High Detail', comment: 'Outstanding resolution and minimal shrinkage. Perfect for highly complex PCB cases.', user: { firstName: 'Rahman' } },
      { id: 'r16', rating: 4, title: 'Highly Stretchy', comment: 'Slightly flexible parameters which makes it much less brittle than standard resins.', user: { firstName: 'Moni' } }
    ],
    averageRating: 4.5,
    _count: { reviews: 2 },
    description: 'Pro grade 405nm UV photopolymer resin designed for professional workshops. Features exceptionally high tensile parameters, lower shrinkage below 1%, rapid exposure speed, and enhanced drop durability.',
    shortDescription: 'Industrial grade SLA resin with outstanding resilience and impact resistance.',
    specifications: {
      'Wavelength': '405 nm',
      'Exposure Time': '1.5 - 2.5s MSLA',
      'Tensile strength': '55 MPa',
      'Flexural modulus': '1400 MPa'
    }
  }
];

// Map mockProducts to legacy PRODUCTS structure to ensure full compatibility with original detail and listing pages
export const PRODUCTS: Product[] = mockProducts.map(p => ({
  id: p.id,
  name: p.title,
  slug: p.slug,
  categoryId: p.category.id,
  categoryName: p.category.name,
  description: p.description,
  shortDescription: p.shortDescription,
  price: p.basePrice,
  images: p.images.map(img => img.imageUrl),
  materials: [p.material],
  rating: p.averageRating,
  specifications: p.specifications as unknown as Record<string, string>,
  variants: p.variants.map(v => ({
    id: v.id,
    name: v.variantName,
    priceDelta: v.price - p.basePrice,
    stock: v.stockQuantity
  })),
  reviews: p.reviews.map((r, idx) => ({
    id: r.id || `rev-${p.id}-${idx}`,
    rating: r.rating,
    comment: r.comment,
    userName: r.user.firstName + ' Customer',
    date: '2026-05-15'
  })),
  featured: p.isFeatured
}));
