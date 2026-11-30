'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  COREXY_BUILD_VOLUME,
  computeNozzlePosition,
  computePixelRatio,
  calculateSafeAspect,
  assessPerformanceTier,
  disposeThreeResources,
} from './utils';
import {
  Cpu,
  Flame,
  Activity,
  Maximize2,
  Play,
  Pause,
  RotateCcw,
  Shield,
  Layers,
  Zap,
} from 'lucide-react';

export interface CoreXYPrinterCanvasProps {
  className?: string;
  autoPlay?: boolean;
  interactiveParallax?: boolean;
  showHUD?: boolean;
  accentColor?: string;
  nozzleTemp?: number;
  bedTemp?: number;
}

export function CoreXYPrinterCanvas({
  className = '',
  autoPlay = true,
  interactiveParallax = true,
  showHUD = true,
  accentColor = '#FF7A3D',
  nozzleTemp = 215,
  bedTemp = 60,
}: CoreXYPrinterCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [fps, setFps] = useState<number>(60);
  const [performanceTier, setPerformanceTier] = useState<'HIGH_FIDELITY' | 'LOW_POWER'>('HIGH_FIDELITY');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<{ x: number; y: number; z: number }>({
    x: 0,
    y: 0,
    z: 12.8,
  });

  // Three.js object references
  const animFrameIdRef = useRef<number | null>(null);
  const isIntersectingRef = useRef<boolean>(true);
  const isPlayingRef = useRef<boolean>(autoPlay);
  const reducedMotionRef = useRef<boolean>(false);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Gantry mechanical mesh refs for kinematic positioning
  const xRailBarRef = useRef<THREE.Group | null>(null);
  const toolheadCarriageRef = useRef<THREE.Group | null>(null);
  const nozzleLightRef = useRef<THREE.PointLight | null>(null);
  const trailLineRef = useRef<THREE.Line | null>(null);
  const trailPositionsRef = useRef<number[]>([]);

  // Parallax mouse coordinates
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  // Sync ref with state
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Check prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPref = (e: MediaQueryListEvent | MediaQueryList) => {
      setReducedMotion(e.matches);
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        setIsPlaying(false);
        isPlayingRef.current = false;
      }
    };
    updateMotionPref(mediaQuery);
    mediaQuery.addEventListener('change', updateMotionPref);
    return () => mediaQuery.removeEventListener('change', updateMotionPref);
  }, []);

  // Initialize Three.js CoreXY Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;
    const safeAspect = calculateSafeAspect(width, height);

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x140e0a);
    scene.fog = new THREE.FogExp2(0x140e0a, 0.0018);

    // 2. Camera Setup (Isometric Angle)
    const camera = new THREE.PerspectiveCamera(40, safeAspect, 1, 3000);
    cameraRef.current = camera;
    camera.position.set(280, 240, 320);

    // 3. Renderer Setup with DPR clamping
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    const dpr = computePixelRatio(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // WebGL Context Lost Guard
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // 4. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Do not go below ground
    controls.minDistance = 120;
    controls.maxDistance = 650;
    controls.target.set(0, 40, 0);
    controls.update();

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5ea, 1.8);
    keyLight.position.set(200, 300, 150);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.8);
    rimLight.position.set(-200, -100, -100);
    scene.add(rimLight);

    // ════════════════════════════════════════════════════════════════════════
    // 6. BUILD CHASSIS & COREXY MECHANICS
    // ════════════════════════════════════════════════════════════════════════
    const chassisGroup = new THREE.Group();
    scene.add(chassisGroup);

    const extrusionMat = new THREE.MeshStandardMaterial({
      color: 0x221a16,
      roughness: 0.5,
      metalness: 0.8,
    });
    const orangeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xff7a3d,
      roughness: 0.3,
      metalness: 0.6,
      emissive: 0xff7a3d,
      emissiveIntensity: 0.2,
    });
    const steelRailMat = new THREE.MeshStandardMaterial({
      color: 0xdde2ea,
      roughness: 0.2,
      metalness: 0.95,
    });

    const frameWidth = COREXY_BUILD_VOLUME.x;   // 256
    const frameDepth = COREXY_BUILD_VOLUME.y;   // 256
    const frameHeight = COREXY_BUILD_VOLUME.z;  // 256
    const beamThick = 12;

    // 4 Vertical Corner Extrusions
    const vertGeo = new THREE.BoxGeometry(beamThick, frameHeight, beamThick);
    const halfW = frameWidth / 2;
    const halfD = frameDepth / 2;
    const halfH = frameHeight / 2;

    const corners = [
      [-halfW, halfH, -halfD],
      [halfW, halfH, -halfD],
      [-halfW, halfH, halfD],
      [halfW, halfH, halfD],
    ];

    corners.forEach(([cx, cy, cz]) => {
      const col = new THREE.Mesh(vertGeo, extrusionMat);
      col.position.set(cx, cy, cz);
      col.castShadow = true;
      chassisGroup.add(col);
    });

    // 4 Top Beams
    const topXGeo = new THREE.BoxGeometry(frameWidth, beamThick, beamThick);
    const topZGeo = new THREE.BoxGeometry(beamThick, beamThick, frameDepth);

    const topBeamBack = new THREE.Mesh(topXGeo, extrusionMat);
    topBeamBack.position.set(0, frameHeight, -halfD);
    chassisGroup.add(topBeamBack);

    const topBeamFront = new THREE.Mesh(topXGeo, extrusionMat);
    topBeamFront.position.set(0, frameHeight, halfD);
    chassisGroup.add(topBeamFront);

    const topBeamLeft = new THREE.Mesh(topZGeo, extrusionMat);
    topBeamLeft.position.set(-halfW, frameHeight, 0);
    chassisGroup.add(topBeamLeft);

    const topBeamRight = new THREE.Mesh(topZGeo, extrusionMat);
    topBeamRight.position.set(halfW, frameHeight, 0);
    chassisGroup.add(topBeamRight);

    // 4 Bottom Beams
    const botBeamBack = new THREE.Mesh(topXGeo, extrusionMat);
    botBeamBack.position.set(0, beamThick / 2, -halfD);
    chassisGroup.add(botBeamBack);

    const botBeamFront = new THREE.Mesh(topXGeo, extrusionMat);
    botBeamFront.position.set(0, beamThick / 2, halfD);
    chassisGroup.add(botBeamFront);

    const botBeamLeft = new THREE.Mesh(topZGeo, extrusionMat);
    botBeamLeft.position.set(-halfW, beamThick / 2, 0);
    chassisGroup.add(botBeamLeft);

    const botBeamRight = new THREE.Mesh(topZGeo, extrusionMat);
    botBeamRight.position.set(halfW, beamThick / 2, 0);
    chassisGroup.add(botBeamRight);

    // ════════════════════════════════════════════════════════════════════════
    // 7. HEATED BUILD BED (Z=0 PLANE)
    // ════════════════════════════════════════════════════════════════════════
    const bedGroup = new THREE.Group();
    bedGroup.position.set(0, 30, 0);
    chassisGroup.add(bedGroup);

    // Bed support plate
    const bedPlateGeo = new THREE.BoxGeometry(220, 6, 220);
    const bedPlateMat = new THREE.MeshStandardMaterial({
      color: 0x1a120c,
      roughness: 0.6,
      metalness: 0.7,
    });
    const bedPlate = new THREE.Mesh(bedPlateGeo, bedPlateMat);
    bedPlate.receiveShadow = true;
    bedGroup.add(bedPlate);

    // Textured PEI Sheet Surface with grid lines
    const gridHelper = new THREE.GridHelper(200, 20, 0xff7a3d, 0x3d2a1e);
    gridHelper.position.set(0, 3.1, 0);
    bedGroup.add(gridHelper);

    // Bed corner thumb-screws
    const screwGeo = new THREE.CylinderGeometry(5, 5, 8, 16);
    const screwMat = new THREE.MeshStandardMaterial({ color: 0xffb84d, metalness: 0.9, roughness: 0.3 });
    const screwOffsets = [
      [-95, -4, -95],
      [95, -4, -95],
      [-95, -4, 95],
      [95, -4, 95],
    ];
    screwOffsets.forEach(([sx, sy, sz]) => {
      const screw = new THREE.Mesh(screwGeo, screwMat);
      screw.position.set(sx, sy, sz);
      bedGroup.add(screw);
    });

    // Dual Z-Axis Lead Screws (Back posts)
    const leadScrewGeo = new THREE.CylinderGeometry(3, 3, frameHeight - 40, 16);
    const leadScrewMat = new THREE.MeshStandardMaterial({ color: 0xc4cdd5, metalness: 0.9, roughness: 0.2 });
    const zScrewLeft = new THREE.Mesh(leadScrewGeo, leadScrewMat);
    zScrewLeft.position.set(-60, frameHeight / 2, -halfD + 18);
    chassisGroup.add(zScrewLeft);

    const zScrewRight = new THREE.Mesh(leadScrewGeo, leadScrewMat);
    zScrewRight.position.set(60, frameHeight / 2, -halfD + 18);
    chassisGroup.add(zScrewRight);

    // ════════════════════════════════════════════════════════════════════════
    // 8. COREXY Y-RAILS & MOVING X-GANTRY CROSSBAR
    // ════════════════════════════════════════════════════════════════════════
    // Fixed Left and Right Linear Rails along Y (Frame Depth)
    const yRailGeo = new THREE.BoxGeometry(6, 6, frameDepth - 24);
    const leftYRail = new THREE.Mesh(yRailGeo, steelRailMat);
    leftYRail.position.set(-halfW + 16, frameHeight - 16, 0);
    chassisGroup.add(leftYRail);

    const rightYRail = new THREE.Mesh(yRailGeo, steelRailMat);
    rightYRail.position.set(halfW - 16, frameHeight - 16, 0);
    chassisGroup.add(rightYRail);

    // Moving X-Gantry Assembly (Moves along Z-axis in Three.js coordinates, representing Y in 3D printing)
    const xRailBar = new THREE.Group();
    xRailBar.position.set(0, frameHeight - 16, 0);
    chassisGroup.add(xRailBar);
    xRailBarRef.current = xRailBar;

    // Crossbar extrusion spanning X
    const xCrossGeo = new THREE.BoxGeometry(frameWidth - 32, 10, 14);
    const xCrossBar = new THREE.Mesh(xCrossGeo, extrusionMat);
    xCrossBar.castShadow = true;
    xRailBar.add(xCrossBar);

    // Dual carbon/steel guide rods across X
    const xRodGeo = new THREE.CylinderGeometry(2.5, 2.5, frameWidth - 34, 16);
    xRodGeo.rotateZ(Math.PI / 2);
    const xRodTop = new THREE.Mesh(xRodGeo, steelRailMat);
    xRodTop.position.set(0, 3, 4);
    xRailBar.add(xRodTop);

    const xRodBot = new THREE.Mesh(xRodGeo, steelRailMat);
    xRodBot.position.set(0, -3, 4);
    xRailBar.add(xRodBot);

    // Left and Right Y-Carriages sliding on Y rails
    const yCarriageGeo = new THREE.BoxGeometry(16, 18, 28);
    const leftYCarriage = new THREE.Mesh(yCarriageGeo, orangeAccentMat);
    leftYCarriage.position.set(-halfW + 16, 0, 0);
    xRailBar.add(leftYCarriage);

    const rightYCarriage = new THREE.Mesh(yCarriageGeo, orangeAccentMat);
    rightYCarriage.position.set(halfW - 16, 0, 0);
    xRailBar.add(rightYCarriage);

    // ════════════════════════════════════════════════════════════════════════
    // 9. TOOLHEAD / EXTRUDER CARRIAGE (Moves along X axis)
    // ════════════════════════════════════════════════════════════════════════
    const toolhead = new THREE.Group();
    toolhead.position.set(0, 0, 0);
    xRailBar.add(toolhead);
    toolheadCarriageRef.current = toolhead;

    // Carriage Body (StealthBurner / CoreXY Toolhead Style)
    const headBodyGeo = new THREE.BoxGeometry(26, 32, 28);
    const headBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1f1915,
      roughness: 0.4,
      metalness: 0.8,
    });
    const headBody = new THREE.Mesh(headBodyGeo, headBodyMat);
    headBody.position.set(0, -4, 0);
    headBody.castShadow = true;
    toolhead.add(headBody);

    // Front Faceplate with BDFAB Orange Accent Accent Stripe
    const faceplateGeo = new THREE.BoxGeometry(20, 26, 3);
    const faceplate = new THREE.Mesh(faceplateGeo, orangeAccentMat);
    faceplate.position.set(0, -4, 15);
    toolhead.add(faceplate);

    // Extruder Stepper Motor on top
    const motorGeo = new THREE.BoxGeometry(20, 20, 20);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x111115, metalness: 0.7, roughness: 0.3 });
    const motor = new THREE.Mesh(motorGeo, motorMat);
    motor.position.set(0, 18, -2);
    toolhead.add(motor);

    // Cooling Fan Shroud (Circular Grill)
    const fanGrillGeo = new THREE.CylinderGeometry(7, 7, 2, 16);
    fanGrillGeo.rotateX(Math.PI / 2);
    const fanGrillMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 0.4 });
    const fanGrill = new THREE.Mesh(fanGrillGeo, fanGrillMat);
    fanGrill.position.set(0, -4, 17);
    toolhead.add(fanGrill);

    // Hotend Heatsink & Heatblock
    const heatblockGeo = new THREE.BoxGeometry(10, 8, 12);
    const heatblockMat = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.9, roughness: 0.1 });
    const heatblock = new THREE.Mesh(heatblockGeo, heatblockMat);
    heatblock.position.set(0, -22, 0);
    toolhead.add(heatblock);

    // Glowing Hotend Brass Nozzle Tip
    const nozzleGeo = new THREE.ConeGeometry(3, 7, 16);
    nozzleGeo.rotateX(Math.PI); // Point down
    const nozzleMat = new THREE.MeshStandardMaterial({
      color: 0xffb84d,
      emissive: 0xff7a3d,
      emissiveIntensity: 2.8,
      metalness: 0.9,
      roughness: 0.1,
    });
    const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    nozzle.position.set(0, -28, 0);
    toolhead.add(nozzle);

    // Glowing Point Light from Nozzle Tip
    const nozzleLight = new THREE.PointLight(0xff7a3d, 2.5, 90);
    nozzleLight.position.set(0, -29, 0);
    toolhead.add(nozzleLight);
    nozzleLightRef.current = nozzleLight;

    // ════════════════════════════════════════════════════════════════════════
    // 10. PRINTED PART & DYNAMIC EXTRUSION BEAD TRAIL
    // ════════════════════════════════════════════════════════════════════════
    // Partially printed hexagonal mechanical gear
    const printedPartGroup = new THREE.Group();
    printedPartGroup.position.set(0, 33, 0);
    chassisGroup.add(printedPartGroup);

    const baseGearGeo = new THREE.CylinderGeometry(45, 45, 12, 6);
    const printedMat = new THREE.MeshStandardMaterial({
      color: 0x2ee6a6,
      roughness: 0.4,
      metalness: 0.2,
    });
    const baseGear = new THREE.Mesh(baseGearGeo, printedMat);
    baseGear.position.set(0, 6, 0);
    baseGear.castShadow = true;
    baseGear.receiveShadow = true;
    printedPartGroup.add(baseGear);

    // Top active layer (freshly deposited bead trail)
    const maxTrailPoints = 80;
    const trailPositions = new Float32Array(maxTrailPoints * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.LineBasicMaterial({
      color: 0xff7a3d,
      linewidth: 3,
    });
    const trailLine = new THREE.Line(trailGeo, trailMat);
    trailLine.position.set(0, 33 + 12.1, 0);
    chassisGroup.add(trailLine);
    trailLineRef.current = trailLine;

    // ════════════════════════════════════════════════════════════════════════
    // 11. INTERSECTION OBSERVER FOR RAF PAUSING
    // ════════════════════════════════════════════════════════════════════════
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersectingRef.current = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    // ════════════════════════════════════════════════════════════════════════
    // 12. MOUSE PARALLAX TRACKING
    // ════════════════════════════════════════════════════════════════════════
    const handleMouseMove = (e: MouseEvent) => {
      if (!interactiveParallax || !mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseRef.current.targetX = nx * 15;
      mouseRef.current.targetY = ny * 15;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // ════════════════════════════════════════════════════════════════════════
    // 13. RESIZE OBSERVER
    // ════════════════════════════════════════════════════════════════════════
    let resizeRaf: number | null = null;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          if (resizeRaf) cancelAnimationFrame(resizeRaf);
          resizeRaf = requestAnimationFrame(() => {
            if (cameraRef.current && rendererRef.current) {
              const aspect = calculateSafeAspect(newW, newH);
              cameraRef.current.aspect = aspect;
              cameraRef.current.updateProjectionMatrix();
              rendererRef.current.setSize(newW, newH);
            }
          });
        }
      }
    });
    resizeObserver.observe(container);

    // ════════════════════════════════════════════════════════════════════════
    // 14. 60FPS ANIMATION LOOP & KINEMATICS
    // ════════════════════════════════════════════════════════════════════════
    let lastTime = performance.now();
    let frameCounter = 0;
    let fpsTimer = performance.now();
    let trailIndex = 0;

    const animate = (currentTime: number) => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      // Check if paused or out of view
      if (!isIntersectingRef.current || (!isPlayingRef.current && !reducedMotionRef.current)) {
        return;
      }

      // Calculate delta & FPS
      const delta = currentTime - lastTime;
      lastTime = currentTime;
      frameCounter++;

      if (currentTime - fpsTimer >= 1000) {
        const measuredFps = Math.round((frameCounter * 1000) / (currentTime - fpsTimer));
        setFps(measuredFps);
        const tier = assessPerformanceTier(measuredFps);
        setPerformanceTier(tier.tier);
        if (rendererRef.current) {
          rendererRef.current.shadowMap.enabled = tier.shadowsEnabled;
        }
        frameCounter = 0;
        fpsTimer = currentTime;
      }

      // Smooth mouse parallax lerp
      if (interactiveParallax) {
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;
        chassisGroup.rotation.y = (mouseRef.current.x * Math.PI) / 180;
        chassisGroup.rotation.x = (-mouseRef.current.y * Math.PI) / 180;
      }

      if (isPlayingRef.current && !reducedMotionRef.current) {
        // Kinematic toolpath calculation
        const pos = computeNozzlePosition(currentTime, 45);

        // Update gantry positions
        // pos.x drives carriage along X-crossbar
        // pos.y drives X-crossbar along Y-rails (Z-axis in Three.js coordinates)
        if (toolheadCarriageRef.current) {
          toolheadCarriageRef.current.position.x = pos.x;
        }
        if (xRailBarRef.current) {
          xRailBarRef.current.position.z = pos.y;
        }

        // Slight micro-flicker on nozzle glow to simulate melting plastic
        if (nozzleLightRef.current) {
          nozzleLightRef.current.intensity = 2.4 + Math.sin(currentTime * 0.02) * 0.4;
        }

        // Extrusion bead trail update
        if (trailLineRef.current && frameCounter % 2 === 0) {
          const positions = trailLineRef.current.geometry.attributes.position.array as Float32Array;
          positions[trailIndex * 3] = pos.x;
          positions[trailIndex * 3 + 1] = 0;
          positions[trailIndex * 3 + 2] = pos.y;
          trailIndex = (trailIndex + 1) % maxTrailPoints;
          trailLineRef.current.geometry.attributes.position.needsUpdate = true;
        }

        // Telemetry state update (debounced)
        if (frameCounter % 6 === 0) {
          setTelemetry({
            x: pos.x,
            y: pos.y,
            z: 12.8,
          });
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    // Initial render call
    animate(performance.now());

    // ════════════════════════════════════════════════════════════════════════
    // 15. RESOURCE DISPOSAL ON UNMOUNT
    // ════════════════════════════════════════════════════════════════════════
    return () => {
      isDisposed = true;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('mousemove', handleMouseMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      controls.dispose();
      disposeThreeResources(scene, renderer);
    };
  }, [interactiveParallax]);

  // Reset Camera View
  const handleResetCamera = useCallback(() => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(280, 240, 320);
      controlsRef.current.target.set(0, 40, 0);
      controlsRef.current.update();
      mouseRef.current.targetX = 0;
      mouseRef.current.targetY = 0;
    }
  }, []);

  return (
    <div
      className={`relative w-full h-full min-h-[420px] bg-[#140E0A] overflow-hidden select-none border-2 border-[var(--border-main)] rounded-xl shadow-xl ${className}`}
      id="corexy-animation-container"
    >
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-[420px] cursor-grab active:cursor-grabbing"
      />

      {/* WebGL Context Lost Alert */}
      {contextLost && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-6 text-center text-white">
          <Shield className="w-12 h-12 text-[#FF7A3D] mb-3 animate-pulse" />
          <h3 className="font-pixel text-base uppercase text-[#FF7A3D]">GPU Context Suspended</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm">
            Hardware acceleration was temporarily interrupted. WebGL resources have been safely isolated.
          </p>
        </div>
      )}

      {/* TOP HUD BAR: Real-time Telemetry */}
      {showHUD && (
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Machine Status */}
          <div className="flex items-center gap-2 pointer-events-auto bg-[#1C1410]/85 border border-[#FF7A3D]/40 backdrop-blur-md px-3 py-1.5 rounded shadow-lg text-[11px] font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
            <span className="font-pixel text-[10px] uppercase text-[#FFB84D] font-bold">COREXY MOTOR BUS</span>
            <span className="text-gray-400">|</span>
            <span>X: {telemetry.x.toFixed(1)} mm</span>
            <span>Y: {telemetry.y.toFixed(1)} mm</span>
            <span>Z: {telemetry.z.toFixed(1)} mm</span>
          </div>

          {/* Machine Thermal Telemetry */}
          <div className="flex items-center gap-2 pointer-events-auto bg-[#1C1410]/85 border border-white/20 backdrop-blur-md px-3 py-1.5 rounded shadow-lg text-[11px] font-mono text-white">
            <div className="flex items-center gap-1 text-[#FF7A3D]">
              <Flame className="w-3.5 h-3.5" />
              <span>{nozzleTemp}°C</span>
            </div>
            <span className="text-gray-500">|</span>
            <div className="flex items-center gap-1 text-[#00E5FF]">
              <Cpu className="w-3.5 h-3.5" />
              <span>BED: {bedTemp}°C</span>
            </div>
            <span className="text-gray-500">|</span>
            <div className="flex items-center gap-1 text-[#2EE6A6]">
              <Activity className="w-3.5 h-3.5" />
              <span>{fps} FPS</span>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM CONTROLS DOCK */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        {/* Left: Animation Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-[#1C1410]/90 border border-[var(--border-main)] p-1.5 rounded backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2.5 py-1 bg-[#FF7A3D] text-white hover:bg-[#FF8F57] text-[10px] font-pixel font-bold uppercase rounded flex items-center gap-1 transition-colors cursor-pointer"
            title={isPlaying ? 'Pause Gantry Kinematics' : 'Resume Kinematics'}
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? 'PAUSE' : 'RUN'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            className="p-1.5 bg-black/40 text-gray-300 hover:text-white border border-white/20 rounded hover:border-[#FF7A3D] transition-colors cursor-pointer"
            title="Reset Perspective Camera"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Right: Fidelity & Motion Badges */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {reducedMotion && (
            <span className="bg-amber-500/20 text-amber-400 border border-amber-500/50 px-2 py-1 text-[9px] font-pixel uppercase rounded">
              Static Pose (Reduced Motion)
            </span>
          )}

          <div className="bg-[#1C1410]/90 border border-white/20 px-2 py-1 text-[10px] font-mono text-gray-300 rounded flex items-center gap-1.5 backdrop-blur-md">
            <Layers className="w-3 h-3 text-[#00E5FF]" />
            <span>256³ mm Build Volume</span>
          </div>
        </div>
      </div>
    </div>
  );
}
export default CoreXYPrinterCanvas;
