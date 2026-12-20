import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import type { Face } from "./makeup";

let loading: Promise<FaceLandmarker> | null = null;
let mode: "IMAGE" | "VIDEO" = "IMAGE";

/** Loads face tracking from this site (not a third party) the first time the mirror opens. */
export function loadTracker(): Promise<FaceLandmarker> {
  loading ??= (async () => {
    const { FaceLandmarker: Tracker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks("/mediapipe");
    const make = (delegate: "GPU" | "CPU") => Tracker.createFromOptions(files, { baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task", delegate }, runningMode: "IMAGE", numFaces: 1 });
    mode = "IMAGE";
    return make("GPU").catch(() => make("CPU"));
  })().catch((e) => { loading = null; throw e; });
  return loading;
}
async function use(next: typeof mode) { const t = await loadTracker(); if (mode !== next) { await t.setOptions({ runningMode: next }); mode = next; } return t; }

export async function findFace(image: HTMLCanvasElement): Promise<Face | null> { const t = await use("IMAGE"); return t.detect(image).faceLandmarks[0] ?? null; }
/** Prepares live tracking and returns a function to call once per video frame. */
export async function followFace(): Promise<(video: HTMLVideoElement, time: number) => Face | null> {
  const t = await use("VIDEO");
  return (video, time) => (mode === "VIDEO" ? t.detectForVideo(video, time).faceLandmarks[0] ?? null : null);
}
