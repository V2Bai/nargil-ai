import { useEffect, useRef, useState, type AnimationEvent } from 'react';
import { ImageIcon, PlaySquare, Replay } from './icons.tsx';
import { scenes } from './fixtures.ts';

const seenKey = 'nargil-shell-opening-v1';
const motionPreference = '(prefers-reduced-motion: reduce)';
const visibleFraction = .55;
let seenInDocument = false;
const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file;
const lidSource = asset('amber-shell.webp');

function hasSeenOpening() {
  try { return seenInDocument || sessionStorage.getItem(seenKey) === 'seen'; }
  catch { return seenInDocument; }
}

function enoughHeroVisible(hero: HTMLElement) {
  const { left, top, right, bottom, width, height } = hero.getBoundingClientRect();
  const viewport = document.documentElement;
  const visibleWidth = Math.max(0, Math.min(right, viewport.clientWidth) - Math.max(left, 0));
  const visibleHeight = Math.max(0, Math.min(bottom, viewport.clientHeight) - Math.max(top, 0));
  return visibleWidth * visibleHeight >= width * height * visibleFraction && width > 0 && height > 0;
}

export function LandingVisual() {
  const hero = useRef<HTMLAnchorElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia(motionPreference).matches);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState<'auto' | 'replay' | null>(null);

  useEffect(() => {
    const preference = matchMedia(motionPreference);
    function updatePreference() {
      setReducedMotion(preference.matches);
      if (preference.matches) {
        setReady(false);
        setOpening(null);
      }
    }
    preference.addEventListener('change', updatePreference);
    updatePreference();
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion || !photo.current) return;
    let active = true;
    const cap = new Image();
    cap.fetchPriority = 'low';
    cap.src = lidSource;
    Promise.all([photo.current.decode(), cap.decode()]).then(() => {
      if (active) setReady(true);
    }, () => { /* Keep the open composition and sample link usable if an image fails. */ });
    return () => { active = false; };
  }, [reducedMotion]);

  useEffect(() => {
    if (!ready || reducedMotion || opening || hasSeenOpening() || !hero.current) return;
    const artwork = hero.current;
    function considerOpening() {
      if (document.visibilityState === 'visible' && enoughHeroVisible(artwork) && !hasSeenOpening()) {
        setOpening(current => current ?? 'auto');
      }
    }
    const observer = new IntersectionObserver(considerOpening, { threshold: visibleFraction });
    observer.observe(artwork);
    document.addEventListener('visibilitychange', considerOpening);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', considerOpening);
    };
  }, [ready, reducedMotion, opening]);

  function onLidStart(event: AnimationEvent<HTMLImageElement>) {
    if (event.animationName !== 'shell-lift' || !opening || !hero.current) return;
    if (document.visibilityState !== 'visible' || (opening === 'auto' && !enoughHeroVisible(hero.current))) {
      setOpening(null);
      return;
    }
    seenInDocument = true;
    try { sessionStorage.setItem(seenKey, 'seen'); }
    catch { /* The document flag still prevents automatic replay on route return. */ }
  }

  return <div className="intro-artwork">
    <a className="intro-visual" ref={hero} data-opening={opening || undefined} href="#samples" aria-label="دیدن نمونه‌های تصویر و ویدیو">
      <img className="hero-art" ref={photo} src={asset(scenes.amber.photo)} alt={scenes.amber.alt} fetchPriority="high" />
      {opening && !reducedMotion && <span className="hero-effects" aria-hidden="true">
        <img className="hero-lid" src={lidSource} alt=""
          onAnimationStart={onLidStart} onAnimationEnd={() => setOpening(null)} />
      </span>}
      <span className="paper paper-back"><img src={asset(scenes.slices.proof)} alt="" /><PlaySquare size={18} /></span>
      <span className="paper paper-front"><img src={asset(scenes.whole.proof)} alt="" /><ImageIcon size={18} /></span>
    </a>
    {ready && !reducedMotion && <button className="hero-replay" type="button" aria-disabled={opening !== null}
      onClick={() => setOpening(current => current ?? 'replay')}><Replay size={17} /> بازپخش باز شدن نارگیل</button>}
  </div>;
}
