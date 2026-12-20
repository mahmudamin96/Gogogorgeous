import type { Metadata } from "next";
import { Suspense } from "react";
import BeautyMirror from "@/components/mirror/BeautyMirror";

export const metadata: Metadata = { title: "Virtual mirror", description: "Try on lipstick, foundation, blush, eyeshadow and highlighter, and find the shades that suit your skin tone." };

export default function MirrorPage() {
  return <Suspense fallback={<div className="min-h-[85vh] bg-petal" />}><BeautyMirror /></Suspense>;
}
