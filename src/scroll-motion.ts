import { useEffect, useRef } from 'react';

const reduced = '(prefers-reduced-motion: reduce)';

export function useProofSpread(enabled: boolean, opening: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const origin = useRef<number | null>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    if (opening) {
      origin.current = null;
      node.style.removeProperty('--proof-spread');
    }
    if (!enabled) return;
    let frame = 0;
    origin.current ??= window.scrollY;
    function draw() {
      frame = 0;
      const travel = Math.min(1, Math.max(0, (window.scrollY - (origin.current ?? 0)) / 72));
      node?.style.setProperty('--proof-spread', travel.toFixed(3));
    }
    function onScroll() {
      if (!frame && document.visibilityState === 'visible') frame = requestAnimationFrame(draw);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [enabled, opening]);

  return stage;
}

export function useSampleArrival() {
  const samples = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = samples.current;
    if (!grid || !('IntersectionObserver' in window)) return;
    const preference = matchMedia(reduced);
    const slots = [...grid.querySelectorAll<HTMLElement>('.sample-slot')];
    const arrived = new Set<Element>();
    const observer = new IntersectionObserver(entries => {
      if (preference.matches || document.visibilityState !== 'visible') return;
      for (const entry of entries) {
        if (entry.intersectionRatio < .22) continue;
        arrived.add(entry.target);
        (entry.target as HTMLElement).dataset.arrival = 'settled';
        observer.unobserve(entry.target);
      }
    }, { threshold: .22 });

    function watch() {
      observer.disconnect();
      for (const slot of slots) {
        if (preference.matches) {
          delete slot.dataset.arrival;
        } else if (!arrived.has(slot)) {
          if (!slot.dataset.arrival) {
            // Content already on screen stays in place when motion is enabled.
            const { top, bottom } = slot.getBoundingClientRect();
            if (bottom > 0 && top < innerHeight) {
              arrived.add(slot);
              continue;
            }
            slot.dataset.arrival = 'waiting';
          }
          observer.observe(slot);
        }
      }
    }
    watch();
    preference.addEventListener('change', watch);
    document.addEventListener('visibilitychange', watch);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', watch);
      document.removeEventListener('visibilitychange', watch);
      for (const slot of slots) delete slot.dataset.arrival;
    };
  }, []);

  return samples;
}
