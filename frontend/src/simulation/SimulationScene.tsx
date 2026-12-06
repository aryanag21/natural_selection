import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EnvironmentRenderer } from './EnvironmentRenderer';
import { FlyRenderer, VisualQuality } from './FlyRenderer';
import { FlightTrails } from './FlightTrails';
import { SimulationFrame, FlySummary } from '../hooks/useSimulation';
import { ColorMode } from '../components/SimulationControls';

interface HoveredFlyInfo {
  id: string;
  generation: number;
  speed: number;
  x: number;
  y: number;
}

interface SimulationSceneProps {
  frame: SimulationFrame | null;
  selectedFlyId: string | null;
  onSelectFly: (id: string | null) => void;
  colorMode: ColorMode;
  showTrails: boolean;
  showEnvironment: boolean;
  isFollowingFly: boolean;
  isPinned: boolean;
  quality?: VisualQuality;
}

export const SimulationScene: React.FC<SimulationSceneProps> = ({
  frame,
  selectedFlyId,
  onSelectFly,
  colorMode,
  showTrails,
  showEnvironment,
  isFollowingFly,
  isPinned,
  quality = 'high'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const envRendererRef = useRef<EnvironmentRenderer>(new EnvironmentRenderer());
  const flyRendererRef = useRef<FlyRenderer>(new FlyRenderer());
  const trailsRef = useRef<FlightTrails>(new FlightTrails());

  const [hoveredFly, setHoveredFly] = useState<HoveredFlyInfo | null>(null);

  // Camera Orbit State
  const isMouseDownRef = useRef(false);
  const mousePrevRef = useRef({ x: 0, y: 0 });
  const cameraTargetRef = useRef(new THREE.Vector3(0, 20, 0));
  const cameraRadiusRef = useRef(110);
  const cameraThetaRef = useRef(Math.PI / 4);
  const cameraPhiRef = useRef(Math.PI / 3);

  // Selected fly position cache for camera follow
  const selectedFlyPosRef = useRef<THREE.Vector3 | null>(null);

  // Update selected fly position for tracking
  useEffect(() => {
    if (!selectedFlyId || !frame) {
      selectedFlyPosRef.current = null;
      return;
    }
    const fly = (frame.active_flies || []).find((f) => f.id === selectedFlyId);
    if (fly) {
      selectedFlyPosRef.current = new THREE.Vector3(fly.position[0], fly.position[1], fly.position[2]);
    }
  }, [frame, selectedFlyId]);

  // Initialize Three.js WebGL Scene
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || Math.max(400, window.innerHeight - 100);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090D13);
    scene.fog = new THREE.FogExp2(0x090D13, 0.0035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.5, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x35C8C0, 1.2);
    dirLight.position.set(50, 100, 50);
    scene.add(dirLight);

    const secondaryLight = new THREE.DirectionalLight(0x8B7CFF, 0.6);
    secondaryLight.position.set(-50, 60, -50);
    scene.add(secondaryLight);

    // Add subsystem groups
    scene.add(envRendererRef.current.group);
    scene.add(flyRendererRef.current.group);
    scene.add(trailsRef.current.group);

    updateCamera();

    // Mouse drag controls
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0 || e.button === 2) {
        isMouseDownRef.current = true;
        mousePrevRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Handle hover tooltip raycasting when not dragging
      if (!isMouseDownRef.current && cameraRef.current && sceneRef.current) {
        const mouseNorm = new THREE.Vector2(
          (mouseX / rect.width) * 2 - 1,
          -(mouseY / rect.height) * 2 + 1
        );
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouseNorm, cameraRef.current);
        const intersects = raycaster.intersectObjects(flyRendererRef.current.group.children, true);

        if (intersects.length > 0) {
          let obj: THREE.Object3D | null = intersects[0].object;
          while (obj && !obj.userData?.flyId) {
            obj = obj.parent;
          }
          if (obj?.userData?.flyId) {
            const fId = obj.userData.flyId;
            setHoveredFly({
              id: fId,
              generation: obj.userData.generation || 1,
              speed: obj.userData.speed || 0.0,
              x: mouseX + 12,
              y: mouseY + 12
            });
          } else {
            setHoveredFly(null);
          }
        } else {
          setHoveredFly(null);
        }
      }

      if (!isMouseDownRef.current) return;
      const dx = e.clientX - mousePrevRef.current.x;
      const dy = e.clientY - mousePrevRef.current.y;
      mousePrevRef.current = { x: e.clientX, y: e.clientY };

      if (e.buttons === 1) {
        // Orbit
        cameraThetaRef.current -= dx * 0.008;
        cameraPhiRef.current = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, cameraPhiRef.current - dy * 0.008));
        updateCamera();
      } else if (e.buttons === 2) {
        // Pan
        cameraTargetRef.current.y += dy * 0.1;
        updateCamera();
      }
    };

    const onMouseUp = () => {
      isMouseDownRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      cameraRadiusRef.current = Math.max(20, Math.min(240, cameraRadiusRef.current + e.deltaY * 0.08));
      updateCamera();
    };

    // Click to select fly
    const onClick = (e: MouseEvent) => {
      if (!cameraRef.current || !sceneRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObjects(flyRendererRef.current.group.children, true);

      if (intersects.length > 0) {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && !obj.userData?.flyId) {
          obj = obj.parent;
        }
        if (obj?.userData?.flyId) {
          onSelectFly(obj.userData.flyId);
          return;
        }
      }
      // Clicked empty space: deselect only if not pinned
      if (!isPinned) {
        onSelectFly(null);
      }
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel);
    container.addEventListener('click', onClick);
    container.addEventListener('contextmenu', (e) => e.preventDefault());

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || Math.max(400, window.innerHeight - 100);
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animationId: number;
    let lastTime = performance.now();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Camera follow logic if enabled
      if (isFollowingFly && selectedFlyPosRef.current) {
        cameraTargetRef.current.lerp(selectedFlyPosRef.current, 0.1);
        updateCamera();
      }

      envRendererRef.current.update(now / 1000);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('click', onClick);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isFollowingFly, isPinned, onSelectFly]);

  const updateCamera = () => {
    if (!cameraRef.current) return;
    const r = cameraRadiusRef.current;
    const theta = cameraThetaRef.current;
    const phi = cameraPhiRef.current;

    const x = cameraTargetRef.current.x + r * Math.sin(phi) * Math.sin(theta);
    const y = cameraTargetRef.current.y + r * Math.cos(phi);
    const z = cameraTargetRef.current.z + r * Math.sin(phi) * Math.cos(theta);

    cameraRef.current.position.set(x, y, z);
    cameraRef.current.lookAt(cameraTargetRef.current);
  };

  // Reset Camera Position Handler
  useEffect(() => {
    const handleResetCam = () => {
      cameraTargetRef.current.set(0, 20, 0);
      cameraRadiusRef.current = 110;
      cameraThetaRef.current = Math.PI / 4;
      cameraPhiRef.current = Math.PI / 3;
      updateCamera();
    };
    (window as any).__resetSimulationCamera = handleResetCam;
    return () => {
      delete (window as any).__resetSimulationCamera;
    };
  }, []);

  // Update Environment visibility and setup
  useEffect(() => {
    if (frame?.environment) {
      envRendererRef.current.setup(frame.environment);
    }
  }, [frame?.environment]);

  useEffect(() => {
    envRendererRef.current.group.visible = showEnvironment;
  }, [showEnvironment]);

  // Adjust graphics settings when visual quality mode changes
  useEffect(() => {
    if (!rendererRef.current) return;
    if (quality === 'low') {
      rendererRef.current.setPixelRatio(1.0);
      rendererRef.current.shadowMap.enabled = false;
    } else if (quality === 'medium') {
      rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      rendererRef.current.shadowMap.enabled = false;
    } else {
      rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
      rendererRef.current.shadowMap.enabled = true;
    }
  }, [quality]);

  // Update FlyRenderer & Trails on every frame update
  useEffect(() => {
    if (!frame) return;

    flyRendererRef.current.update(
      frame.active_flies || [],
      frame.terminal_explosions || [],
      selectedFlyId,
      colorMode,
      0.033,
      quality
    );

    const positions = (frame.active_flies || []).map((f) => ({
      id: f.id,
      pos: f.position,
      isSelected: f.id === selectedFlyId
    }));
    trailsRef.current.update(positions, showTrails, quality);
  }, [frame, selectedFlyId, colorMode, showTrails, quality]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative cursor-grab active:cursor-grabbing overflow-hidden min-h-[400px] flex-1"
      style={{ minHeight: '400px', width: '100%', height: '100%', position: 'relative' }}
    >
      {/* Floating Hover Tooltip */}
      {hoveredFly && (
        <div
          style={{ left: hoveredFly.x, top: hoveredFly.y }}
          className="absolute z-20 pointer-events-none sci-panel bg-[#101722]/95 border border-[#35C8C0]/50 py-1 px-2.5 rounded shadow-xl text-[11px] font-mono text-[#E8EDF4]"
        >
          <div className="text-[#35C8C0] font-bold">{hoveredFly.id}</div>
          <div className="text-[10px] text-[#8B9AAA]">
            Gen: <span className="text-[#E8B94D]">G{hoveredFly.generation}</span> &bull; Spd:{' '}
            <span className="text-[#55C995]">{hoveredFly.speed.toFixed(2)} u/s</span>
          </div>
        </div>
      )}
    </div>
  );
};
