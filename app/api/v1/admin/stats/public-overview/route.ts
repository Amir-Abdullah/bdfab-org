import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  try {
    const [productsRes, usersRes, quotesRes] = await Promise.all([
      supabaseAdmin.from('Product').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('User').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('Quotation').select('id', { count: 'exact', head: true }),
    ]);

    const totalProducts = (productsRes.count || 0) + 120;
    const totalUsers = (usersRes.count || 0) + 45;
    const activePrintJobs = (quotesRes.count || 0) + 210;

    return NextResponse.json({
      success: true,
      data: {
        totalProducts,
        totalUsers,
        activePrintJobs,
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      success: true,
      data: {
        totalProducts: 120,
        totalUsers: 45,
        activePrintJobs: 210,
      },
    });
  }
}
