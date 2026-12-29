"use client";

import Image from "next/image";
import { Box, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { DishModelAssets } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface FoodModelViewerHandle {
  activateAR: () => Promise<void>;
}

interface ModelViewerElement extends HTMLElement {
  canActivateAR: boolean;
  activateAR(): Promise<void>;
  getCameraOrbit(): { theta: number; phi: number; radius: number };
  cameraOrbit: string;
  cameraTarget: string;
  fieldOfView: string;
}

interface FoodModelViewerProps {
  model?: DishModelAssets;
  dishName: string;
  fallbackImageUrl: string;
  showControls?: boolean;
  onArAvailabilityChange?: (available: boolean) => void;
  className?: string;
  ref?: Ref<FoodModelViewerHandle>;
}

type Status = "loading" | "ready" | "error";

export function FoodModelViewer({
  model,
  dishName,
  fallbackImageUrl,
  showControls = true,
  onArAvailabilityChange,
  className,
  ref,
}: FoodModelViewerProps) {
  const viewerRef = useRef<ModelViewerElement>(null);
  const [libReady, setLibReady] = useState(false);
  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState(0);
  const onArChange = useRef(onArAvailabilityChange);
  onArChange.current = onArAvailabilityChange;

  useImperativeHandle(ref, () => ({
    activateAR: async () => {
      await viewerRef.current?.activateAR();
    },
  }));

  useEffect(() => {
    if (!model) return;
    let cancelled = false;
    import("@google/model-viewer")
      .then(() => !cancelled && setLibReady(true))
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [model]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !libReady) return;
    const onLoad = () => {
      setStatus("ready");
      onArChange.current?.(Boolean(model?.arEnabled && el.canActivateAR));
    };
    const onError = () => {
      setStatus("error");
      onArChange.current?.(false);
    };
    const onProgress = (e: Event) => setProgress((e as CustomEvent<{ totalProgress: number }>).detail.totalProgress);
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    el.addEventListener("progress", onProgress);
    return () => {
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
      el.removeEventListener("progress", onProgress);
    };
  }, [libReady, model?.arEnabled]);

  if (!model) {
    return (
      <div className={cn("relative flex flex-col items-center justify-center gap-4 p-8 text-center", className)}>
        <div className="relative size-48 opacity-50 grayscale">
          <Image src={fallbackImageUrl} alt="" fill sizes="192px" className="rounded-full object-cover" />
        </div>
        <Box className="size-6 text-cocoa" aria-hidden />
        <p className="font-serif text-xl text-foreground">3D view coming soon</p>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          The restaurant hasn&apos;t added a 3D model for this dish yet.
        </p>
      </div>
    );
  }

  const zoom = (factor: number) => {
    const el = viewerRef.current;
    if (!el) return;
    const { theta, phi, radius } = el.getCameraOrbit();
    el.cameraOrbit = `${theta}rad ${phi}rad ${radius * factor}m`;
  };

  const reset = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = "auto auto auto";
    el.cameraTarget = "auto auto auto";
    el.fieldOfView = "auto";
  };

  return (
    <div className={cn("relative", className)}>
      <model-viewer
        ref={viewerRef}
        src={model.modelUrl}
        ios-src={model.iosModelUrl}
        poster={model.posterUrl ?? fallbackImageUrl}
        alt={`Interactive 3D model of ${dishName}`}
        camera-controls=""
        touch-action="pan-y"
        interaction-prompt="none"
        shadow-intensity="1"
        shadow-softness="0.8"
        exposure="1.05"
        environment-image="neutral"
        ar={model.arEnabled ? "" : undefined}
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
        scale={model.physicalScale}
        style={{ width: "100%", height: "100%", background: "transparent", ["--poster-color" as string]: "transparent" }}
      >
        <span slot="ar-button" hidden />
        <span slot="progress-bar" hidden />
      </model-viewer>

      {status === "loading" && (
        <div role="status" className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-2">
          <div className="h-1 w-40 overflow-hidden rounded-full bg-blush/60">
            <div className="h-full bg-cocoa transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span className="text-xs font-medium text-muted-foreground">Loading 3D model…</span>
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/85 p-6 text-center">
          <p className="font-serif text-xl text-foreground">The 3D model couldn&apos;t load</p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Check your connection and try again, or enjoy the photos instead.</p>
        </div>
      )}

      {showControls && status === "ready" && (
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          {[
            { label: "Zoom in", icon: ZoomIn, onClick: () => zoom(0.8) },
            { label: "Zoom out", icon: ZoomOut, onClick: () => zoom(1.25) },
            { label: "Reset view", icon: RotateCcw, onClick: reset },
          ].map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              aria-label={label}
              className="inline-flex size-11 items-center justify-center rounded-full bg-soft-white/90 text-cocoa shadow-soft ring-1 ring-border backdrop-blur transition hover:bg-soft-white"
            >
              <Icon className="size-5" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
