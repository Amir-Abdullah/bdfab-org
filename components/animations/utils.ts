/**
 * Three.js Animation & Physics Utilities for BDFAB Additive Manufacturing
 */
import * as THREE from 'three';

export interface BuildVolume {
  x: number;
  y: number;
  z: number;
}

export const COREXY_BUILD_VOLUME: BuildVolume = {
  x: 256,
  y: 256,
  z: 256,
};

/**
 * Calculates smooth gantry toolpath positions along X and Y axes
 * Matching circular perimeter / infill kinematics
 */
export function computeNozzlePosition(timeMs: number, radius = 50): { x: number; y: number } {
  const angle = (timeMs / 1000) * Math.PI;
  return {
    x: Number((Math.cos(angle) * radius).toFixed(2)),
    y: Number((Math.sin(angle) * radius).toFixed(2)),
  };
}

/**
 * Caps WebGL pixel ratio to protect GPU framerate on high-DPI displays
 */
export function computePixelRatio(deviceDPR: number, maxDpr = 1.5): number {
  return Math.min(deviceDPR || 1.0, maxDpr);
}

/**
 * Prevents NaN aspect ratio calculation when canvas container has zero dimensions
 */
export function calculateSafeAspect(width: number, height: number): number {
  if (!width || !height || width <= 0 || height <= 0) {
    return 1.0;
  }
  return width / height;
}

/**
 * Calculates clipping plane height for interactive layer slicing visualization
 */
export function calculateClippingHeight(currentLayer: number, layerHeightMm = 0.2): number {
  return Number((currentLayer * layerHeightMm).toFixed(2));
}

export interface PerformanceTier {
  tier: 'LOW_POWER' | 'HIGH_FIDELITY';
  shadowsEnabled: boolean;
  particleCount: number;
}

/**
 * Assesses performance tier based on average framerate to prevent thermal throttling
 */
export function assessPerformanceTier(avgFps: number): PerformanceTier {
  if (avgFps < 30) {
    return {
      tier: 'LOW_POWER',
      shadowsEnabled: false,
      particleCount: 50,
    };
  }
  return {
    tier: 'HIGH_FIDELITY',
    shadowsEnabled: true,
    particleCount: 300,
  };
}

/**
 * Thoroughly disposes Three.js geometries, materials, textures, and renderer
 */
export function disposeThreeResources(
  root: THREE.Object3D | THREE.Scene,
  renderer?: THREE.WebGLRenderer | null,
): void {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => {
            disposeMaterial(mat);
          });
        } else {
          disposeMaterial(mesh.material);
        }
      }
    }
  });

  if (renderer) {
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  }
}

function disposeMaterial(mat: THREE.Material): void {
  // Dispose all associated textures safely across standard, phong, basic materials
  const matAny = mat as any;
  if (matAny.map && typeof matAny.map.dispose === 'function') matAny.map.dispose();
  if (matAny.lightMap && typeof matAny.lightMap.dispose === 'function') matAny.lightMap.dispose();
  if (matAny.bumpMap && typeof matAny.bumpMap.dispose === 'function') matAny.bumpMap.dispose();
  if (matAny.normalMap && typeof matAny.normalMap.dispose === 'function') matAny.normalMap.dispose();
  if (matAny.roughnessMap && typeof matAny.roughnessMap.dispose === 'function') matAny.roughnessMap.dispose();
  if (matAny.metalnessMap && typeof matAny.metalnessMap.dispose === 'function') matAny.metalnessMap.dispose();
  if (matAny.specularMap && typeof matAny.specularMap.dispose === 'function') matAny.specularMap.dispose();
  if (matAny.envMap && typeof matAny.envMap.dispose === 'function') matAny.envMap.dispose();
  mat.dispose();
}
