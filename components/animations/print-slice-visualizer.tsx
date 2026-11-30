'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  calculateClippingHeight,
  computePixelRatio,
  calculateSafeAspect,
  disposeThreeResources,
} from './utils';
import {
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Layers,
  Cpu,
  Eye,
  Zap,
  Gauge,
  Box,
  Compass,
} from 'lucide-react';

export type InfillType = 'GRID' | 'RECTILINEAR' | 'GYROID' | 'CONCENTRIC';

export interface PrintSliceVisualizerProps {
  className?: string;
  totalLayers?: number;
  initialLayer?: number;
  layerHeightMm?: number;
  autoPlay?: boolean;
  modelGeometry?: THREE.BufferGeometry;
  onLayerChange?: (layer: number, heightMm: number) => void;
}

export function PrintSliceVisualizer({
  className = '',
  totalLayers = 200,
  initialLayer = 50,
  layerHeightMm = 0.2,
  autoPlay = false,
  modelGeometry,
  onLayerChange,
}: PrintSliceVisualizerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [currentLayer, setCurrentLayer] = useState<number>(initialLayer);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [infillType, setInfillType] = useState<InfillType>('GRID');
  const [viewMode, setViewMode] = useState<'SOLID_INFILL' | 'TOOLPATH_ONLY' | 'GHOST_INFILL'>('SOLID_INFILL');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Computed slice height matching contract
  const clipHeightMm = useMemo(() => {
    return calculateClippingHeight(currentLayer, layerHeightMm);
  }, [currentLayer, layerHeightMm]);

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const isIntersectingRef = useRef<boolean>(true);
  const isPlayingRef = useRef<boolean>(autoPlay);
  const currentLayerRef = useRef<number>(initialLayer);
  const clipHeightMmRef = useRef<number>(clipHeightMm);
  const infillTypeRef = useRef<InfillType>(infillType);
  const playbackSpeedRef = useRef<number>(playbackSpeed);
  const clippingPlaneRef = useRef<THREE.Plane | null>(null);

  // Mesh refs
  const solidMeshRef = useRef<THREE.Mesh | null>(null);
  const ghostMeshRef = useRef<THREE.Mesh | null>(null);
  const infillLinesGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    currentLayerRef.current = currentLayer;
    clipHeightMmRef.current = clipHeightMm;
    if (onLayerChange) {
      onLayerChange(currentLayer, clipHeightMm);
    }
  }, [currentLayer, clipHeightMm, onLayerChange]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    infillTypeRef.current = infillType;
  }, [infillType]);

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  // Reduced motion media query
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent | MediaQueryList) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    onChange(media);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Update clipping plane height whenever currentLayer / clipHeightMm changes
  useEffect(() => {
    if (clippingPlaneRef.current) {
      // In Three.js: Plane(normal, constant).
      // Plane equation: normal . p + constant = 0
      // Normal points down (0, -1, 0) and constant = clipHeightMm keeps points where y <= clipHeightMm
      clippingPlaneRef.current.constant = clipHeightMm;
    }
    // Update active infill lines elevation
    if (infillLinesGroupRef.current) {
      infillLinesGroupRef.current.position.y = clipHeightMm;
    }
  }, [clipHeightMm]);

  // Helper to generate infill geometry based on infill pattern
  const generateInfillPaths = useCallback((type: InfillType, layerIdx: number): THREE.BufferGeometry => {
    const points: THREE.Vector3[] = [];
    const size = 35; // model half-width
    const step = 4;  // infill density spacing

    if (type === 'GRID') {
      // 45° and 135° crosshatch lines
      for (let i = -size; i <= size; i += step) {
        points.push(new THREE.Vector3(i, 0, -size));
        points.push(new THREE.Vector3(i + size, 0, 0));
        points.push(new THREE.Vector3(i, 0, size));
        points.push(new THREE.Vector3(i - size, 0, 0));
      }
    } else if (type === 'RECTILINEAR') {
      // Alternating parallel lines
      const isEven = layerIdx % 2 === 0;
      for (let i = -size; i <= size; i += step) {
        if (isEven) {
          points.push(new THREE.Vector3(-size, 0, i));
          points.push(new THREE.Vector3(size, 0, i));
        } else {
          points.push(new THREE.Vector3(i, 0, -size));
          points.push(new THREE.Vector3(i, 0, size));
        }
      }
    } else if (type === 'GYROID') {
      // Serpentine sine-wave infill paths
      for (let z = -size; z <= size; z += step * 1.5) {
        let prevPoint: THREE.Vector3 | null = null;
        for (let x = -size; x <= size; x += 2) {
          const waveZ = z + Math.sin(x * 0.25 + layerIdx * 0.3) * (step * 0.8);
          const currentPoint = new THREE.Vector3(x, 0, waveZ);
          if (prevPoint) {
            points.push(prevPoint);
            points.push(currentPoint);
          }
          prevPoint = currentPoint;
        }
      }
    } else {
      // CONCENTRIC
      for (let r = 5; r <= size; r += step) {
        const segments = 24;
        for (let s = 0; s < segments; s++) {
          const theta1 = (s / segments) * Math.PI * 2;
          const theta2 = ((s + 1) / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(theta1) * r, 0, Math.sin(theta1) * r));
          points.push(new THREE.Vector3(Math.cos(theta2) * r, 0, Math.sin(theta2) * r));
        }
      }
    }

    // Outer perimeter walls contour (Square / Octagon)
    const wallOffsets = [-size, size];
    points.push(new THREE.Vector3(-size, 0, -size), new THREE.Vector3(size, 0, -size));
    points.push(new THREE.Vector3(size, 0, -size), new THREE.Vector3(size, 0, size));
    points.push(new THREE.Vector3(size, 0, size), new THREE.Vector3(-size, 0, size));
    points.push(new THREE.Vector3(-size, 0, size), new THREE.Vector3(-size, 0, -size));

    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  // Regenerate infill mesh when infillType or currentLayer changes
  useEffect(() => {
    if (!infillLinesGroupRef.current) return;
    const group = infillLinesGroupRef.current;
    while (group.children.length > 0) {
      const child = group.children[0] as THREE.LineSegments;
      if (child.geometry) child.geometry.dispose();
      group.remove(child);
    }

    const infillGeo = generateInfillPaths(infillType, currentLayer);
    const infillMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      linewidth: 2,
    });
    const infillLines = new THREE.LineSegments(infillGeo, infillMat);
    group.add(infillLines);

    // Active perimeter highlight
    const perimeterMat = new THREE.LineBasicMaterial({
      color: 0xff7a3d,
      linewidth: 3,
    });
    const perimeterLines = new THREE.LineSegments(infillGeo.clone(), perimeterMat);
    perimeterLines.scale.set(1.02, 1.02, 1.02);
    group.add(perimeterLines);
  }, [infillType, currentLayer, generateInfillPaths]);

  // Three.js Mount Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;
    const safeAspect = calculateSafeAspect(width, height);

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x140e0a);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, safeAspect, 0.1, 2000);
    cameraRef.current = camera;
    camera.position.set(120, 100, 140);

    // 3. Clipping Plane (Normal (0, -1, 0) clips anything above plane constant)
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), clipHeightMmRef.current);
    clippingPlaneRef.current = clipPlane;

    // 4. Renderer with Local Clipping enabled
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(computePixelRatio(window.devicePixelRatio || 1, 1.5));
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = true;

    // WebGL context guard
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // 5. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.05;
    controls.target.set(0, 20, 0);
    controls.update();

    // 6. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff4ea, 1.6);
    dirLight.position.set(100, 160, 120);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x00e5ff, 0.7);
    fillLight.position.set(-100, 80, -80);
    scene.add(fillLight);

    // 7. Ground Heated Bed Grid
    const grid = new THREE.GridHelper(160, 16, 0xff7a3d, 0x3d2a1e);
    grid.position.set(0, 0, 0);
    scene.add(grid);

    // Subtle bed plane
    const bedGeo = new THREE.BoxGeometry(164, 2, 164);
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 });
    const bedMesh = new THREE.Mesh(bedGeo, bedMat);
    bedMesh.position.set(0, -1, 0);
    bedMesh.receiveShadow = true;
    scene.add(bedMesh);

    // 8. 3D Model: Sliced Solid Mesh (Calibration Block / Tiered Mechanical Gear)
    const geometry = modelGeometry || new THREE.CylinderGeometry(35, 40, 40, 8);
    // Align base to Y=0
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox || new THREE.Box3();
    const modelHeight = bbox.max.y - bbox.min.y;
    const yOffset = -bbox.min.y;

    // Solid Sliced Mesh Material with clipping plane attached
    const solidMat = new THREE.MeshStandardMaterial({
      color: 0x2ee6a6,
      roughness: 0.35,
      metalness: 0.3,
      clippingPlanes: [clipPlane],
      clipShadows: true,
      side: THREE.DoubleSide,
    });
    const solidMesh = new THREE.Mesh(geometry, solidMat);
    solidMesh.position.set(0, yOffset, 0);
    solidMesh.castShadow = true;
    scene.add(solidMesh);
    solidMeshRef.current = solidMesh;

    // Transparent Ghost Shell (Full height reference)
    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0x2ee6a6,
      transparent: true,
      opacity: 0.15,
      wireframe: true,
    });
    const ghostMesh = new THREE.Mesh(geometry.clone(), ghostMat);
    ghostMesh.position.set(0, yOffset, 0);
    scene.add(ghostMesh);
    ghostMeshRef.current = ghostMesh;

    // 9. Active Infill Toolpath Group
    const infillGroup = new THREE.Group();
    infillGroup.position.set(0, clipHeightMmRef.current, 0);
    scene.add(infillGroup);
    infillLinesGroupRef.current = infillGroup;

    // Initial infill build
    const initialInfillGeo = generateInfillPaths(infillTypeRef.current, currentLayerRef.current);
    const initialInfillMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, linewidth: 2 });
    infillGroup.add(new THREE.LineSegments(initialInfillGeo, initialInfillMat));

    // 10. Slicing Plane Visual Indicator Disc/Quad
    const slicePlaneVisGeo = new THREE.PlaneGeometry(120, 120);
    slicePlaneVisGeo.rotateX(-Math.PI / 2);
    const slicePlaneVisMat = new THREE.MeshBasicMaterial({
      color: 0xff7a3d,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    const slicePlaneVis = new THREE.Mesh(slicePlaneVisGeo, slicePlaneVisMat);
    infillGroup.add(slicePlaneVis);

    // 11. Intersection Observer
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersectingRef.current = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    // 12. Resize Observer
    let resizeRaf: number | null = null;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          if (resizeRaf) cancelAnimationFrame(resizeRaf);
          resizeRaf = requestAnimationFrame(() => {
            if (cameraRef.current && rendererRef.current) {
              cameraRef.current.aspect = calculateSafeAspect(newW, newH);
              cameraRef.current.updateProjectionMatrix();
              rendererRef.current.setSize(newW, newH);
            }
          });
        }
      }
    });
    resizeObserver.observe(container);

    // 13. Render & Slicing Stepping Loop
    let lastStepTime = performance.now();

    const animate = (currentTime: number) => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      if (!isIntersectingRef.current) return;

      // Auto-play progressive slicing simulation
      if (isPlayingRef.current) {
        const stepInterval = 120 / (playbackSpeedRef.current || 1);
        if (currentTime - lastStepTime >= stepInterval) {
          setCurrentLayer((prev) => {
            const next = prev >= totalLayers ? 1 : prev + 1;
            return next;
          });
          lastStepTime = currentTime;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate(performance.now());

    // 14. Cleanup
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      controls.dispose();
      disposeThreeResources(scene, renderer);
    };
  }, [modelGeometry, totalLayers, generateInfillPaths]);

  // Adjust visibility based on viewMode
  useEffect(() => {
    if (solidMeshRef.current && ghostMeshRef.current && infillLinesGroupRef.current) {
      if (viewMode === 'SOLID_INFILL') {
        solidMeshRef.current.visible = true;
        ghostMeshRef.current.visible = true;
        infillLinesGroupRef.current.visible = true;
      } else if (viewMode === 'TOOLPATH_ONLY') {
        solidMeshRef.current.visible = false;
        ghostMeshRef.current.visible = false;
        infillLinesGroupRef.current.visible = true;
      } else {
        // GHOST_INFILL
        solidMeshRef.current.visible = false;
        ghostMeshRef.current.visible = true;
        infillLinesGroupRef.current.visible = true;
      }
    }
  }, [viewMode]);

  const handleResetCamera = useCallback(() => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(120, 100, 140);
      controlsRef.current.target.set(0, 20, 0);
      controlsRef.current.update();
    }
  }, []);

  return (
    <div
      className={`relative w-full h-full min-h-[460px] bg-[#140E0A] overflow-hidden select-none border-2 border-[var(--border-main)] rounded-xl shadow-2xl flex flex-col ${className}`}
      id="print-slice-visualizer-container"
    >
      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-[460px] flex-1 cursor-grab active:cursor-grabbing"
      />

      {/* TOP HUD: Real-time Slicing Telemetry */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Layer Info Badge */}
        <div className="flex items-center gap-2 pointer-events-auto bg-[#1C1410]/90 border border-[var(--border-main)] backdrop-blur-md px-3 py-1.5 rounded shadow-lg text-[11px] font-mono text-white">
          <Layers className="w-3.5 h-3.5 text-[#FF7A3D]" />
          <span className="font-pixel text-[10px] text-[#FFB84D] uppercase font-bold">
            LAYER {currentLayer} / {totalLayers}
          </span>
          <span className="text-gray-400">|</span>
          <span className="text-white font-bold">{clipHeightMm.toFixed(2)} mm</span>
          <span className="text-gray-400">|</span>
          <span className="text-[#2EE6A6]">~{(currentLayer * layerHeightMm * 0.85).toFixed(1)}g</span>
        </div>

        {/* Infill Pattern Selector */}
        <div className="flex items-center gap-1 pointer-events-auto bg-[#1C1410]/90 border border-white/20 p-1 rounded backdrop-blur-md shadow-lg">
          {(['GRID', 'RECTILINEAR', 'GYROID', 'CONCENTRIC'] as InfillType[]).map((pattern) => (
            <button
              key={pattern}
              type="button"
              onClick={() => setInfillType(pattern)}
              className={`px-2 py-0.5 text-[9px] font-pixel uppercase rounded transition-colors cursor-pointer ${
                infillType === pattern
                  ? 'bg-[#FF7A3D] text-white font-bold'
                  : 'bg-black/40 text-gray-400 hover:text-white'
              }`}
            >
              {pattern}
            </button>
          ))}
        </div>
      </div>

      {/* BOTTOM CONTROL DOCK & PROGRESS SCRUBBER */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col gap-2 pointer-events-none">
        {/* Interactive Layer Slider Scrubber */}
        <div className="pointer-events-auto bg-[#1C1410]/95 border-2 border-[var(--border-main)] p-2.5 rounded-lg backdrop-blur-md shadow-2xl flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-gray-300 font-mono">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-2.5 py-1 bg-[#FF7A3D] text-white hover:bg-[#FF8F57] text-[10px] font-pixel font-bold uppercase rounded flex items-center gap-1 transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
              </button>

              <div className="flex items-center border border-white/20 rounded overflow-hidden">
                {[1, 2, 5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-2 py-0.5 text-[10px] font-mono cursor-pointer ${
                      playbackSpeed === spd
                        ? 'bg-[#00E5FF] text-black font-bold'
                        : 'bg-black/50 text-gray-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleResetCamera}
                className="p-1 bg-black/40 text-gray-400 hover:text-white border border-white/20 rounded cursor-pointer"
                title="Reset Camera"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-gray-400 font-pixel uppercase hidden sm:inline">VIEW:</span>
              {(['SOLID_INFILL', 'TOOLPATH_ONLY', 'GHOST_INFILL'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-2 py-0.5 text-[9px] font-pixel uppercase rounded transition-colors cursor-pointer ${
                    viewMode === mode
                      ? 'bg-[#2EE6A6] text-black font-bold'
                      : 'bg-black/40 text-gray-400 hover:text-white'
                  }`}
                >
                  {mode.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Slicing Slider Scrubber */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-gray-400 w-12">L1 (0.2)</span>
            <input
              type="range"
              min="1"
              max={totalLayers}
              value={currentLayer}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentLayer(val);
                if (isPlaying) setIsPlaying(false);
              }}
              className="flex-1 accent-[#FF7A3D] cursor-pointer h-2 bg-black/60 rounded"
            />
            <span className="text-[10px] font-mono text-gray-400 w-16 text-right">
              L{totalLayers} ({(totalLayers * layerHeightMm).toFixed(1)}mm)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
export default PrintSliceVisualizer;
