"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";

export interface SceneInput { px: number; py: number; scroll: number; ready: boolean }

const pearls = [ // x and y as a share of the viewport, z depth, radius
  [-0.12, 0.3, -0.6, 0.16], [0.07, 0.36, 0.3, 0.1], [0.1, -0.3, 0.5, 0.2], [-0.15, -0.2, 0.2, 0.09], [0.04, -0.4, -0.8, 0.12], [0.45, 0.37, -0.5, 0.14], [0.3, 0.42, 0.2, 0.07],
] as const;
const geometry = new THREE.SphereGeometry(1, 40, 40);

/** Iridescent drops that drift at different depths for parallax. */
export default function Pearls({ input }: { input: RefObject<SceneInput> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock, viewport }, dt) => {
    const s = input.current, d = Math.min(dt, 0.05); if (!s) return; const fit = Math.min(1, viewport.width / 5);
    pearls.forEach(([x, y, z, r], i) => {
      const m = refs.current[i]; if (!m) return; const k = 0.25 + (z + 1) * 0.3;
      m.position.x = THREE.MathUtils.damp(m.position.x, viewport.width * x + s.px * k * 0.6, 3, d);
      m.position.y = THREE.MathUtils.damp(m.position.y, viewport.height * y + Math.sin(clock.elapsedTime * 0.7 + i * 1.7) * 0.09 - s.py * k * 0.4 + s.scroll * k * 3.2, 3, d);
      m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, s.ready ? r * fit : 0.001, 2.4, d));
    });
  });
  return <>{pearls.map(([, , z], i) => (
    <mesh key={i} ref={(m) => { refs.current[i] = m; }} geometry={geometry} position={[0, 0, z]} scale={0.001}>
      <meshPhysicalMaterial color="#ffe9f2" roughness={0.12} metalness={0.1} clearcoat={1} iridescence={1} iridescenceIOR={1.45} iridescenceThicknessMinimum={120} iridescenceThicknessMaximum={420} />
    </mesh>))}</>;
}
