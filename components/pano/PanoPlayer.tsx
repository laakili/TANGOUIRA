"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Panorama } from "@/lib/panoramas";
import { panoramaUrl } from "@/lib/panoramas";

/**
 * Lecteur panoramique (Photo Sphere Viewer) pour panoramas partiels :
 * - le cadrage est borné à la zone photographiée (jamais de bande noire) ;
 * - ouverture « balayage + zoom », puis rotation lente en aller-retour aux bords ;
 * - expose une API impérative pour la barre de commandes de la page.
 */

export interface PanoView { yaw: number; pitch: number; zoom: number }   // degrés, degrés, 0-100
export interface PanoState extends PanoView { hFov: number; vFov: number; ready: boolean; rotating: boolean }

export interface PanoPlayerHandle {
  zoomIn(): void;
  zoomOut(): void;
  setRotating(on: boolean): void;
  lookAt(yawDeg: number): void;
  getView(): PanoView | null;
  toggleGyroscope(): Promise<boolean>;
}

interface Props {
  scene: Panorama;
  initialView?: Partial<PanoView>;
  autoRotate?: boolean;
  onState?: (s: PanoState) => void;
  onGyroscopeSupport?: (supported: boolean) => void;
}

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function panoData(p: Panorama) {
  const fullWidth = Math.round((p.width * 360) / p.hfov);
  const fullHeight = Math.round(fullWidth / 2);
  return { fullWidth, fullHeight, croppedWidth: p.width, croppedHeight: p.height, croppedX: Math.round((fullWidth - p.width) / 2), croppedY: Math.round((fullHeight - p.height) / 2) };
}

/** Couverture verticale réelle de l'image, en degrés. */
const vCoverage = (p: Panorama) => (p.height * p.hfov) / p.width;

/** Champ vertical maximal pour ne jamais sortir de l'image, selon le format de l'écran. */
function maxFovFor(p: Panorama, aspect: number) {
  let max = vCoverage(p) * 0.97;
  if (p.hfov < 360) {
    const hLimit = p.hfov * 0.97;
    if (hLimit < 179) max = Math.min(max, deg(2 * Math.atan(Math.tan(rad(hLimit) / 2) / aspect)));
  }
  return Math.max(12, Math.min(max, 90));
}

/** Champ vertical minimal : on n'agrandit jamais l'image plus de 1,6× (au-delà, elle devient floue). */
function minFovFor(p: Panorama, screenHeight: number, maxFov: number) {
  const native = (screenHeight * vCoverage(p)) / p.height;
  return Math.min(maxFov - 4, Math.max(10, native / 1.6));
}

const PanoPlayer = forwardRef<PanoPlayerHandle, Props>(function PanoPlayer({ scene, initialView, autoRotate = true, onState, onGyroscopeSupport }, ref) {
  const box = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const viewer = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gyro = useRef<any>(null);
  const sceneRef = useRef(scene);
  const rotating = useRef(false);
  const dir = useRef(1);
  const raf = useRef(0);
  const lastT = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const onStateRef = useRef(onState);
  onStateRef.current = onState;

  const fovs = useCallback(() => {
    const v = viewer.current;
    if (!v) return { vFov: 50, hFov: 80 };
    const size = v.getSize();
    const aspect = size.width / Math.max(1, size.height);
    const min = v.config.minFov, max = v.config.maxFov;
    const vFov = max + ((min - max) * v.getZoomLevel()) / 100;
    return { vFov, hFov: deg(2 * Math.atan(Math.tan(rad(vFov) / 2) * aspect)) };
  }, []);

  /** Bornes de lacet et de tangage pour rester dans l'image. */
  const bounds = useCallback(() => {
    const p = sceneRef.current;
    const { vFov, hFov } = fovs();
    const pitch = Math.max(0, (vCoverage(p) - vFov) / 2);
    const yaw = p.hfov >= 360 ? Infinity : Math.max(0, (p.hfov - hFov) / 2);
    return { yaw, pitch };
  }, [fovs]);

  const emit = useCallback(() => {
    const v = viewer.current;
    if (!v) return;
    const pos = v.getPosition();
    let yaw = deg(pos.yaw);
    if (yaw > 180) yaw -= 360;
    const f = fovs();
    onStateRef.current?.({ yaw, pitch: deg(pos.pitch), zoom: v.getZoomLevel(), ...f, ready: true, rotating: rotating.current });
  }, [fovs]);

  const clamp = useCallback(() => {
    const v = viewer.current;
    if (!v) return;
    const pos = v.getPosition();
    let yaw = deg(pos.yaw);
    if (yaw > 180) yaw -= 360;
    const pitch = deg(pos.pitch);
    const b = bounds();
    const cy = Math.max(-b.yaw, Math.min(b.yaw, yaw));
    const cp = Math.max(-b.pitch, Math.min(b.pitch, pitch));
    if (Math.abs(cy - yaw) > 0.01 || Math.abs(cp - pitch) > 0.01) v.rotate({ yaw: rad(cy), pitch: rad(cp) });
  }, [bounds]);

  const tick = useCallback((t: number) => {
    const v = viewer.current;
    if (!v || !rotating.current) return;
    const dt = lastT.current ? Math.min(64, t - lastT.current) : 16;
    lastT.current = t;
    const pos = v.getPosition();
    let yaw = deg(pos.yaw);
    if (yaw > 180) yaw -= 360;
    const b = bounds();
    let next = yaw + dir.current * 2.4 * (dt / 1000); // ≈ 2,4° par seconde, comme un travelling lent
    if (b.yaw !== Infinity) {
      if (next > b.yaw) { next = b.yaw; dir.current = -1; }
      if (next < -b.yaw) { next = -b.yaw; dir.current = 1; }
    }
    v.rotate({ yaw: rad(next), pitch: pos.pitch });
    raf.current = requestAnimationFrame(tick);
  }, [bounds]);

  const setRotating = useCallback((on: boolean) => {
    rotating.current = on;
    cancelAnimationFrame(raf.current);
    lastT.current = 0;
    if (on) raf.current = requestAnimationFrame(tick);
    emit();
  }, [tick, emit]);

  const applyFovLimits = useCallback(() => {
    const v = viewer.current;
    if (!v) return;
    const size = v.getSize();
    const max = maxFovFor(sceneRef.current, size.width / Math.max(1, size.height));
    v.setOption("maxFov", max);
    v.setOption("minFov", minFovFor(sceneRef.current, size.height, max));
    clamp();
  }, [clamp]);

  /** Ouverture : balayage depuis le bord gauche puis léger zoom avant. */
  const intro = useCallback(async () => {
    const v = viewer.current;
    if (!v) return;
    const iv = initialView;
    if (iv && (iv.yaw !== undefined || iv.zoom !== undefined)) {
      v.rotate({ yaw: rad(iv.yaw ?? 0), pitch: rad(iv.pitch ?? 0) });
      v.zoom(iv.zoom ?? 20);
      clamp();
      emit();
      return;
    }
    v.zoom(0);
    const b = bounds();
    const startYaw = b.yaw === Infinity ? -60 : -b.yaw;
    v.rotate({ yaw: rad(startYaw), pitch: 0 });
    await v.animate({ yaw: 0, pitch: 0, zoom: 8, speed: 3200 });
    clamp();
    if (autoRotate) setRotating(true);
    else emit();
  }, [initialView, bounds, clamp, emit, autoRotate, setRotating]);

  // Création du lecteur
  useEffect(() => {
    let destroyed = false;
    (async () => {
      try {
        const [{ Viewer }, { GyroscopePlugin }] = await Promise.all([
          import("@photo-sphere-viewer/core"),
          import("@photo-sphere-viewer/gyroscope-plugin"),
        ]);
        await import("@photo-sphere-viewer/core/index.css");
        if (destroyed || !box.current) return;
        const rect = box.current.getBoundingClientRect();
        const v = new Viewer({
          container: box.current,
          panorama: panoramaUrl(scene.key),
          panoData: panoData(scene),
          navbar: false,
          maxFov: maxFovFor(scene, rect.width / Math.max(1, rect.height)),
          minFov: minFovFor(scene, rect.height, maxFovFor(scene, rect.width / Math.max(1, rect.height))),
          defaultZoomLvl: 0,
          mousewheelCtrlKey: false,
          touchmoveTwoFingers: false,
          keyboard: "always",
          loadingTxt: "",
          moveInertia: 0.9,
          canvasBackground: "#0b0603",
          plugins: [[GyroscopePlugin, { touchmove: true }]],
        });
        viewer.current = v;
        gyro.current = v.getPlugin(GyroscopePlugin);
        gyro.current?.isSupported().then((ok: boolean) => onGyroscopeSupport?.(ok)).catch(() => onGyroscopeSupport?.(false));

        v.addEventListener("ready", () => { setLoading(false); applyFovLimits(); intro(); }, { once: true });
        v.addEventListener("position-updated", () => { clamp(); emit(); });
        v.addEventListener("zoom-updated", () => { clamp(); emit(); });
        v.addEventListener("size-updated", () => applyFovLimits());
        // Toute interaction met la rotation en pause, reprise après 8 s d'inactivité
        const pause = () => {
          if (!rotating.current) return;
          setRotating(false);
          if (idleTimer.current) clearTimeout(idleTimer.current);
          idleTimer.current = setTimeout(() => setRotating(true), 8000);
        };
        box.current.addEventListener("pointerdown", pause);
        box.current.addEventListener("wheel", pause, { passive: true });
      } catch {
        setFailed(true);
        setLoading(false);
      }
    })();
    return () => {
      destroyed = true;
      cancelAnimationFrame(raf.current);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      try { viewer.current?.destroy(); } catch { /* déjà détruit */ }
      viewer.current = null;
    };
    // Le lecteur est créé une seule fois ; les changements de scène passent par setPanorama.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement de scène
  useEffect(() => {
    if (sceneRef.current.key === scene.key) return;
    sceneRef.current = scene;
    const v = viewer.current;
    if (!v) return;
    const wasRotating = rotating.current;
    setRotating(false);
    setLoading(true);
    v.setPanorama(panoramaUrl(scene.key), { panoData: panoData(scene), transition: 1200, showLoader: false, zoom: 0, position: { yaw: 0, pitch: 0 } })
      .then(() => { setLoading(false); applyFovLimits(); intro().then(() => { if (!wasRotating && !autoRotate) setRotating(false); }); })
      .catch(() => setLoading(false));
  }, [scene, setRotating, applyFovLimits, intro, autoRotate]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => viewer.current?.animate({ zoom: Math.min(100, viewer.current.getZoomLevel() + 20), speed: 350 }),
    zoomOut: () => viewer.current?.animate({ zoom: Math.max(0, viewer.current.getZoomLevel() - 20), speed: 350 }),
    setRotating,
    lookAt: (yawDeg: number) => {
      const b = bounds();
      const y = b.yaw === Infinity ? yawDeg : Math.max(-b.yaw, Math.min(b.yaw, yawDeg));
      setRotating(false);
      viewer.current?.animate({ yaw: rad(y), pitch: 0, speed: 700 });
    },
    getView: () => {
      const v = viewer.current;
      if (!v) return null;
      const pos = v.getPosition();
      let yaw = deg(pos.yaw);
      if (yaw > 180) yaw -= 360;
      return { yaw: Math.round(yaw * 10) / 10, pitch: Math.round(deg(pos.pitch) * 10) / 10, zoom: Math.round(v.getZoomLevel()) };
    },
    toggleGyroscope: async () => {
      const g = gyro.current;
      if (!g) return false;
      if (g.isEnabled()) { g.stop(); return false; }
      setRotating(false);
      await g.start("smooth");
      return true;
    },
  }), [bounds, setRotating]);

  return (
    <div className="absolute inset-0">
      <div ref={box} className="absolute inset-0" aria-label={`Panorama : ${scene.title}`} role="img" />
      {loading && !failed && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ background: "rgba(11,6,3,.55)" }}>
          <div className="w-12 h-12 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(201,162,39,.25)", borderTopColor: "#C9A227" }} />
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center text-sm" style={{ color: "rgba(245,230,200,.75)", background: "#0b0603" }}>
          Le lecteur panoramique n&apos;a pas pu démarrer sur cet appareil.
        </div>
      )}
    </div>
  );
});

export default PanoPlayer;
