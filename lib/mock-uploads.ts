export interface Upload {
  id: string;
  fileName: string;
  fileType: 'STL' | 'OBJ' | 'STEP' | '3MF';
  fileSizeMb: number;
  status: 'PENDING' | 'ANALYZED' | 'FAILED';
  uploadedAt: string;
  volumeCm3?: number;
  dimensions?: {
    x: number;
    y: number;
    z: number;
  };
}

export let mockUploads: Upload[] = [
  {
    id: 'file-29381',
    fileName: 'quadcopter_frame_arm.stl',
    fileType: 'STL',
    fileSizeMb: 14.2,
    status: 'ANALYZED',
    uploadedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    volumeCm3: 45.6,
    dimensions: { x: 125, y: 35, z: 12 }
  },
  {
    id: 'file-10492',
    fileName: 'enclosure_bottom_base.step',
    fileType: 'STEP',
    fileSizeMb: 3.5,
    status: 'PENDING',
    uploadedAt: new Date().toISOString()
  },
  {
    id: 'file-49210',
    fileName: 'corrupted_gearbox_mesh.3mf',
    fileType: '3MF',
    fileSizeMb: 52.1,
    status: 'FAILED',
    uploadedAt: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];
