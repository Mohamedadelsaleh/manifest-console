"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const L = 6;
const H = 1.42;
const W = 1.2;

function markingTexture(number: string, type: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#F4571C";
  ctx.fillRect(0, 0, 1024, 320);
  ctx.fillStyle = "#1B120C";
  ctx.font = "700 86px 'IBM Plex Mono', monospace";
  ctx.fillText(number, 52, 132);
  ctx.font = "500 40px 'IBM Plex Mono', monospace";
  ctx.fillText(`${type}  ·  MAX GROSS 32 500 KG`, 52, 200);
  ctx.fillText("MANIFEST LINE", 52, 258);
  ctx.strokeStyle = "rgba(27,18,12,0.35)";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 272);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Ribs({ side }: { side: 1 | -1 }) {
  const count = 34;
  const ref = useRef<THREE.InstancedMesh>(null);
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  const geo = useMemo(() => new THREE.BoxGeometry(0.055, H - 0.16, 0.045), []);

  useMemo(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const x = -L / 2 + 0.12 + (i * (L - 0.24)) / (count - 1);
      matrix.makeTranslation(x, 0, side * (W / 2 + 0.012));
      ref.current.setMatrixAt(i, matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrix, side]);

  return <instancedMesh ref={ref} args={[geo, undefined, count]} />;
}

function Container({ number, type }: { number: string; type: string }) {
  const tex = useMemo(() => (typeof document === "undefined" ? null : markingTexture(number, type)), [number, type]);
  const orange = "#F4571C";

  return (
    <group position={[0, 0, 0]}>
      <mesh>
        <boxGeometry args={[L, H, W]} />
        <meshStandardMaterial color={orange} roughness={0.62} metalness={0.14} />
      </mesh>

      <group>
        <Ribs side={1} />
        <Ribs side={-1} />
      </group>

      <mesh position={[L / 2 + 0.015, 0, W / 4]}>
        <boxGeometry args={[0.03, H - 0.1, W / 2 - 0.02]} />
        <meshStandardMaterial color="#E24E17" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[L / 2 + 0.015, 0, -W / 4]}>
        <boxGeometry args={[0.03, H - 0.1, W / 2 - 0.02]} />
        <meshStandardMaterial color="#E24E17" roughness={0.55} metalness={0.2} />
      </mesh>
      {[0.12, -0.12, 0.4, -0.4].map((z) => (
        <mesh key={z} position={[L / 2 + 0.04, 0, z]}>
          <cylinderGeometry args={[0.012, 0.012, H - 0.16, 8]} />
          <meshStandardMaterial color="#2A2320" roughness={0.4} metalness={0.7} />
        </mesh>
      ))}

      {[
        [L / 2 - 0.09, H / 2 - 0.09, W / 2 - 0.07],
        [L / 2 - 0.09, H / 2 - 0.09, -W / 2 + 0.07],
        [-L / 2 + 0.09, H / 2 - 0.09, W / 2 - 0.07],
        [-L / 2 + 0.09, H / 2 - 0.09, -W / 2 + 0.07],
        [L / 2 - 0.09, -H / 2 + 0.09, W / 2 - 0.07],
        [L / 2 - 0.09, -H / 2 + 0.09, -W / 2 + 0.07],
        [-L / 2 + 0.09, -H / 2 + 0.09, W / 2 - 0.07],
        [-L / 2 + 0.09, -H / 2 + 0.09, -W / 2 + 0.07],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial color="#3A2A22" roughness={0.45} metalness={0.6} />
        </mesh>
      ))}

      {tex && (
        <>
          <mesh position={[0.35, 0.05, W / 2 + 0.04]}>
            <planeGeometry args={[2.6, 0.81]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
          <mesh position={[-2.1, 0.0, W / 2 + 0.04]}>
            <planeGeometry args={[1.1, 0.34]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
        </>
      )}
    </group>
  );
}

export default function ContainerScene({ number, type }: { number: string; type: string }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [5.4, 2.5, 5.6], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <hemisphereLight args={["#ffffff", "#c9ccd2", 1.15]} />
      <directionalLight position={[4, 7, 4]} intensity={1.9} />
      <directionalLight position={[-5, 2, -4]} intensity={0.5} />
      <Container number={number} type={type} />
      <ContactShadows position={[0, -0.78, 0]} opacity={0.32} scale={13} blur={2.6} far={2.2} frames={1} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.9}
        minPolarAngle={0.75}
        maxPolarAngle={1.42}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
