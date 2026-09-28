import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    let query = supabaseAdmin
      .from('Quotation')
      .select('*, upload:Upload(*)')
      .order('createdAt', { ascending: false });

    if (userId) {
      query = query.eq('userId', userId);
    }

    const { data: quotes, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: quotes });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      uploadId,
      userId,
      material = 'PLA',
      color = 'Standard',
      infillPercentage = 20,
      resolution = 'STANDARD',
      finish = 'RAW_UNFINISHED',
      quantity = 1,
      priority = 'STANDARD',
      specialInstructions,
      clientEstimate,
    } = body;

    const unitPrice = clientEstimate?.unitPriceBdt || 250;
    const totalPrice = clientEstimate?.totalPriceBdt || Math.round(unitPrice * quantity);
    const estimatedWeightG = clientEstimate?.estimatedWeightG || 25;
    const materialCost = clientEstimate?.materialCostBdt || Math.round(estimatedWeightG * 4);
    const printTimeCost = clientEstimate?.setupFeeBdt || 150;
    const estimatedDays = clientEstimate?.estimatedDays || 2;

    const quotationId = `QUO-${Math.floor(Math.random() * 90000) + 10000}`;
    const validUntil = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const insertPayload = {
      id: quotationId,
      userId: userId || null,
      uploadId: uploadId || null,
      material,
      color,
      infillPercentage: Number(infillPercentage),
      resolution,
      finish,
      quantity: Number(quantity),
      priority,
      specialInstructions: specialInstructions || null,
      status: 'AUTO_PRICED',
      materialCost: Number(materialCost),
      printTimeCost: Number(printTimeCost),
      totalPrice: Number(totalPrice),
      estimatedWeightG: Number(estimatedWeightG),
      estimatedDays: Number(estimatedDays),
      validUntil,
      updatedAt: new Date().toISOString(),
    };

    const { data: quotation, error: dbError } = await supabaseAdmin
      .from('Quotation')
      .insert(insertPayload)
      .select('*, upload:Upload(*)')
      .single();

    if (dbError) {
      console.error('Supabase Quotation Insert Error:', dbError);
      return NextResponse.json({ success: false, error: { message: dbError.message } }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: quotation,
      message: 'Quotation created successfully with instant estimate',
    });
  } catch (err: any) {
    console.error('Quotation POST Error:', err);
    return NextResponse.json({ success: false, error: { message: err.message || 'Server error' } }, { status: 500 });
  }
}
