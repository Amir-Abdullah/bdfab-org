import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest) {
  try {
    // Check if there are any queued slicing jobs
    const { count, error } = await supabaseAdmin
      .from('Quotation')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'SLICING_QUEUED');

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const slicerUrl = process.env.SLICER_SERVICE_URL;
    const slicerSecret = process.env.SLICER_SECRET || 'bdfab-slicer-secret-key-2026';

    if (!slicerUrl) {
      return NextResponse.json({
        success: true,
        message: 'No SLICER_SERVICE_URL configured in environment.',
        pendingJobsCount: count || 0,
      });
    }

    // If there are pending jobs, wake up the Render service
    let triggered = false;
    if ((count || 0) > 0) {
      await fetch(`${slicerUrl.replace(/\/+$/, '')}/trigger`, {
        method: 'POST',
        headers: {
          'x-slicer-secret': slicerSecret,
          'Content-Type': 'application/json',
        },
      }).catch((err) => {
        console.warn('⚠️ Cron wake-up request error:', err.message);
      });
      triggered = true;
    }

    return NextResponse.json({
      success: true,
      pendingJobsCount: count || 0,
      triggered,
      message: triggered
        ? `Found ${count} queued jobs; sent wake-up trigger to Render Slicer Service.`
        : 'No pending jobs in queue. Slicer remained asleep.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
