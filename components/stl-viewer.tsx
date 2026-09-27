'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { Box, Eye, RefreshCw, ZoomIn, ZoomOut, Layers, Maximize2, ShieldCheck, AlertCircle } from 'lucide-react';

interface STLViewerProps {
  fileBuffer: ArrayBuffer | null;
  fileName?: string;
  modelColor?: string;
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
  const [activeColor, setActiveColor] = useState<string>(modelColor);

  // References for Three.js instance controls
  const controlsRef = useRef<OrbitControls | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Update color when modelColor prop changes
  useEffect(() => {
    setActiveColor(modelColor);
    if (meshRef.current && meshRef.current.material) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(modelColor);
    }
  }, [modelColor]);

  useEffect(() => {
    if (!mountRef.current || !fileBuffer) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const container = mountRef.current;
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 340;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xFDFBF7); // BDFAB soft canvas cream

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

    // 6. Parse STL Geometry
    let geometry: THREE.BufferGeometry;
    try {
      const loader = new STLLoader();
      geometry = loader.parse(fileBuffer);
      geometry.computeVertexNormals();
      geometry.center(); // Center at origin (0, 0, 0)
    } catch (err: any) {
      console.error('Error parsing STL:', err);
      setError('Failed to parse 3D STL file. Please ensure it is a valid binary or ASCII STL.');
      setLoading(false);
      return;
    }

    // 7. Create Material & Mesh
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeColor),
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

    setLoading(false);

    // 10. Animation Loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();

      // Headlight follows camera position (from 3DBAY)
      headLight.position.copy(camera.position);

      renderer.render(scene, camera);
    };
    animate();

    // 11. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = newWidth / newHeight;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    // 12. Cleanup
    return () => {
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
  }, [fileBuffer, isWireframe, showGrid]);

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
    <div className={`relative overflow-hidden rounded-2xl border border-[#E7D7C9] bg-[#FDFBF7] shadow-sm flex flex-col ${className}`}>
      {/* 3D WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-[340px] cursor-grab active:cursor-grabbing flex-1"
      />

      {/* Top Floating Info Bar */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#E7D7C9]/80 shadow-xs pointer-events-auto text-xs font-medium text-[#5C3B28]">
          <Box className="w-3.5 h-3.5 text-[#FF7A3D]" />
          <span className="truncate max-w-[160px] font-semibold">{fileName || '3D Preview'}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FF7A3D]/10 text-[#FF7A3D] font-bold">
            Interactive
          </span>
        </div>

        {/* Viewport Control Buttons */}
        <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-md p-1 rounded-xl border border-[#E7D7C9]/80 shadow-xs pointer-events-auto">
          <button
            type="button"
            onClick={toggleRotation}
            title={isRotating ? 'Pause auto-rotation' : 'Start auto-rotation'}
            className={`p-1.5 rounded-lg transition-colors text-xs flex items-center justify-center ${
              isRotating ? 'bg-[#FF7A3D] text-white' : 'text-[#8B5E3C] hover:bg-[#F5E6D3]'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={toggleWireframe}
            title={isWireframe ? 'Shaded mode' : 'Wireframe mode'}
            className={`p-1.5 rounded-lg transition-colors text-xs flex items-center justify-center ${
              isWireframe ? 'bg-[#FF7A3D] text-white' : 'text-[#8B5E3C] hover:bg-[#F5E6D3]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleZoom(0.85)}
            title="Zoom In"
            className="p-1.5 rounded-lg text-[#8B5E3C] hover:bg-[#F5E6D3] transition-colors text-xs"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleZoom(1.15)}
            title="Zoom Out"
            className="p-1.5 rounded-lg text-[#8B5E3C] hover:bg-[#F5E6D3] transition-colors text-xs"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={resetCamera}
            title="Reset View"
            className="p-1.5 rounded-lg text-[#8B5E3C] hover:bg-[#F5E6D3] transition-colors text-xs"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Floating Dimension Pill */}
      {showDimensions && dimensions && (
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#E7D7C9]/80 shadow-xs pointer-events-auto text-[11px] text-[#5C3B28] flex items-center gap-3">
          <div className="flex items-center gap-1 font-mono">
            <span className="text-[#8B5E3C]/70">W:</span>
            <span className="font-semibold">{dimensions.x} mm</span>
          </div>
          <div className="w-px h-3 bg-[#E7D7C9]" />
          <div className="flex items-center gap-1 font-mono">
            <span className="text-[#8B5E3C]/70">D:</span>
            <span className="font-semibold">{dimensions.y} mm</span>
          </div>
          <div className="w-px h-3 bg-[#E7D7C9]" />
          <div className="flex items-center gap-1 font-mono">
            <span className="text-[#8B5E3C]/70">H:</span>
            <span className="font-semibold">{dimensions.z} mm</span>
          </div>
        </div>
      )}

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
