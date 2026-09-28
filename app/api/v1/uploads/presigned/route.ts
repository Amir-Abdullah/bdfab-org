import { NextRequest, NextResponse } from 'next/server';
import { getPresignedUploadUrl } from '@/lib/r2-storage';
import { supabaseAdmin } from '@/lib/supabase-admin';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fileName = body.fileName || 'model.stl';
    const fileType = body.fileType || 'STL';
    const fileSizeMb = body.fileSizeMb || 0;
    const userId = body.userId || 'guest';

    const timestamp = Date.now();
    const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `uploads/user-${userId}/${timestamp}-${cleanFileName}`;

    // Generate pre-signed PUT URL
    const { uploadUrl, fileUrl } = await getPresignedUploadUrl(storagePath, 'application/octet-stream');

    // Create record in Supabase Upload table
    const uploadId = crypto.randomUUID();
    const { data: uploadRecord, error: dbError } = await supabaseAdmin
      .from('Upload')
      .insert({
        id: uploadId,
        fileName: cleanFileName,
        fileType,
        fileSizeMb: Number(fileSizeMb),
        storagePath: fileUrl,
        userId: userId !== 'guest' ? userId : null,
        metadata: body.metadata || {},
        updatedAt: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      console.error('Failed to create upload record:', dbError);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: uploadRecord?.id || uploadId,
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
