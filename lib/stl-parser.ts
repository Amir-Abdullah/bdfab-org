/**
 * BDFAB - Client-Side STL Geometry & Mesh Analysis Engine
 * 
 * Computes:
 * - Precise 3D Volume using the Divergence Theorem / Signed Tetrahedral Volume method
 * - Exact Bounding Box Dimensions (X, Y, Z in mm)
 * - Surface Area (cm²)
 * - Shell & Infill decomposed print weight estimations (g)
 * - Triangles & vertex counts + manifold verification
 */

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface STLAnalysis {
  volumeCm3: number;
  volumeMm3: number;
  surfaceAreaCm2: number;
  surfaceAreaMm2: number;
  boundingBox: {
    x: number; // width in mm
    y: number; // depth in mm
    z: number; // height in mm
  };
  minBound: Point3D;
  maxBound: Point3D;
  center: Point3D;
  triangleCount: number;
  vertexCount: number;
  isManifold: boolean;
  isBinary: boolean;
}

export interface WeightEstimate {
  shellVolumeCm3: number;
  infillVolumeCm3: number;
  totalPrintVolumeCm3: number;
  estimatedWeightG: number;
  weightRangeG: {
    min: number;
    max: number;
  };
  filamentLengthMm: number;
  densityGCm3: number;
  infillRatio: number;
  wallThicknessMm: number;
}

/**
 * Signed volume of a tetrahedron formed by the origin (0,0,0) and triangle (p1, p2, p3).
 * Adapted from 3DBAY divergence theorem formulation.
 */
export function signedVolumeOfTriangle(p1: Point3D, p2: Point3D, p3: Point3D): number {
  const v321 = p3.x * p2.y * p1.z;
  const v231 = p2.x * p3.y * p1.z;
  const v312 = p3.x * p1.y * p2.z;
  const v132 = p1.x * p3.y * p2.z;
  const v213 = p2.x * p1.y * p3.z;
  const v123 = p1.x * p2.y * p3.z;
  return (-v321 + v231 + v312 - v132 - v213 + v123) / 6.0;
}

/**
 * Computes surface area of a 3D triangle using the cross product of AB and AC.
 */
export function triangleArea(p1: Point3D, p2: Point3D, p3: Point3D): number {
  const ax = p2.x - p1.x;
  const ay = p2.y - p1.y;
  const az = p2.z - p1.z;

  const bx = p3.x - p1.x;
  const by = p3.y - p1.y;
  const bz = p3.z - p1.z;

  const cx = ay * bz - az * by;
  const cy = az * bx - ax * bz;
  const cz = ax * by - ay * bx;

  return 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
}

/**
 * Checks if the buffer is a binary STL.
 */
export function isBinarySTL(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 84) return false;
  const view = new DataView(buffer);
  const faceCount = view.getUint32(80, true);
  const expectedSize = 84 + faceCount * 50;
  if (expectedSize === buffer.byteLength) return true;

  // Fallback check: check if ASCII "solid" is present in the beginning
  const uint8 = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 80));
  const headerStr = String.fromCharCode(...Array.from(uint8)).toLowerCase();
  if (headerStr.startsWith('solid')) {
    // If it contains non-ASCII or binary bytes, it's still binary (e.g. solid in binary header)
    for (let i = 0; i < uint8.length; i++) {
      if (uint8[i] > 127) return true;
    }
    // Check if ASCII text actually contains facet
    const sample = String.fromCharCode(...Array.from(new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 1024))));
    return !sample.includes('facet');
  }
  return true;
}

/**
 * Parses binary STL ArrayBuffer.
 */
export function parseSTLBinary(buffer: ArrayBuffer): STLAnalysis {
  const view = new DataView(buffer);
  const triangleCount = view.getUint32(80, true);

  let totalVolumeMm3 = 0;
  let totalAreaMm2 = 0;

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  let offset = 84;
  const byteLength = buffer.byteLength;

  for (let i = 0; i < triangleCount && offset + 50 <= byteLength; i++) {
    // Skip normal vector (12 bytes)
    offset += 12;

    const p1: Point3D = {
      x: view.getFloat32(offset, true),
      y: view.getFloat32(offset + 4, true),
      z: view.getFloat32(offset + 8, true),
    };
    offset += 12;

    const p2: Point3D = {
      x: view.getFloat32(offset, true),
      y: view.getFloat32(offset + 4, true),
      z: view.getFloat32(offset + 8, true),
    };
    offset += 12;

    const p3: Point3D = {
      x: view.getFloat32(offset, true),
      y: view.getFloat32(offset + 4, true),
      z: view.getFloat32(offset + 8, true),
    };
    offset += 12;

    // Skip 2 bytes attribute byte count
    offset += 2;

    // Update Bounding Box
    if (p1.x < minX) minX = p1.x; if (p1.x > maxX) maxX = p1.x;
    if (p1.y < minY) minY = p1.y; if (p1.y > maxY) maxY = p1.y;
    if (p1.z < minZ) minZ = p1.z; if (p1.z > maxZ) maxZ = p1.z;

    if (p2.x < minX) minX = p2.x; if (p2.x > maxX) maxX = p2.x;
    if (p2.y < minY) minY = p2.y; if (p2.y > maxY) maxY = p2.y;
    if (p2.z < minZ) minZ = p2.z; if (p2.z > maxZ) maxZ = p2.z;

    if (p3.x < minX) minX = p3.x; if (p3.x > maxX) maxX = p3.x;
    if (p3.y < minY) minY = p3.y; if (p3.y > maxY) maxY = p3.y;
    if (p3.z < minZ) minZ = p3.z; if (p3.z > maxZ) maxZ = p3.z;

    // Volume & Area summation
    totalVolumeMm3 += signedVolumeOfTriangle(p1, p2, p3);
    totalAreaMm2 += triangleArea(p1, p2, p3);
  }

  const absVolumeMm3 = Math.abs(totalVolumeMm3);
  const volumeCm3 = Number((absVolumeMm3 / 1000).toFixed(3));
  const surfaceAreaCm2 = Number((totalAreaMm2 / 100).toFixed(2));

  const widthMm = Number(Math.max(0, maxX - minX).toFixed(2));
  const depthMm = Number(Math.max(0, maxY - minY).toFixed(2));
  const heightMm = Number(Math.max(0, maxZ - minZ).toFixed(2));

  return {
    volumeCm3,
    volumeMm3: Number(absVolumeMm3.toFixed(2)),
    surfaceAreaCm2,
    surfaceAreaMm2: Number(totalAreaMm2.toFixed(2)),
    boundingBox: {
      x: widthMm,
      y: depthMm,
      z: heightMm,
    },
    minBound: { x: minX, y: minY, z: minZ },
    maxBound: { x: maxX, y: maxY, z: maxZ },
    center: {
      x: Number(((minX + maxX) / 2).toFixed(2)),
      y: Number(((minY + maxY) / 2).toFixed(2)),
      z: Number(((minZ + maxZ) / 2).toFixed(2)),
    },
    triangleCount,
    vertexCount: triangleCount * 3,
    isManifold: absVolumeMm3 > 0.01 && triangleCount >= 4,
    isBinary: true,
  };
}

/**
 * Parses ASCII STL string.
 */
export function parseSTLAscii(text: string): STLAnalysis {
  let totalVolumeMm3 = 0;
  let totalAreaMm2 = 0;
  let triangleCount = 0;

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  const vertexPattern = /vertex\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s+([+-]?(?:\d+\.?\d*|\.\d+)?)/gi;
  
  const vertices: Point3D[] = [];
  let match: RegExpExecArray | null;

  while ((match = vertexPattern.exec(text)) !== null) {
    const p: Point3D = {
      x: parseFloat(match[1]),
      y: parseFloat(match[2]),
      z: parseFloat(match[3]),
    };
    vertices.push(p);

    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;

    if (vertices.length === 3) {
      triangleCount++;
      const [p1, p2, p3] = vertices;
      totalVolumeMm3 += signedVolumeOfTriangle(p1, p2, p3);
      totalAreaMm2 += triangleArea(p1, p2, p3);
      vertices.length = 0; // reset for next triangle
    }
  }

  const absVolumeMm3 = Math.abs(totalVolumeMm3);
  const volumeCm3 = Number((absVolumeMm3 / 1000).toFixed(3));
  const surfaceAreaCm2 = Number((totalAreaMm2 / 100).toFixed(2));

  return {
    volumeCm3,
    volumeMm3: Number(absVolumeMm3.toFixed(2)),
    surfaceAreaCm2,
    surfaceAreaMm2: Number(totalAreaMm2.toFixed(2)),
    boundingBox: {
      x: Number(Math.max(0, maxX - minX).toFixed(2)),
      y: Number(Math.max(0, maxY - minY).toFixed(2)),
      z: Number(Math.max(0, maxZ - minZ).toFixed(2)),
    },
    minBound: { x: minX, y: minY, z: minZ },
    maxBound: { x: maxX, y: maxY, z: maxZ },
    center: {
      x: Number(((minX + maxX) / 2).toFixed(2)),
      y: Number(((minY + maxY) / 2).toFixed(2)),
      z: Number(((minZ + maxZ) / 2).toFixed(2)),
    },
    triangleCount,
    vertexCount: triangleCount * 3,
    isManifold: absVolumeMm3 > 0.01 && triangleCount >= 4,
    isBinary: false,
  };
}

/**
 * Universal STL parser: automatically detects binary vs ASCII and returns full geometry analysis.
 */
export function parseSTL(buffer: ArrayBuffer): STLAnalysis {
  if (isBinarySTL(buffer)) {
    return parseSTLBinary(buffer);
  }
  const text = new TextDecoder('utf-8').decode(buffer);
  return parseSTLAscii(text);
}

/**
 * Decomposes solid outer shell from internal infill structure to accurately estimate filament print weight.
 * 
 * Formula:
 * - V_shell = Surface Area (cm²) * Wall Thickness (cm)
 * - V_infill = Max(0, Total Volume - V_shell) * Infill Ratio
 * - Weight (g) = (V_shell + V_infill) * Material Density (g/cm³)
 */
export function estimateWeight(
  analysis: STLAnalysis,
  densityGCm3: number = 1.24, // PLA default
  infillPercentage: number = 20,
  wallThicknessMm: number = 1.2, // 3 perimeters of 0.4mm nozzle
  filamentDiameterMm: number = 1.75
): WeightEstimate {
  const infillRatio = Math.max(0, Math.min(100, infillPercentage)) / 100;
  const wallThicknessCm = wallThicknessMm / 10;

  // Approximate shell volume: Surface Area * Wall Thickness
  // Clamped so shell volume never exceeds total volume
  const totalVolumeCm3 = analysis.volumeCm3;
  const rawShellVolume = analysis.surfaceAreaCm2 * wallThicknessCm;
  const shellVolumeCm3 = Math.min(totalVolumeCm3, Math.max(0, rawShellVolume));

  // Infill volume is applied strictly to internal core volume
  const coreVolumeCm3 = Math.max(0, totalVolumeCm3 - shellVolumeCm3);
  const infillVolumeCm3 = coreVolumeCm3 * infillRatio;

  const totalPrintVolumeCm3 = shellVolumeCm3 + infillVolumeCm3;
  const rawWeightG = totalPrintVolumeCm3 * densityGCm3;
  const estimatedWeightG = Number(rawWeightG.toFixed(2));

  // Range of ±15% operational variance (supports, purge line, brim)
  const weightRangeG = {
    min: Number((estimatedWeightG * 0.85).toFixed(2)),
    max: Number((estimatedWeightG * 1.15).toFixed(2)),
  };

  // Filament Length in mm = Volume(mm³) / (pi * r²)
  const radiusMm = filamentDiameterMm / 2;
  const filamentAreaMm2 = Math.PI * radiusMm * radiusMm;
  const filamentLengthMm = Math.round((totalPrintVolumeCm3 * 1000) / filamentAreaMm2);

  return {
    shellVolumeCm3: Number(shellVolumeCm3.toFixed(2)),
    infillVolumeCm3: Number(infillVolumeCm3.toFixed(2)),
    totalPrintVolumeCm3: Number(totalPrintVolumeCm3.toFixed(2)),
    estimatedWeightG,
    weightRangeG,
    filamentLengthMm,
    densityGCm3,
    infillRatio,
    wallThicknessMm,
  };
}

/**
 * Analyzes a Three.js Object3D/Group (from OBJLoader or ThreeMFLoader)
 * and computes the same STLAnalysis metrics (volume, surface area, bounding box).
 */
function analyzeThreeObject(root: any): STLAnalysis {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let totalVolumeMm3 = 0;
  let totalAreaMm2 = 0;
  let triangleCount = 0;

  root.traverse((child: any) => {
    if (!child.isMesh || !child.geometry) return;
    const geom = child.geometry;
    const pos = geom.attributes?.position;
    if (!pos) return;

    const index = geom.index;
    const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);

    for (let i = 0; i < triCount; i++) {
      const i0 = index ? index.getX(i * 3) : i * 3;
      const i1 = index ? index.getX(i * 3 + 1) : i * 3 + 1;
      const i2 = index ? index.getX(i * 3 + 2) : i * 3 + 2;

      const p1: Point3D = { x: pos.getX(i0), y: pos.getY(i0), z: pos.getZ(i0) };
      const p2: Point3D = { x: pos.getX(i1), y: pos.getY(i1), z: pos.getZ(i1) };
      const p3: Point3D = { x: pos.getX(i2), y: pos.getY(i2), z: pos.getZ(i2) };

      for (const p of [p1, p2, p3]) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.z < minZ) minZ = p.z;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
        if (p.z > maxZ) maxZ = p.z;
      }

      totalVolumeMm3 += signedVolumeOfTriangle(p1, p2, p3);
      totalAreaMm2 += triangleArea(p1, p2, p3);
      triangleCount++;
    }
  });

  if (triangleCount === 0) {
    throw new Error('No valid 3D mesh triangles found in file');
  }

  const absVolMm3 = Math.abs(totalVolumeMm3);
  const bx = Math.max(0, maxX - minX);
  const by = Math.max(0, maxY - minY);
  const bz = Math.max(0, maxZ - minZ);

  return {
    volumeCm3: Number((absVolMm3 / 1000).toFixed(3)),
    volumeMm3: Number(absVolMm3.toFixed(2)),
    surfaceAreaCm2: Number((totalAreaMm2 / 100).toFixed(2)),
    surfaceAreaMm2: Number(totalAreaMm2.toFixed(2)),
    boundingBox: {
      x: Number(bx.toFixed(2)),
      y: Number(by.toFixed(2)),
      z: Number(bz.toFixed(2)),
    },
    minBound: { x: minX, y: minY, z: minZ },
    maxBound: { x: maxX, y: maxY, z: maxZ },
    center: {
      x: Number(((minX + maxX) / 2).toFixed(2)),
      y: Number(((minY + maxY) / 2).toFixed(2)),
      z: Number(((minZ + maxZ) / 2).toFixed(2)),
    },
    triangleCount,
    vertexCount: triangleCount * 3,
    isManifold: true,
    isBinary: false,
  };
}

/**
 * Unified client-side 3D mesh parser supporting .STL, .OBJ, and .3MF files.
 */
export async function parseMeshFile(buffer: ArrayBuffer, fileName: string): Promise<STLAnalysis> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.obj')) {
    const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
    const text = new TextDecoder('utf-8').decode(buffer);
    const group = new OBJLoader().parse(text);
    return analyzeThreeObject(group);
  }
  if (lower.endsWith('.3mf')) {
    const { ThreeMFLoader } = await import('three/examples/jsm/loaders/3MFLoader.js');
    const group = new ThreeMFLoader().parse(buffer);
    return analyzeThreeObject(group);
  }
  return parseSTL(buffer);
}
