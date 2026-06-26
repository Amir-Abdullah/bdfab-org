import { NextRequest, NextResponse } from 'next/server';

const BRANDS = [
  { id: 'bambu-lab', name: 'Bambu Lab', country: 'Global' },
  { id: 'prusa-research', name: 'Prusa Research', country: 'Czechia' },
  { id: 'creality', name: 'Creality', country: 'China' },
  { id: 'elegoo', name: 'Elegoo', country: 'Global' },
  { id: 'ultimaker', name: 'UltiMaker', country: 'Netherlands' }
];

export async function GET(req: NextRequest) {
  return NextResponse.json({ success: true, data: BRANDS });
}
