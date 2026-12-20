"use client";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useStore } from "@/lib/store";
import Pearls, { type SceneInput } from "./Pearls";

function Rig({ input }: { input: RefObject<SceneInput> }) {
  useFrame(({ camera }, dt) => {
    const s = input.current; if (!s) return;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, s.ready ? 6.2 - s.scroll * 0.7 : 10, 2.2, Math.min(dt, 0.05));
  });
  return null;
}

export default function HeroScene() {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<SceneInput>({ px: 0, py: 0, scroll: 0, ready: false });
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  const { ready } = useStore();
  useEffect(() => { input.current.ready = ready; }, [ready]);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const move = (e: PointerEvent) => { input.current.px = (e.clientX / innerWidth) * 2 - 1; input.current.py = (e.clientY / innerHeight) * 2 - 1; };
    const scroll = () => { const r = el.getBoundingClientRect(); input.current.scroll = THREE.MathUtils.clamp((120 - r.top) / r.height, 0, 1); };
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    io.observe(el); scroll();
    addEventListener("pointermove", move, { passive: true }); addEventListener("scroll", scroll, { passive: true });
    return () => { io.disconnect(); removeEventListener("pointermove", move); removeEventListener("scroll", scroll); };
  }, []);
  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0">
      <Canvas dpr={dpr} frameloop={visible ? "always" : "never"} camera={{ fov: 35, position: [0, 0, 10] }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false }}>
        <PerformanceMonitor onIncline={() => setDpr(Math.min(window.devicePixelRatio, 1.75))} onDecline={() => setDpr(1)} flipflops={3} onFallback={() => setDpr(0.8)}>
          <ambientLight intensity={0.25} />
          <directionalLight position={[-4, 5, 5]} intensity={1.5} color="#fff4ee" />
          <Pearls input={input} /><Rig input={input} />
          <Environment resolution={128} frames={1} environmentIntensity={0.62}>
            <color attach="background" args={["#c98aa3"]} />
            <Lightformer intensity={4} position={[-4, 3, 3]} scale={[3, 6, 1]} color="#ffffff" />
            <Lightformer intensity={2.2} position={[4, 0, 2]} scale={[1.2, 6, 1]} color="#ffd9e8" />
            <Lightformer intensity={1.4} position={[0, 5, -3]} scale={[8, 2, 1]} color="#ffe9dc" />
            <Lightformer intensity={0.6} position={[0, -4, 2]} scale={[8, 3, 1]} color="#7a1d46" />
          </Environment>
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
