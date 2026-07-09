import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useConfiguratorStore } from '@/store/configuratorStore';

// --- GEOMETRY GENERATORS ---

// Builds the bag body geometry — shape depends on bag type:
// Circular → smooth cylinder, U-Panel → bulgy box (0.09), Baffle Bag → flat box (0.0)
function buildBodyGeometry(p: {
  bagWidth: number; bagHeight: number; bagDepth: number;
  bodyThickness: number; cornerRadius: number; isCircular: boolean;
}) {
  const { bagWidth: width, bagHeight: height, bagDepth: depth, bodyThickness: bulge, cornerRadius: cornerBlend, isCircular } = p;

  if (isCircular) {
    // Pure cylinder body for circular FIBC
    const geo = new THREE.CylinderGeometry(width / 2, width / 2, height, 48, 16, false);
    geo.translate(0, height / 2, 0);
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const angle = Math.atan2(z, x);
      const ripple = Math.sin(y * 30 + angle * 3) * 0.003;
      posAttr.setXYZ(i, x + Math.cos(angle) * ripple, y, z + Math.sin(angle) * ripple);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Box-based geometry for U-Panel and Baffle Bag
  const geo = new THREE.BoxGeometry(width, height, depth, 24, 24, 24);
  geo.translate(0, height / 2, 0);
  const posAttr = geo.attributes.position;
  const wHalf = width / 2;
  const dHalf = depth / 2;

  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);
    const h = y / height;
    const bulgeFactor = Math.sin(h * Math.PI);
    const onFrontBack = Math.abs(Math.abs(z) - dHalf) < 0.005;
    const onLeftRight = Math.abs(Math.abs(x) - wHalf) < 0.005;
    if (onFrontBack) {
      const sign = Math.sign(z);
      z += sign * bulge * bulgeFactor * Math.cos((x / wHalf) * Math.PI / 2);
      if (bulge > 0) z += Math.sin(y * 40 + x * 20) * 0.003;
    } else if (onLeftRight) {
      const sign = Math.sign(x);
      x += sign * bulge * bulgeFactor * Math.cos((z / dHalf) * Math.PI / 2);
      if (bulge > 0) x += Math.sin(y * 40 + z * 20) * 0.003;
    } else {
      const onCap = (y < 0.005 || y > height - 0.005);
      if (!onCap) {
        const angle = Math.atan2(z, x);
        x += Math.cos(angle) * cornerBlend * bulgeFactor;
        z += Math.sin(angle) * cornerBlend * bulgeFactor;
      }
    }
    posAttr.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Builds the cuffed duffle top transitioning from a square profile to circular
function buildDuffelGeometry(p: { bagWidth: number; topOpeningWidth: number }) {
  const height = 0.35;
  const topR = p.topOpeningWidth;
  const botR = (p.bagWidth / 2) * 0.96;

  const radialSegments = 32;
  const heightSegments = 10;
  const geo = new THREE.CylinderGeometry(topR, botR, height, radialSegments, heightSegments, true);
  geo.translate(0, height / 2, 0);

  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    const h = y / height;
    const angle = Math.atan2(z, x);

    const maxRatio = Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
    const squareR = (botR * 1.02) / maxRatio;
    const circleR = topR;
    const r = THREE.MathUtils.lerp(squareR, circleR, h);

    x = Math.cos(angle) * r;
    z = Math.sin(angle) * r;

    // Folds/gather wrinkles
    const foldIntensity = 0.015 * h;
    const folds = Math.sin(angle * 12) * foldIntensity;
    x += Math.cos(angle) * folds;
    z += Math.sin(angle) * folds;

    posAttr.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Spout geometry with wrinkling along Y axis
function buildSpoutGeometry(radius: number, height: number) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 24, 8, true);
  geo.translate(0, -height / 2, 0); // extends downwards from body base

  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    const angle = Math.atan2(z, x);
    const ripple = Math.sin(y * 45 + angle * 4) * (0.018 * radius);
    x += Math.cos(angle) * ripple;
    z += Math.sin(angle) * ripple;

    posAttr.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Camera controller to animate viewport transitions smoothly and manage OrbitControls refs
interface CameraControllerProps {
  controlsRef: React.RefObject<any>;
}
const CameraController: React.FC<CameraControllerProps> = ({ controlsRef }) => {
  const { viewportAngle, zoomLevel, autoRotate, resetCameraTrigger } = useConfiguratorStore();
  const { camera } = useThree();

  const targetPos = useRef(new THREE.Vector3(0, 0, 5));
  const tempPos = new THREE.Vector3();

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [viewportAngle, resetCameraTrigger, controlsRef]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    const baseDistance = 4.8;
    if (viewportAngle === 'front') targetPos.current.set(0, 0.2, baseDistance);
    else if (viewportAngle === 'side') targetPos.current.set(baseDistance, 0.2, 0);
    else if (viewportAngle === 'top') targetPos.current.set(0, baseDistance, 0.001);
    else if (viewportAngle === 'bottom') targetPos.current.set(0, -baseDistance, 0.001);
  }, [resetCameraTrigger]);

  useEffect(() => {
    const baseDistance = 4.8;
    switch (viewportAngle) {
      case 'front':
        targetPos.current.set(0, 0.2, baseDistance);
        break;
      case 'side':
        targetPos.current.set(baseDistance, 0.2, 0);
        break;
      case 'top':
        targetPos.current.set(0, baseDistance, 0.001);
        break;
      case 'bottom':
        targetPos.current.set(0, -baseDistance, 0.001);
        break;
      case 'rotate3d':
        break;
    }
  }, [viewportAngle]);

  useFrame((state) => {
    if (autoRotate && viewportAngle === 'rotate3d') {
      const time = state.clock.getElapsedTime() * 0.25;
      const dist = 5;
      camera.position.x = Math.sin(time) * dist;
      camera.position.z = Math.cos(time) * dist;
      camera.position.y = 0.8;
      camera.lookAt(0, 0, 0);
      return;
    }

    if (viewportAngle === 'rotate3d') return;

    const zoomMultiplier = 1 / zoomLevel;
    tempPos.copy(targetPos.current).multiplyScalar(zoomMultiplier);

    camera.position.lerp(tempPos, 0.08);
    camera.lookAt(0, 0, 0);
  });

  return null;
};

// Reusable annotation marker linking 3D hover states to global store
interface MarkerProps {
  num: number;
  componentId: number;
  position: [number, number, number];
}
const Marker: React.FC<MarkerProps> = ({ num, componentId, position }) => {
  const { hoveredComponent } = useConfiguratorStore();
  const isHovered = hoveredComponent === componentId;

  if (!isHovered) return null;

  return (
    <Html position={position} distanceFactor={3.5} center>
      <div
        className="w-5.5 h-5.5 rounded-full border-2 text-[10px] flex items-center justify-center font-extrabold font-mono shadow-md select-none bg-indigo-650 text-white border-indigo-650 ring-4 ring-indigo-500/20 scale-110 pointer-events-none"
      >
        {num}
      </div>
    </Html>
  );
};

export const FibcBagModel: React.FC = () => {
  const bagRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<any>(null);

  const {
    bagType,
    dimensions,
    quickSelections,
    fabricColor,
    loopColor,
    topHeight,
    spoutDiameter,
    spoutLength,
    loopLength,
    loopWidth,
    handlingLabel,
    documentPouch,
    viewportAngle,
    hoveredComponent,
    swl,
    safetyFactor,
  } = useConfiguratorStore();

  const bagWidth = dimensions.externalWidth / 100;
  const bagHeight = dimensions.externalHeight / 100;
  const bagDepth = dimensions.externalLength / 100;

  // --- TEXTURES (Procedural Canvas Maps) ---

  const weaveTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 256, 256);
      const tile = 8;
      const step = 256 / tile;
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i <= tile; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 0);
        ctx.lineTo(i * step, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * step);
        ctx.lineTo(256, i * step);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(0,0,0,0.035)";
      for (let i = -256; i < 512; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }, []);

  const labelTexture = useMemo(() => {
    const w = 512, h = 384;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fbfaf6";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#14181c";
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = "#14181c";
      ctx.font = "bold 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HANDLING INSTRUCTIONS", w / 2, 60);

      ctx.strokeStyle = "#c7cbd1";
      ctx.beginPath();
      ctx.moveTo(30, 80);
      ctx.lineTo(w - 30, 80);
      ctx.stroke();

      // up-arrows
      ctx.fillStyle = "#2f5fa8";
      for (let i = 0; i < 2; i++) {
        const cx = 110 + i * (w - 220);
        ctx.beginPath();
        ctx.moveTo(cx, 110);
        ctx.lineTo(cx - 26, 160);
        ctx.lineTo(cx + 26, 160);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(cx - 8, 155, 16, 40);
      }

      ctx.fillStyle = "#14181c";
      ctx.font = "600 24px sans-serif";
      ctx.fillText("THIS WAY UP", w / 2, 220);

      ctx.font = "bold 46px monospace";
      ctx.fillStyle = "#ff8a3d";
      ctx.fillText(`SWL ${swl} kg`, w / 2, 290);

      ctx.font = "500 18px monospace";
      ctx.fillStyle = "#616b74";
      ctx.fillText(`SF ${safetyFactor}  ·  KEEP DRY  ·  ISO 21898`, w / 2, 335);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, [swl, safetyFactor]);

  const documentTexture = useMemo(() => {
    const w = 300, h = 400;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fdfdfb";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#d7dadd";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      ctx.fillStyle = "#8b929a";
      ctx.font = "600 15px monospace";
      ctx.fillText("BATCH CERT.", 30, 46);
      ctx.font = "400 11px monospace";
      for (let i = 0; i < 11; i++) {
        ctx.fillStyle = i % 4 === 0 ? "#b7bcc1" : "#dfe2e5";
        ctx.fillRect(30, 70 + i * 20, w - 60 - (i % 3) * 30, 6);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  // --- MATERIAL COLORS ---

  const fabricColors: Record<string, string> = {
    White: '#f8fafc',
    Black: '#2d3139',
    Beige: '#f2e6cf',
  };
  const activeFabricColor = fabricColors[fabricColor] || '#f8fafc';

  const fabricColorsDark: Record<string, string> = {
    White: '#e2e8f0',
    Black: '#1e2127',
    Beige: '#dfd2ba',
  };
  const activeFabricColorDark = fabricColorsDark[fabricColor] || '#e2e8f0';

  const loopColors: Record<string, string> = {
    Blue: '#2f5fa8',
    White: '#f8fafc',
    Black: '#22252a',
    Red: '#ef4444',
  };
  const activeLoopColor = loopColors[loopColor] || '#2f5fa8';

  // --- GEOMETRIES (Rebuilt when configurations change) ---

  const isCircularBag = bagType === 'Circular';
  const isBaffleBag = bagType === 'Baffle Bag';

  const bodyGeo = useMemo(() => {
    return buildBodyGeometry({
      bagWidth,
      bagHeight,
      bagDepth,
      bodyThickness: isBaffleBag ? 0.0 : 0.09,
      cornerRadius: 0.04,
      isCircular: isCircularBag,
    });
  }, [bagWidth, bagHeight, bagDepth, bagType]);

  const activeSeams = useMemo(() => {
    if (isCircularBag) return [];
    if (bagType === 'U-Panel') return [{ x: -1, z: 1 }, { x: 1, z: -1 }];
    // Baffle Bag or default — 4 seams
    return [{ x: -1, z: -1 }, { x: 1, z: -1 }, { x: -1, z: 1 }, { x: 1, z: 1 }];
  }, [bagType]);

  const duffelGeo = useMemo(() => {
    return buildDuffelGeometry({ bagWidth, topOpeningWidth: 0.15 });
  }, [bagWidth]);

  const spoutGeo = useMemo(() => {
    return buildSpoutGeometry(spoutDiameter / 200, spoutLength / 100);
  }, [spoutDiameter, spoutLength]);

  const bottomPanelGeo = useMemo(() => {
    if (isCircularBag) {
      const geo = new THREE.CylinderGeometry(bagWidth / 2 * 0.99, bagWidth / 2 * 0.99, 0.012, 48);
      geo.translate(0, -0.006, 0);
      return geo;
    }
    return new THREE.BoxGeometry(bagWidth * 0.99, 0.01, bagDepth * 0.99);
  }, [bagWidth, bagDepth, bagType]);

  const strapOffset = useMemo(() => {
    // For circular bags: loops attach at exactly the cylinder rim at 45° positions
    const loopTube = loopWidth / 200; // torus tube radius
    if (isCircularBag) {
      // Place loop center on the cylinder surface (bagWidth/2) so the bottom of the arc touches the rim
      const rimR = bagWidth / 2;
      // Offset outward by loopTube so tube sits on surface, not inside
      const attachR = rimR + loopTube;
      const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      return angles.map((a, i) => ({
        name: ['FL','FR','BL','BR'][i],
        x: Math.cos(a) * attachR,
        z: Math.sin(a) * attachR,
        angle: a,
      }));
    }
    // Square bags: corner placement
    const hx = bagWidth * 0.43;
    const hz = bagDepth * 0.43;
    return [
      { name: "FL", x: -hx, z:  hz, angle: Math.atan2(-hx, hz) },
      { name: "FR", x:  hx, z:  hz, angle: Math.atan2( hx, hz) },
      { name: "BL", x: -hx, z: -hz, angle: Math.atan2(-hx, -hz) },
      { name: "BR", x:  hx, z: -hz, angle: Math.atan2( hx, -hz) },
    ];
  }, [bagWidth, bagDepth, bagType, loopLength, loopWidth]);

  const strapGeo = useMemo(() => {
    return new THREE.TorusGeometry(loopLength / 100, loopWidth / 200, 12, 32, Math.PI * 1.95);
  }, [loopLength, loopWidth]);

  const topHeightScale = topHeight / 90;
  const spoutLengthScale = spoutLength / 46;

  // Highlights state helper
  const isHighlighted = (componentId: number) => hoveredComponent === componentId;

  // Coordinates — push beyond bag surface so accessories are clearly visible.
  // U-Panel bodyThickness=0.09 means faces bulge 0.09 units outward at midpoint,
  // so we need offset > 0.09 (use 0.14 for safety margin).
  // Circular cylinder has no bulge, 0.06 clearance is enough.
  const boxOffset = 0.14;
  const surfaceOffsetZ = bagType === 'Circular' ? bagWidth / 2 + 0.06 : bagDepth / 2 + boxOffset;
  const surfaceOffsetX = bagWidth / 2 + boxOffset;
  const pouchX = surfaceOffsetX;
  const labelZ = surfaceOffsetZ;

  return (
    <group ref={bagRef}>
      <CameraController controlsRef={controlsRef} />

      {/* Native Scene OrbitControls */}
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        enabled={viewportAngle === 'rotate3d'}
      />

      {/* Bag parent group centered vertically around origin */}
      <group position={[0, -(bagHeight / 2), 0]}>

        {/* 1. Main Bag Body */}
        <mesh
          geometry={bodyGeo}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={weaveTexture}
            bumpMap={weaveTexture}
            bumpScale={0.0025}
            color={activeFabricColor}
            roughness={0.92}
            metalness={0.0}
            emissive={isHighlighted(4) ? '#ff8a3d' : '#000000'}
            emissiveIntensity={isHighlighted(4) ? 0.35 : 0}
          />
        </mesh>

        {/* 2. Flat Bottom Panel */}
        <mesh
          geometry={bottomPanelGeo}
          position={[0, -0.005, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            map={weaveTexture}
            color={activeFabricColorDark}
            roughness={0.95}
            metalness={0.0}
            emissive={isHighlighted(4) ? '#ff8a3d' : '#000000'}
            emissiveIntensity={isHighlighted(4) ? 0.35 : 0}
          />
        </mesh>

        {/* 3. Vertically Stitching Seams (drawn procedurally based on Bag Type) */}
        {activeSeams.map(({ x, z }, i) => (
          <mesh key={i} position={[x * (bagWidth / 2 - 0.01), bagHeight / 2, z * (bagDepth / 2 - 0.01)]}>
            <cylinderGeometry args={[0.012, 0.012, bagHeight, 8]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
        ))}

        {/* 4. Duffle Top */}
        {quickSelections.topType === 'Duffle Top' && (
          <mesh
            geometry={duffelGeo}
            position={[0, bagHeight, 0]}
            scale={[1, topHeightScale, 1]}
            castShadow
          >
            <meshStandardMaterial
              map={weaveTexture}
              color={activeFabricColorDark}
              roughness={0.95}
              metalness={0.0}
              side={THREE.DoubleSide}
              emissive={isHighlighted(2) ? '#ff8a3d' : '#000000'}
              emissiveIntensity={isHighlighted(2) ? 0.35 : 0}
            />
          </mesh>
        )}

        {/* 5. Duffel Neck Tie Strings (2x loop lines) */}
        {quickSelections.topType === 'Duffle Top' && (
          <group scale={[1, topHeightScale, 1]}>
            {/* Upper string loop */}
            <mesh position={[0, bagHeight + 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.155, 0.012, 8, 32]} />
              <meshStandardMaterial
                color="#e7e2d4"
                roughness={0.85}
                emissive={isHighlighted(3) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(3) ? 0.35 : 0}
              />
            </mesh>
            {/* Lower string loop */}
            <mesh position={[0, bagHeight + 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.18, 0.012, 8, 32]} />
              <meshStandardMaterial
                color="#e7e2d4"
                roughness={0.85}
                emissive={isHighlighted(3) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(3) ? 0.35 : 0}
              />
            </mesh>
          </group>
        )}

        {/* 6. Bottom Spout */}
        {quickSelections.bottomType === 'Discharge Spout' && (
          <mesh
            geometry={spoutGeo}
            position={[0, 0, 0]}
            castShadow
          >
            <meshStandardMaterial
              map={weaveTexture}
              color={activeFabricColorDark}
              roughness={0.9}
              metalness={0.0}
              side={THREE.DoubleSide}
              emissive={isHighlighted(5) ? '#ff8a3d' : '#000000'}
              emissiveIntensity={isHighlighted(5) ? 0.35 : 0}
            />
          </mesh>
        )}

        {/* 7. Spout Closure Ties (2x strings) */}
        {quickSelections.bottomType === 'Discharge Spout' && (
          <group scale={[1, spoutLengthScale, 1]}>
            <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[spoutDiameter / 200 + 0.005, 0.012, 8, 32]} />
              <meshStandardMaterial
                color="#e7e2d4"
                roughness={0.85}
                emissive={isHighlighted(6) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(6) ? 0.35 : 0}
              />
            </mesh>
            <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[spoutDiameter / 200 + 0.005, 0.012, 8, 32]} />
              <meshStandardMaterial
                color="#e7e2d4"
                roughness={0.85}
                emissive={isHighlighted(6) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(6) ? 0.35 : 0}
              />
            </mesh>
          </group>
        )}

        {/* 8. Four Corner Lifting Loops */}
        {strapOffset.map(({ name, x, z, angle }) => (
          <mesh
            key={name}
            geometry={strapGeo}
            position={[x, bagHeight, z]}
            rotation={[0, angle, 0]}
            scale={[1.1, 1.5, 0.15]}
            castShadow
          >
            <meshStandardMaterial
              color={activeLoopColor}
              roughness={0.68}
              metalness={0.04}
              emissive={isHighlighted(1) ? '#ff8a3d' : '#000000'}
              emissiveIntensity={isHighlighted(1) ? 0.35 : 0}
            />
          </mesh>
        ))}

        {/* 9. Document Pouch (Transparent sleeve + certificate sheet) */}
        {documentPouch !== 'None' && (
          <group position={[pouchX, bagHeight * 0.57, 0]} rotation={[0, Math.PI / 2, 0]}>
            {/* Pouch back backing (fabric) */}
            <mesh position={[0, 0, -0.003]}>
              <planeGeometry args={[0.26, 0.34]} />
              <meshStandardMaterial
                color={activeFabricColorDark}
                roughness={0.9}
                emissive={isHighlighted(8) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(8) ? 0.35 : 0}
              />
            </mesh>
            {/* Pouch clear film sheet */}
            <mesh>
              <planeGeometry args={[0.24, 0.32]} />
              <meshPhysicalMaterial
                color="#dfeaf5"
                map={documentTexture}
                roughness={0.25}
                metalness={0.0}
                transparent
                opacity={0.72}
                transmission={0.35}
                side={THREE.DoubleSide}
                emissive={isHighlighted(8) ? '#ff8a3d' : '#000000'}
                emissiveIntensity={isHighlighted(8) ? 0.35 : 0}
              />
            </mesh>
          </group>
        )}

        {/* 10. Handling Instructions Label */}
        {handlingLabel !== 'None' && (
          <mesh
            position={[0, bagHeight * 0.5, labelZ]}
            rotation={[0, 0, 0]}
            castShadow
          >
            <planeGeometry args={[0.38, 0.28]} />
            <meshStandardMaterial
              map={labelTexture}
              roughness={0.55}
              metalness={0.0}
              side={THREE.DoubleSide}
              emissive={isHighlighted(7) ? '#ff8a3d' : '#000000'}
              emissiveIntensity={isHighlighted(7) ? 0.35 : 0}
            />
          </mesh>
        )}

        {/* --- HTML Number Markers --- */}
        <Marker num={1} componentId={1} position={[-bagWidth * 0.43, bagHeight + 0.3, bagDepth * 0.43]} />
        {quickSelections.topType === 'Duffle Top' && (
          <Marker num={2} componentId={2} position={[0, bagHeight + 0.18, 0]} />
        )}
        <Marker num={3} componentId={3} position={[bagWidth * 0.43, bagHeight + 0.3, bagDepth * 0.43]} />
        <Marker num={4} componentId={4} position={[-bagWidth / 2 - 0.05, bagHeight * 0.5, bagDepth / 2 + 0.05]} />
        {documentPouch !== 'None' && (
          <Marker num={8} componentId={8} position={[pouchX + 0.05, bagHeight * 0.57, 0.15]} />
        )}
        {quickSelections.bottomType === 'Discharge Spout' && (
          <>
            <Marker num={5} componentId={5} position={[0, -spoutLength / 200, spoutDiameter / 200 + 0.05]} />
            <Marker num={6} componentId={6} position={[spoutDiameter / 200 + 0.05, -0.15 * spoutLengthScale, spoutDiameter / 200]} />
          </>
        )}
        {handlingLabel !== 'None' && (
          <Marker num={7} componentId={7} position={[0.2, bagHeight * 0.5 - 0.05, labelZ + 0.02]} />
        )}
      </group>
    </group>
  );
};
