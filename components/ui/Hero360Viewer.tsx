"use client";
import { useEffect, useRef } from "react";

const SPIN_SPEED = 0.08; // rad/s pour auto-rotate

interface Props {
  panoramaUrl: string;
  onReady?: () => void;
}

export default function Hero360Viewer({ panoramaUrl, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef    = useRef<any>(null);
  const isReady      = useRef(false);
  const pendingUrl   = useRef<string | null>(null);

  const TRANSITION = { speed: 1500, rotation: false, effect: "fade" } as const;

  const startSpin = (viewer: any) => {
    try {
      // PSV 5.x: use dynamics for smooth continuous rotation
      viewer.dynamics?.position?.roll?.({ yaw: false }, SPIN_SPEED);
      // Fallback: standard autorotate
      if (!viewer.dynamics?.position?.roll) viewer.startAutorotate?.();
    } catch {
      viewer.startAutorotate?.();
    }
  };

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;
    let cancelled = false;

    (async () => {
      const [{ Viewer }] = await Promise.all([
        import("@photo-sphere-viewer/core"),
        import("@photo-sphere-viewer/core/index.css" as any),
      ]);
      if (cancelled || !containerRef.current) return;

      const viewer = new Viewer({
        container:      containerRef.current,
        panorama:       panoramaUrl,
        navbar:         false,
        loadingTxt:     "",
        defaultZoomLvl: 0,
        minFov:         60,
        maxFov:         110,
        mousewheel:     false,
        touchmoveTwoFingers: true,
      });

      viewer.addEventListener("ready", () => {
        isReady.current = true;
        const pending = pendingUrl.current;
        if (pending) {
          pendingUrl.current = null;
          viewer.setPanorama(pending, { transition: TRANSITION, showLoader: false })
            .then(() => startSpin(viewer))
            .catch(() => startSpin(viewer));
        } else {
          startSpin(viewer);
        }
        onReady?.();
      });

      viewerRef.current = viewer;
    })();

    return () => {
      cancelled = true;
      if (viewerRef.current) {
        try { viewerRef.current.destroy(); } catch {}
        viewerRef.current = null;
        isReady.current   = false;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Panorama change — smooth transition
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !isReady.current) {
      pendingUrl.current = panoramaUrl;
      return;
    }
    try {
      viewer.dynamics?.position?.stop?.();
    } catch {}
    viewer.setPanorama(panoramaUrl, { transition: TRANSITION, showLoader: false })
      .then(() => startSpin(viewer))
      .catch(() => startSpin(viewer));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panoramaUrl]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{ zIndex: 0, pointerEvents: "none" }}
    />
  );
}
