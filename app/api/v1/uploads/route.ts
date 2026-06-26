import { NextRequest, NextResponse } from 'next/server';
import { mockUploads } from '@/lib/mock-uploads';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: mockUploads
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
    }

    const fileId = `file-${Math.floor(Math.random() * 90000) + 10000}`;
    const fileSizeMb = parseFloat((file.size / (1024 * 1024)).toFixed(2));
    const ext = file.name.split('.').pop()?.toUpperCase() || 'STL';

    const newUpload = {
      id: fileId,
      fileName: file.name,
      fileType: (['STL', 'OBJ', 'STEP', '3MF'].includes(ext) ? ext : 'STL') as 'STL' | 'OBJ' | 'STEP' | '3MF',
      fileSizeMb,
      status: 'ANALYZED' as const,
      uploadedAt: new Date().toISOString(),
      volumeCm3: Math.round(5.0 + fileSizeMb * 2.5),
      dimensions: {
        x: Math.round(40 + fileSizeMb * 5),
        y: Math.round(30 + fileSizeMb * 4),
        z: Math.round(20 + fileSizeMb * 3),
      }
    };

    mockUploads.unshift(newUpload);

    return NextResponse.json({
      success: true,
      fileId,
      fileName: file.name,
      fileSizeMb,
      data: newUpload
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
