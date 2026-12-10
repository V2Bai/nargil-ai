import { useEffect, useState } from 'react';
import { ImageIcon, PlaySquare } from './icons.tsx';
import { scenes } from './fixtures.ts';

const seenKey = 'nargil-shell-opening-v1';
let seenInDocument = false;
const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file;

export function LandingVisual() {
  const [opening] = useState(() => {
    if (seenInDocument || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try { return window.sessionStorage.getItem(seenKey) !== 'seen'; }
    catch { return true; }
  });
  useEffect(() => {
    if (!opening) return;
    seenInDocument = true;
    try { window.sessionStorage.setItem(seenKey, 'seen'); }
    catch { /* The module flag still prevents replay on return to the landing page. */ }
  }, [opening]);

  return <a className="intro-visual" data-opening={opening ? '' : undefined} href="#samples" aria-label="دیدن نمونه‌های تصویر و ویدیو">
    <img className="hero-art" src={asset(scenes.amber.photo)} alt={scenes.amber.alt} fetchPriority="high" />
    {opening && <img className="hero-lid" src={asset('amber-shell.webp')} alt="" fetchPriority="high" />}
    <span className="paper paper-back"><img src={asset(scenes.slices.proof)} alt="" /><PlaySquare size={18} /></span>
    <span className="paper paper-front"><img src={asset(scenes.whole.proof)} alt="" /><ImageIcon size={18} /></span>
  </a>;
}
