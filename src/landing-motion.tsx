import { useEffect, useRef, useState, type AnimationEvent } from 'react';
import { ImageIcon, PlaySquare, Replay, X } from './icons.tsx';
import { Clip } from './clip.tsx';
import { useProofSpread } from './scroll-motion.ts';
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

type Proof = 'image' | 'video';

function ProofPreview({ proof, onClose }: { proof: Proof; onClose: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = panel.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return <dialog className="quote-dialog proof-preview" ref={panel} aria-labelledby="proof-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header>
      <h2 id="proof-title">{proof === 'image' ? 'نمونهٔ تصویر' : 'نمونهٔ ویدیو'}</h2>
      <button type="button" className="icon-button" aria-label="بستن پیش‌نمایش" autoFocus onClick={onClose}><X size={23} /></button>
    </header>
    <figure className="hero-preview-media">
      {proof === 'image'
        ? <img src={asset(scenes.whole.photo)} alt={scenes.whole.alt} />
        : <Clip scene="slices" />}
    </figure>
    <p>نمونهٔ آمادهٔ نارگیل</p>
  </dialog>;
}

export function LandingVisual() {
  const hero = useRef<HTMLAnchorElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const proofTrigger = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState<Proof | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia(motionPreference).matches);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState<'auto' | 'replay' | null>(null);
  const [capUnavailable, setCapUnavailable] = useState(false);
  const stage = useProofSpread(visible && !reducedMotion && !opening && !preview
    && ((ready && hasSeenOpening()) || capUnavailable), opening !== null);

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
    }, () => { if (active) setCapUnavailable(true); });
    return () => { active = false; };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !hero.current) return;
    const artwork = hero.current;
    function updateVisibility() {
      setVisible(document.visibilityState === 'visible' && enoughHeroVisible(artwork));
    }
    const observer = new IntersectionObserver(updateVisibility, { threshold: visibleFraction });
    observer.observe(artwork);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (ready && visible && !reducedMotion && !preview && !hasSeenOpening()) {
      setOpening(current => current ?? 'auto');
    }
  }, [ready, visible, reducedMotion, preview]);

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

  function closePreview() {
    setPreview(null);
    requestAnimationFrame(() => proofTrigger.current?.focus({ preventScroll: true }));
  }

  return <div className="intro-artwork">
    <div className="hero-stage" ref={stage} data-opening={opening || undefined} data-proof={preview || undefined}>
      <a className="intro-visual" ref={hero} href="#samples" aria-label="دیدن نمونه‌های تصویر و ویدیو">
        <span className="hero-photo">
          <img className="hero-art" ref={photo} src={asset(scenes.amber.photo)} alt={scenes.amber.alt} fetchPriority="high" />
        </span>
        {opening && !reducedMotion && <span className="hero-effects" aria-hidden="true">
          <img className="hero-lid" src={lidSource} alt=""
            onAnimationStart={onLidStart} onAnimationEnd={() => setOpening(null)} />
        </span>}
      </a>
      {([
        { kind: 'video', className: 'paper-back', label: 'نمونهٔ ویدیو', info: scenes.slices, Icon: PlaySquare },
        { kind: 'image', className: 'paper-front', label: 'نمونهٔ تصویر', info: scenes.whole, Icon: ImageIcon },
      ] as const).map(({ kind, className, label, info, Icon }) =>
        <button key={kind} type="button" className={'paper ' + className} aria-haspopup="dialog"
          aria-expanded={preview === kind} onClick={event => {
            proofTrigger.current = event.currentTarget;
            setOpening(null);
            setPreview(kind);
          }}>
          <img src={asset(info.proof)} alt="" /><span><Icon size={15} />{label}</span>
        </button>)}
      {ready && !reducedMotion && <button className="hero-replay" type="button" aria-disabled={opening !== null}
        onClick={() => setOpening(current => current ?? 'replay')}><Replay size={17} /> بازپخش باز شدن نارگیل</button>}
    </div>
    {preview && <ProofPreview proof={preview} onClose={closePreview} />}
  </div>;
}
