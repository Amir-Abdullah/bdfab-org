'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { ThreeMFLoader } from 'three/examples/jsm/loaders/3MFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Box, Eye, RefreshCw, ZoomIn, ZoomOut, Layers, Maximize2, ShieldCheck, AlertCircle } from 'lucide-react';

interface STLViewerProps {
  fileBuffer: ArrayBuffer | null;
  fileName?: string;
  modelColor?: string;
  backgroundColor?: string;
  className?: string;
  autoRotate?: boolean;
  showGrid?: boolean;
  showDimensions?: boolean;
  dimensions?: { x: number; y: number; z: number };
}

export function STLViewer({
  fileBuffer,
  fileName,
  modelColor = '#8B5E3C',
  backgroundColor = '#FDFBF7',
  className = '',
  autoRotate = false,
  showGrid = true,
  showDimensions = true,
  dimensions,
}: STLViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRotating, setIsRotating] = useState<boolean>(autoRotate);
  const [isWireframe, setIsWireframe] = useState<boolean>(false);

  // References for Three.js instance controls
  const controlsRef = useRef<OrbitControls | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Update color dynamically when modelColor prop changes
  useEffect(() => {
    if (meshRef.current && meshRef.current.material) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(modelColor);
    }
  }, [modelColor]);

  useEffect(() => {
    if (!mountRef.current || !fileBuffer) {
      const timer = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timer);
    }

    let isCancelled = false;

    // Validate binary STL buffer length
    if (fileBuffer.byteLength === 0) {
      const timer = setTimeout(() => {
        if (!isCancelled) {
          setError('EMPTY_STL_BUFFER: File contains no binary mesh data');
          setLoading(false);
        }
      }, 0);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
      };
    }

    const lowerName = (fileName || '').toLowerCase();
    const isStl = !lowerName.endsWith('.obj') && !lowerName.endsWith('.3mf');

    if (isStl && fileBuffer.byteLength < 84) {
      const timer = setTimeout(() => {
        if (!isCancelled) {
          setError('INVALID_STL_HEADER: File too small to contain standard 84-byte STL header');
          setLoading(false);
        }
      }, 0);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
      };
    }

    const container = mountRef.current;
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 500;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    if (backgroundColor === 'transparent') {
      scene.background = null;
    } else {
      scene.background = new THREE.Color(backgroundColor);
    }

    // 2. Camera Setup (3DBAY camera pattern with Z-up for 3D printing)
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 10000);
    cameraRef.current = camera;
    camera.up.set(0, 0, 1); // Z is vertical in 3D slicing

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Clear previous children
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // 4. Lighting (Headlight + Ambient + Ground bounce)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0xfff7ed, 0x475569, 0.8);
    scene.add(hemisphereLight);

    const headLight = new THREE.DirectionalLight(0xffffff, 1.2);
    headLight.castShadow = true;
    headLight.shadow.mapSize.width = 1024;
    headLight.shadow.mapSize.height = 1024;
    scene.add(headLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0xffedd5, 0.6);
    fillLight.position.set(-100, -100, 200);
    scene.add(fillLight);

    // 5. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.autoRotate = isRotating;
    controls.autoRotateSpeed = 2.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // Don't orbit too far below ground

    // 6. Parse 3D Geometry (.STL, .OBJ, .3MF)
    let geometry: THREE.BufferGeometry;
    try {
      if (lowerName.endsWith('.obj') || lowerName.endsWith('.3mf')) {
        const group = lowerName.endsWith('.obj')
          ? new OBJLoader().parse(new TextDecoder('utf-8').decode(fileBuffer))
          : new ThreeMFLoader().parse(fileBuffer);

        const geometries: THREE.BufferGeometry[] = [];
        group.traverse((child: any) => {
          if (child.isMesh && child.geometry) {
            const g = child.geometry.clone();
            if (g.index) {
              const nonIndexed = g.toNonIndexed();
              geometries.push(nonIndexed);
            } else {
              geometries.push(g);
            }
          }
        });

        if (geometries.length === 0) {
          throw new Error('No valid mesh geometry found in file');
        }
        geometry =
          geometries.length === 1
            ? geometries[0]
            : mergeGeometries(geometries, false) || geometries[0];
      } else {
        const loader = new STLLoader();
        geometry = loader.parse(fileBuffer);
      }
      geometry.computeVertexNormals();
      geometry.center(); // Center at origin (0, 0, 0)
    } catch (err: any) {
      console.error('Error parsing 3D file:', err);
      const timer = setTimeout(() => {
        if (!isCancelled) {
          setError('Failed to parse 3D model file. Please ensure it is a valid .STL, .OBJ, or .3MF file.');
          setLoading(false);
        }
      }, 0);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
      };
    }

    // 7. Create Material & Mesh
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(modelColor),
      roughness: 0.35,
      metalness: 0.15,
      wireframe: isWireframe,
      flatShading: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    meshRef.current = mesh;

    // Compute bounding box for ground alignment and camera positioning
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox || new THREE.Box3();
    const size = new THREE.Vector3();
    bbox.getSize(size);

    // Lift model so its bottom sits right on the Z=0 build plate
    const bottomZ = bbox.min.z;
    mesh.position.z = -bottomZ;

    // 8. Ground Grid Build Plate (3D printer heated bed representation)
    if (showGrid) {
      const maxDim = Math.max(size.x, size.y, size.z, 80);
      const bedSize = Math.max(220, Math.ceil((maxDim * 1.5) / 10) * 10);
      
      const gridHelper = new THREE.GridHelper(bedSize, Math.floor(bedSize / 10), 0xEA580C, 0xE2E8F0);
      gridHelper.rotation.x = Math.PI / 2; // Orient grid to XY build plane
      gridHelper.position.z = 0;
      scene.add(gridHelper);

      // Subtle shadow catcher plane
      const shadowPlaneGeo = new THREE.PlaneGeometry(bedSize, bedSize);
      const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.12 });
      const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
      shadowPlane.receiveShadow = true;
      shadowPlane.position.z = -0.05;
      scene.add(shadowPlane);
    }

    // 9. Camera Auto-Framing (3DBAY optimal distance calculation)
    const maxDim = Math.max(size.x, size.y, size.z, 20);
    const cameraDistance = maxDim * 2.2;

    camera.position.set(cameraDistance * 0.8, -cameraDistance * 1.1, cameraDistance * 0.9);
    controls.target.set(0, 0, size.z / 2);
    camera.lookAt(0, 0, size.z / 2);
    controls.update();

    setTimeout(() => {
      if (!isCancelled) {
        setLoading(false);
        setError(null);
      }
    }, 0);

    // 10. Animation Loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();

      // Headlight follows camera position (from 3DBAY)
      headLight.position.copy(camera.position);

      renderer.render(scene, camera);
    };
    animate();

    // 11. Responsive Resize Observer with aspect ratio update
    let resizeRaf: number | null = null;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0) {
          if (resizeRaf) cancelAnimationFrame(resizeRaf);
          resizeRaf = requestAnimationFrame(() => {
            if (cameraRef.current && rendererRef.current) {
              cameraRef.current.aspect = newWidth / newHeight;
              cameraRef.current.updateProjectionMatrix();
              rendererRef.current.setSize(newWidth, newHeight);
            }
          });
        }
      }
    });
    resizeObserver.observe(container);

    // 12. Cleanup
    return () => {
      isCancelled = true;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeObserver.disconnect();
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [fileBuffer, isWireframe, showGrid, backgroundColor, modelColor, isRotating]);

  // Update wireframe mode
  const toggleWireframe = () => {
    setIsWireframe((prev) => !prev);
  };

  // Toggle rotation
  const toggleRotation = () => {
    const nextState = !isRotating;
    setIsRotating(nextState);
    if (controlsRef.current) {
      controlsRef.current.autoRotate = nextState;
    }
  };

  // Reset Camera View
  const resetCamera = () => {
    if (!controlsRef.current || !meshRef.current || !cameraRef.current) return;
    const geometry = meshRef.current.geometry;
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox || new THREE.Box3();
    const size = new THREE.Vector3();
    bbox.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 20);
    const cameraDistance = maxDim * 2.2;

    cameraRef.current.position.set(cameraDistance * 0.8, -cameraDistance * 1.1, cameraDistance * 0.9);
    controlsRef.current.target.set(0, 0, size.z / 2);
    controlsRef.current.update();
  };

  // Zoom controls
  const handleZoom = (delta: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    camera.position.multiplyScalar(delta);
    controlsRef.current.update();
  };

  return (
    <div className={`relative overflow-hidden w-full h-full min-h-[500px] flex flex-col flex-1 rounded-2xl border border-[#E7D7C9] bg-[#FDFBF7] shadow-sm ${className}`}>
      {/* 3D WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-0 cursor-grab active:cursor-grabbing flex-1"
      />

      {/* Viewport Floating Orbit & Inspection Controls (Positioned at bottom right to avoid overlapping header and dock) */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-black/75 backdrop-blur-md p-1.5 rounded-lg border border-white/20 shadow-lg pointer-events-auto">
        <button
          type="button"
          onClick={toggleRotation}
          title={isRotating ? 'Pause auto-rotation' : 'Start auto-rotation'}
          className={`p-1.5 rounded-sm transition-colors text-xs flex items-center justify-center cursor-pointer ${
            isRotating ? 'bg-[#FF7A3D] text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={toggleWireframe}
          title={isWireframe ? 'Shaded mode' : 'Wireframe mode'}
          className={`p-1.5 rounded-sm transition-colors text-xs flex items-center justify-center cursor-pointer ${
            isWireframe ? 'bg-[#FF7A3D] text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(0.85)}
          title="Zoom In"
          className="p-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-xs cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(1.15)}
          title="Zoom Out"
          className="p-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-xs cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={resetCamera}
          title="Reset View"
          className="p-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-xs cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-[#FDFBF7]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-10">
          <div className="w-8 h-8 rounded-full border-2 border-[#FF7A3D] border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-[#8B5E3C]">Parsing 3D Mesh Geometry...</p>
        </div>
      )}

      {/* Error Fallback */}
      {error && (
        <div className="absolute inset-0 bg-[#FFF7F0] p-6 flex flex-col items-center justify-center text-center gap-3 z-20">
          <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-[#5C3B28]">Preview Unavailable</h4>
          <p className="text-xs text-[#8B5E3C] max-w-[280px]">{error}</p>
        </div>
      )}
    </div>
  );
}
export default STLViewer;
