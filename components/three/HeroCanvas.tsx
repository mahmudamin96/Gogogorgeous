"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { prefersReduced } from "@/lib/gsap";
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
/** Loads the 3D scene only when WebGL is available and motion is welcome. Otherwise the hero photo stands alone. */
export default function HeroCanvas() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (prefersReduced()) return;
    try { const gl = document.createElement("canvas").getContext("webgl2"); setOk(Boolean(gl)); gl?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { setOk(false); }
  }, []);
  return ok ? <Guard><HeroScene /></Guard> : null;
}
