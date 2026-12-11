"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ContainerStatic } from "./ContainerStatic";

const ContainerScene = dynamic(() => import("./ContainerScene"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-[12px] text-muted">Loading 3D…</div>,
});

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function ContainerViewer({ number, type }: { number: string; type: string }) {
  const [mode, setMode] = useState<"checking" | "3d" | "static">("checking");
  const [reason, setReason] = useState<string>("");

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    if (!webglAvailable()) {
      setMode("static");
      setReason("No WebGL on this device");
    } else if (reduce) {
      setMode("static");
      setReason("Reduced motion is on");
    } else if (!wide || cores <= 4) {
      setMode("static");
      setReason(wide ? "Limited graphics capability detected" : "Static on phones to hold 60fps");
    } else {
      setMode("3d");
    }
  }, []);

  return (
    <div className="relative h-[240px] w-full sm:h-[300px] lg:h-[340px]">
      <div className="absolute inset-0 text-ink">
        {mode === "3d" ? (
          <ContainerScene number={number} type={type} />
        ) : mode === "static" ? (
          <ContainerStatic number={number} type={type} />
        ) : (
          <div className="grid h-full place-items-center text-[12px] text-muted">Preparing…</div>
        )}
      </div>

      {mode !== "checking" && (
        <div className="absolute bottom-1 left-0 right-0 flex items-center justify-between gap-2 text-[10.5px] text-muted">
          <span className="num uppercase tracking-[0.14em]">{mode === "3d" ? "Live 3D · drag to turn" : reason}</span>
          <button
            type="button"
            onClick={() => setMode(mode === "3d" ? "static" : "3d")}
            className="focus-ring num rounded-md border border-line px-2 py-1 uppercase tracking-[0.12em] transition-colors hover:border-line-strong"
          >
            {mode === "3d" ? "Use static" : "Spin in 3D"}
          </button>
        </div>
      )}
    </div>
  );
}
