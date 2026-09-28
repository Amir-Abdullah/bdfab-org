import { NextRequest, NextResponse } from 'next/server';
import { getPresignedUploadUrl } from '@/lib/r2-storage';
import { supabaseAdmin } from '@/lib/supabase-admin';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const originalName = body.fileName || 'model.stl';
    const fileType = (body.fileType || 'STL').toUpperCase();
    const fileSizeMb = Number(body.fileSizeMb) || 0;
    const fileSize = Math.round(fileSizeMb * 1024 * 1024);
    const userId = body.userId && body.userId !== 'guest' ? body.userId : null;

    const timestamp = Date.now();
    const cleanFileName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `uploads/user-${userId || 'guest'}/${timestamp}-${cleanFileName}`;

    // Generate pre-signed PUT URL
    const { uploadUrl, fileUrl } = await getPresignedUploadUrl(storagePath, 'application/octet-stream');

    // Create record in Supabase Upload table
    const uploadId = crypto.randomUUID();
    const now = new Date().toISOString();
    
    const { data: uploadRecord, error: dbError } = await supabaseAdmin
      .from('Upload')
      .insert({
        id: uploadId,
        fileName: cleanFileName,
        originalName,
        fileType: ['STL', 'OBJ', 'STEP', '3MF'].includes(fileType) ? fileType : 'STL',
        fileSize,
        storagePath: fileUrl,
        userId,
        status: 'ANALYZED',
        analysisData: body.analysisData || {},
        updatedAt: now,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Failed to create upload record:', dbError);
      return NextResponse.json(
        { success: false, error: { message: `Database error: ${dbError.message}` } },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: uploadRecord.id,
        uploadUrl,
        fileUrl,
        fileName: cleanFileName,
        storagePath: fileUrl,
      },
      message: 'Presigned upload URL generated successfully',
    });
  } catch (err: any) {
    console.error('Error creating presigned URL:', err);
    return NextResponse.json(
      { success: false, error: { message: err.message || 'Internal server error' } },
      { status: 500 }
    );
  }
}
