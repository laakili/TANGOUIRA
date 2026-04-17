"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Centralized slot coordinator.
 *
 * Guarantees:
 *  - Only ONE card flips at a time (sequential, never simultaneous)
 *  - The same item never appears in two slots at the same time
 *
 * @param pool      - array of items to rotate through
 * @param slotCount - number of visible card slots
 * @returns         - `indices`: current item index per slot
 *                   `flippingSlot`: which slot is mid-flip right now (-1 = none)
 *                   `flipOut`: true while the card is going out, false while coming in
 */
export function useSlotCoordinator<T>(pool: T[], slotCount: number) {
  const count = Math.min(slotCount, pool.length);

  // Each slot starts with a unique consecutive item
  const [indices, setIndices] = useState<number[]>(() =>
    Array.from({ length: count }, (_, i) => i)
  );
  const [flippingSlot, setFlippingSlot] = useState(-1);
  const [flipOut, setFlipOut]           = useState(true);

  // Keep a ref so the async callbacks always see the latest indices
  const indicesRef = useRef(indices);

  // Reset when pool identity changes (filter / sort)
  const poolLen = pool.length;
  useEffect(() => {
    const init = Array.from({ length: Math.min(slotCount, poolLen) }, (_, i) => i);
    setIndices(init);
    indicesRef.current = init;
    setFlippingSlot(-1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolLen, slotCount]);

  useEffect(() => {
    // Need at least one item not on screen to rotate
    if (poolLen <= count) return;

    const HALF_MS = 360;
    let timer: ReturnType<typeof setTimeout>;

    function flip() {
      const cur = indicesRef.current;
      if (cur.length === 0) { schedule(); return; }

      // Random slot to flip
      const slot = Math.floor(Math.random() * cur.length);

      // Random item not currently shown in any slot
      const used      = new Set(cur);
      const available = Array.from({ length: poolLen }, (_, i) => i).filter(i => !used.has(i));
      if (available.length === 0) { schedule(); return; }
      const next = available[Math.floor(Math.random() * available.length)];

      // Phase 1 — flip OUT
      setFlipOut(true);
      setFlippingSlot(slot);

      setTimeout(() => {
        // Swap content at midpoint
        setIndices(prev => {
          const updated       = [...prev];
          updated[slot]       = next;
          indicesRef.current  = updated;
          return updated;
        });

        // Phase 2 — flip IN
        setFlipOut(false);

        setTimeout(() => {
          setFlippingSlot(-1);
          schedule(); // schedule next flip only after this one fully completes
        }, HALF_MS);
      }, HALF_MS);
    }

    function schedule() {
      // Random pause between flips: 1.4 – 3.2 s
      timer = setTimeout(flip, 1400 + Math.random() * 1800);
    }

    schedule();
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolLen, count]);

  return { indices, flippingSlot, flipOut };
}

/**
 * Returns the inline style for a flipping card slot.
 */
export function slotStyle(
  isFlipping: boolean,
  flipOut: boolean,
): React.CSSProperties {
  return {
    transition: "transform 0.36s cubic-bezier(.4,0,.2,1), opacity 0.36s ease",
    transformStyle: "preserve-3d",
    transform: isFlipping
      ? flipOut
        ? "perspective(700px) rotateY(90deg) scale(0.93)"
        : "perspective(700px) rotateY(-90deg) scale(0.93)"
      : "perspective(700px) rotateY(0deg) scale(1)",
    opacity: isFlipping ? 0 : 1,
  };
}
