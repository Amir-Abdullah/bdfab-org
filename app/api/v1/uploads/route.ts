import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { uploadBufferToR2 } from '@/lib/r2-storage';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    const { data: uploads, error } = await supabaseAdmin
      .from('Upload')
      .select('*')
      .order('createdAt', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: uploads });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const rawUserId = formData.get('userId') as string;
    const userId = rawUserId && rawUserId !== 'guest' ? rawUserId : null;
    
    if (!file) {
      return NextResponse.json({ success: false, error: { message: 'No file uploaded' } }, { status: 400 });
    }

    const timestamp = Date.now();
    const originalName = file.name;
    const cleanFileName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `uploads/user-${userId || 'guest'}/${timestamp}-${cleanFileName}`;
    const fileSize = file.size;
    const ext = cleanFileName.split('.').pop()?.toUpperCase() || 'STL';

    // Upload to R2
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileUrl = await uploadBufferToR2(storagePath, buffer, file.type || 'application/octet-stream');

    const uploadId = crypto.randomUUID();
    const now = new Date().toISOString();

    const { data: uploadRecord, error: dbError } = await supabaseAdmin
      .from('Upload')
      .insert({
        id: uploadId,
        fileName: cleanFileName,
        originalName,
        fileType: ['STL', 'OBJ', 'STEP', '3MF'].includes(ext) ? ext : 'STL',
        fileSize,
        storagePath: fileUrl,
        userId,
        status: 'ANALYZED',
        analysisData: {},
        updatedAt: now,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error storing upload:', dbError);
      return NextResponse.json({ success: false, error: { message: dbError.message } }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: uploadRecord,
      message: 'File uploaded successfully',
    });
  } catch (err: any) {
    console.error('Upload handler error:', err);
    return NextResponse.json({ success: false, error: { message: err.message || 'Upload failed' } }, { status: 500 });
  }
}
