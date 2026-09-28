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
    const userId = (formData.get('userId') as string) || 'guest';
    
    if (!file) {
      return NextResponse.json({ success: false, error: { message: 'No file uploaded' } }, { status: 400 });
    }

    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `uploads/user-${userId}/${timestamp}-${cleanFileName}`;
    const fileSizeMb = parseFloat((file.size / (1024 * 1024)).toFixed(2));
    const ext = cleanFileName.split('.').pop()?.toUpperCase() || 'STL';

    // Upload to R2
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileUrl = await uploadBufferToR2(storagePath, buffer, file.type || 'application/octet-stream');

    const uploadId = crypto.randomUUID();
    const { data: uploadRecord, error: dbError } = await supabaseAdmin
      .from('Upload')
      .insert({
        id: uploadId,
        fileName: cleanFileName,
        fileType: (['STL', 'OBJ', 'STEP', '3MF'].includes(ext) ? ext : 'STL'),
        fileSizeMb,
        storagePath: fileUrl,
        userId: userId !== 'guest' ? userId : null,
        metadata: {},
        updatedAt: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error storing upload:', dbError);
    }

    return NextResponse.json({
      success: true,
      data: uploadRecord || {
        id: uploadId,
        fileName: cleanFileName,
        fileType: ext,
        fileSizeMb,
        storagePath: fileUrl,
      },
      message: 'File uploaded successfully',
    });
  } catch (err: any) {
    console.error('Upload handler error:', err);
    return NextResponse.json({ success: false, error: { message: err.message || 'Upload failed' } }, { status: 500 });
  }
}
