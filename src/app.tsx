import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, CircleHelp, Coins, Folder, ImageIcon,
  Leaf, LockKeyhole, PanelTop, Pause, Play, PlaySquare, SquarePen, Waves, X,
} from './icons.tsx';
import { LandingVisual } from './landing-motion.tsx';
import { OptionSelect, type Choice } from './option-select.tsx';
import { initialPrompt, scenes } from './fixtures.ts';
import { acceptEstimate, estimateDraft } from './demo.ts';
import { outputKey, promptLimit, readLedger, sceneIds, type Draft, type Estimate, type Ledger, type Medium, type Output } from './domain.ts';

const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file;
const faNumber = (number: number) => number.toLocaleString('fa-IR');
const balanceStorage = 'nargil-demo-v1';
const studioViews = ['image', 'video', 'audio', 'assets'] as const;
type StudioView = typeof studioViews[number];

function activeRoute() {
  const [page, view] = window.location.hash.slice(1).split('/');
  return page === 'studio' ? { page: 'studio' as const, view: studioViews.find(candidate => candidate === view) ?? 'image' }
    : { page: 'landing' as const, section: page === 'about' || page === 'samples' ? page : 'home' };
}

function Brand({ mobile = false }: { mobile?: boolean }) {
  return <a className={mobile ? 'brand brand-compact' : 'brand'} href="#home" aria-label="نارگیل | Nargil AI، خانه">
    <Leaf size={27} aria-hidden="true" />
    <span><strong>نارگیل</strong><small lang="en" dir="ltr">Nargil AI</small></span>
  </a>;
}

function Clip({ scene, stage = false }: { scene: Output['scene']; stage?: boolean }) {
  const media = scenes[scene];
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const playControl = <button type="button" className="clip-toggle" disabled={unavailable} onClick={() => {
    const video = player.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setUnavailable(true));
    else video.pause();
  }}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'مکث' : 'پخش نمونه'}</button>;
  return <>
    {stage && <figcaption className="video-bar">
      <span>{media.title} <small>ویدیوی نمونهٔ بی‌صدا</small></span>
      {playControl}
    </figcaption>}
    <video ref={player} className={stage ? 'stage-media' : undefined} controls playsInline preload="metadata"
      poster={asset(media.photo)} src={asset(media.clip)} aria-label={media.title + '، ویدیوی نمونهٔ بی‌صدا'}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onError={() => setUnavailable(true)} />
    {!stage && playControl}
    {unavailable && <span className="clip-error" role="status">پخش نمونه ممکن نشد.</span>}
  </>;
}

function Landing() {
  return <div className="landing">
    <header className="landing-header">
      <Brand />
      <nav aria-label="بخش‌های نارگیل">
        <a href="#samples">نمونه‌ها</a>
        <a href="#about">درباره</a>
        <a className="nav-studio" href="#studio/image">استودیو <ArrowLeft size={16} /></a>
      </nav>
    </header>
    <main id="main">
      <section className="intro" aria-labelledby="landing-title">
        <div className="intro-copy">
          <h1 id="landing-title" tabIndex={-1}>یه فکر خام داری؟<br /><em>بشکنش.</em></h1>
          <p>یه صحنه رو توصیف کن و ببین چطور می‌تونه به یک تصویر یا یک ویدیوی کوتاه تبدیل بشه.</p>
          <a className="action landing-cta" href="#studio/image">برو به استودیو <ArrowLeft size={21} /></a>
          <p className="intro-demo">نسخهٔ نمایشی؛ خروجی‌ها از نمونه‌های آماده انتخاب می‌شن.</p>
        </div>
        <LandingVisual />
      </section>
      <section id="samples" className="landing-samples" aria-labelledby="sample-title">
        <div className="section-title"><h2 id="sample-title" tabIndex={-1}>از یک ایده، دو خروجی</h2><span><ArrowDown size={19} /></span></div>
        <div className="sample-grid">
          <article className="sample"><img src={asset(scenes.whole.photo)} alt={scenes.whole.alt} loading="lazy" />
            <a href="#studio/image"><ImageIcon size={19} /><span>نمونهٔ تصویر</span><ArrowLeft size={18} /></a>
          </article>
          <article className="sample"><Clip scene="slices" />
            <a href="#studio/video"><PlaySquare size={19} /><span>نمونهٔ ویدیو</span><ArrowLeft size={18} /></a>
          </article>
        </div>
      </section>
      <section id="about" className="about" aria-labelledby="about-title">
        <img src={asset(scenes.slices.proof)} alt="" loading="lazy" />
        <div><h2 id="about-title" tabIndex={-1}>چرا نارگیل؟</h2>
          <p>ایده‌ها گاهی مثل نارگیل‌اند؛ تا پوسته رو باز نکنی، نمی‌دونی چه چیزی درونشه. نارگیل قراره یه فضای ساده برای امتحان کردن ایده‌های تصویری باشه. توی این نسخه می‌تونی مسیر ساخت رو با نمونه‌های آماده تجربه کنی.</p>
          <a className="subtle-link" href="#studio/image">امتحانش کن <ArrowLeft size={18} /></a>
        </div>
      </section>
    </main>
    <footer className="landing-footer"><Brand mobile /><span>نمونهٔ مستقل استودیوی خلاق</span></footer>
  </div>;
}

const navItems = [
  { view: 'image', label: 'تصویر', Icon: ImageIcon },
  { view: 'video', label: 'ویدیو', Icon: PlaySquare },
  { view: 'audio', label: 'صدا', Icon: Waves },
  { view: 'assets', label: 'دارایی‌ها', Icon: Folder },
] as const;

function StudioNavigation({ view, balance }: { view: StudioView; balance: number }) {
  return <aside className="studio-sidebar">
    <Brand />
    <nav aria-label="بخش‌های استودیو">
      {navItems.map(({ view: value, label, Icon }) =>
        <a key={value} href={'#studio/' + value} aria-current={view === value ? 'page' : undefined}
          className={value === 'assets' ? 'assets-link' : undefined}>
          <Icon size={25} aria-hidden="true" /> <span>{label}</span>
        </a>)}
    </nav>
    <div className="studio-meta">
      <span className="wallet"><Coins size={17} /> اعتبار نمونه <strong>{faNumber(balance)}</strong></span>
      <span className="demo-mark">نسخهٔ نمایشی · آفلاین</span>
    </div>
  </aside>;
}

type Reveal = 'selection' | 'completion';
type PreviewMotion = { key: string; view: StudioView; reveal: Reveal };

function Preview({ output, panelRef, reveal }: { output: Output; panelRef: RefObject<HTMLElement | null>; reveal?: Reveal }) {
  const current = scenes[output.scene];
  return <figure ref={panelRef} tabIndex={-1} className={output.kind === 'video' ? "stage-frame video-stage" : "stage-frame"}
    data-output={outputKey(output)} data-reveal={reveal} aria-label={'پیش‌نمایش خروجی: ' + current.title}>
    {output.kind === 'image'
      ? <img className="stage-media" key={outputKey(output)} src={asset(current.photo)} alt={current.alt} fetchPriority="high" />
      : <Clip key={outputKey(output)} scene={output.scene} stage />}
  </figure>;
}

function ProofRail({ outputs, selected, library, reveal, onPick }: {
  outputs: Output[]; selected: Output; library: boolean; reveal?: Reveal; onPick: (output: Output) => void;
}) {
  const [filter, setFilter] = useState<'all' | Medium>('all');
  const visible = library && filter !== 'all' ? outputs.filter(output => output.kind === filter) : outputs;
  return <section className="proof-rail" aria-labelledby="rail-title">
    <h2 id="rail-title"><Folder size={25} />{library ? 'کتابخانهٔ نمونه' : 'دارایی‌های اخیر'}</h2>
    {library && <div className="library-filter" role="group" aria-label="نوع دارایی">
      {(['all', 'image', 'video'] as const).map(kind => <button key={kind} type="button" aria-pressed={filter === kind}
        onClick={() => setFilter(kind)}>{kind === 'all' ? 'همه' : kind === 'image' ? 'تصویر' : 'ویدیو'}</button>)}
    </div>}
    {visible.length === 0 && <p className="rail-empty">هنوز نمونه‌ای در این بخش نیست.</p>}
    <ul>
      {visible.map(output => {
        const key = outputKey(output);
        const info = scenes[output.scene];
        const current = key === outputKey(selected);
        return <li key={key}><button className="proof" type="button" aria-pressed={current}
          data-reveal={current ? reveal : undefined}
          aria-label={info.title + (output.kind === 'video' ? '، ویدیو' : '، تصویر')} onClick={() => onPick(output)}>
          <img src={asset(info.proof)} alt="" />
          {current && <span className="proof-check" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>}
          {current && reveal === 'completion' && <span className="proof-fresh" aria-hidden="true">تازه</span>}
          {output.kind === 'video' && <span className="play-tag" aria-hidden="true"><PlaySquare size={21} /></span>}
        </button></li>;
      })}
    </ul>
  </section>;
}

function QuoteDialog({ quote, balance, onCancel, onConfirm }: {
  quote: Estimate; balance: number; onCancel: () => void; onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  const canConfirm = balance >= quote.cost;
  return <dialog ref={ref} className="quote-dialog" aria-labelledby="quote-title"
    onCancel={event => { event.preventDefault(); onCancel(); }}>
    <header><h2 id="quote-title">برآورد نمونه</h2><button type="button" className="icon-button" aria-label="بستن برآورد" onClick={onCancel}><X size={23} /></button></header>
    <dl>
      <div><dt>هزینهٔ نمونه</dt><dd>{faNumber(quote.cost)} اعتبار</dd></div>
      <div><dt>اعتبار نمونهٔ در دسترس</dt><dd>{faNumber(balance)} اعتبار</dd></div>
    </dl>
    <p>{canConfirm ? 'با تأیید، یک خروجی آماده به دارایی‌ها اضافه می‌شود. این اعتبار فقط برای نمایش است.' : 'برای این نمونه، اعتبار نمایشی کافی نیست.'}</p>
    <footer>
      <button type="button" className="secondary" autoFocus onClick={onCancel}>بازگشت به متن</button>
      <button type="button" className="action" disabled={!canConfirm} onClick={onConfirm}>تأیید ساخت نمونه</button>
    </footer>
  </dialog>;
}

function revealPreview(panel: HTMLElement | null) {
  if (!panel) return;
  const player = panel.querySelector<HTMLButtonElement>('.clip-toggle:not(:disabled)');
  (player ?? panel).focus({ preventScroll: true });
  const { top, bottom } = panel.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) panel.scrollIntoView({ block: 'start', behavior: 'instant' });
}

const resolutionChoices: readonly Choice<'1k' | '2k'>[] = [
  { value: '1k', label: '۱K', direction: 'ltr' }, { value: '2k', label: '۲K', direction: 'ltr' },
];
const videoModes: readonly Choice<'text' | 'frame'>[] = [
  { value: 'text', label: 'از متن' }, { value: 'frame', label: 'از تصویر آغازین' },
];
const frameChoices: readonly Choice<'' | typeof sceneIds[number]>[] = [
  { value: '', label: 'انتخاب تصویر…' },
  ...sceneIds.map(value => ({ value, label: scenes[value].title })),
];
const errorLabels = { prompt: 'برای ساخت، یک شرح کوتاه بنویس.', frame: 'ابتدا یک تصویر برای فریم اول انتخاب کن.' };

function Studio({ view }: { view: StudioView }) {
  const [ledger, setLedger] = useState(() => {
    try { return readLedger(JSON.parse(window.localStorage.getItem(balanceStorage) ?? 'null')); }
    catch { return readLedger(null); }
  });
  const [imageDraft, setImageDraft] = useState<Extract<Draft, { kind: 'image' }>>({ kind: 'image', prompt: initialPrompt, resolution: '1k' });
  const [videoDraft, setVideoDraft] = useState<Extract<Draft, { kind: 'video' }>>({
    kind: 'video', prompt: 'نور گرم غروب روی نارگیل و حرکت آرام دوربین', mode: 'text', frame: null,
  });
  const [imagePick, setImagePick] = useState<Output>({ kind: 'image', scene: 'amber' });
  const [videoPick, setVideoPick] = useState<Output>({ kind: 'video', scene: 'amber' });
  const [assetPick, setAssetPick] = useState<Output>({ kind: 'image', scene: 'amber' });
  const [quote, setQuote] = useState<Estimate | null>(null);
  const [job, setJob] = useState<{ ledger: Ledger; output: Output } | null>(null);
  const [ready, setReady] = useState<Output | null>(null);
  const [motion, setMotion] = useState<PreviewMotion | null>(null);
  const activeView = useRef(view);
  const [issue, setIssue] = useState<{ kind: Medium; text: string } | null>(null);
  const action = useRef<HTMLButtonElement>(null);
  const prompt = useRef<HTMLTextAreaElement>(null);
  const progress = useRef<HTMLParagraphElement>(null);
  const settings = useRef<HTMLDetailsElement>(null);
  const preview = useRef<HTMLElement>(null);
  const draft = view === 'video' ? videoDraft : imageDraft;
  const error = issue?.kind === view ? issue.text : '';
  const activeQuote = quote?.output.kind === view ? quote : null;
  const selected = view === 'video' ? videoPick : view === 'assets' ? assetPick : imagePick;
  const isComposer = view === 'image' || view === 'video';
  const resultReady = ready?.kind === view && outputKey(ready) === outputKey(selected);
  const visible = view === 'assets' ? ledger.history : ledger.history.filter(output => output.kind === (view === 'video' ? 'video' : 'image'));
  const reveal = motion?.view === view && motion.key === outputKey(selected) ? motion.reveal : undefined;
  const choose = (output: Output) => {
    if (outputKey(output) === outputKey(selected)) return;
    setMotion({ key: outputKey(output), view, reveal: 'selection' });
    if (view === 'assets') setAssetPick(output);
    else if (output.kind === 'video') setVideoPick(output);
    else setImagePick(output);
  };

  useEffect(() => {
    activeView.current = view;
    setMotion(null);
  }, [view]);

  useEffect(() => {
    if (!motion) return;
    const timer = window.setTimeout(() => setMotion(null), motion.reveal === 'completion' ? 2500 : 520);
    return () => window.clearTimeout(timer);
  }, [motion]);

  useEffect(() => {
    if (!job) return;
    progress.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => {
      const focusWasOnProgress = document.activeElement === progress.current;
      setLedger(job.ledger);
      try { window.localStorage.setItem(balanceStorage, JSON.stringify(job.ledger)); } catch { /* In-memory demo still works. */ }
      if (job.output.kind === 'video') setVideoPick(job.output);
      else setImagePick(job.output);
      setAssetPick(job.output);
      setJob(null);
      setReady(job.output);
      if (activeView.current === job.output.kind || activeView.current === 'assets') {
        setMotion({ key: outputKey(job.output), view: activeView.current, reveal: 'completion' });
      }
      if (focusWasOnProgress) requestAnimationFrame(() => {
        const panel = preview.current;
        if (panel?.dataset.output === outputKey(job.output)) revealPreview(panel);
      });
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [job]);

  function cancelQuote() {
    setQuote(null);
    requestAnimationFrame(() => action.current?.focus({ preventScroll: true }));
  }

  function confirmQuote() {
    if (!activeQuote || job) return;
    const updated = acceptEstimate(draft, activeQuote, ledger);
    if (!updated) return;
    setJob({ ledger: updated, output: activeQuote.output });
    setQuote(null);
  }

  return <div className="studio">
    <StudioNavigation view={view} balance={ledger.balance} />
    <main id="main" className={'studio-stage' + (isComposer ? ' composing' : '')}>
      <h1 className="visually-hidden" tabIndex={-1}>استودیوی نارگیل</h1>
      {view === 'audio' ? <section className="audio-state" aria-labelledby="audio-title">
        <LockKeyhole size={33} /><h2 id="audio-title">ساخت صدا غیرفعال است</h2>
        <p>در این نسخه می‌تونی ساخت تصویر و ویدیو را امتحان کنی.</p>
        <a className="action" href="#studio/image">بازگشت به تصویر <ArrowLeft size={18} /></a>
      </section> : <Preview output={selected} panelRef={preview} reveal={reveal} />}
      {isComposer && <form className={view === 'video' ? "prompt-dock video-dock" : "prompt-dock"} onSubmit={event => {
        event.preventDefault();
        if (job || activeQuote) return;
        setReady(null);
        setMotion(null);
        const result = estimateDraft(draft);
        if (result.ok) {
          if (settings.current) settings.current.open = false;
          setIssue(null);
          setQuote(result.estimate);
        }
        else {
          setIssue({ kind: draft.kind, text: errorLabels[result.reason] });
          if (result.reason === 'prompt') prompt.current?.focus();
          else {
            if (settings.current) settings.current.open = true;
            settings.current?.querySelector<HTMLButtonElement>('[data-frame]')?.focus();
          }
        }
      }}>
        <div className="dock-head">
          <details className="model-menu" ref={settings} key={view}>
            <summary><span>مدل</span><ChevronDown size={22} /></summary>
            <div className="model-popover">
              <p><PanelTop size={16} /> {view === 'video' ? 'مدل ویدیو · نمونهٔ شش‌ثانیه‌ای' : 'مدل تصویر · نمونه'}</p>
              {view === 'image'
                ? <OptionSelect label="وضوح تصویر" value={imageDraft.resolution} items={resolutionChoices}
                    disabled={!!job} onChange={resolution => setImageDraft({ ...imageDraft, resolution })} />
                : <>
                  <OptionSelect label="شیوهٔ ساخت" value={videoDraft.mode} items={videoModes}
                    disabled={!!job} onChange={mode => { setIssue(null); setVideoDraft({ ...videoDraft, mode }); }} />
                  {videoDraft.mode === 'frame' && <OptionSelect label="تصویر آغازین" value={videoDraft.frame ?? ''}
                    items={frameChoices} frame disabled={!!job}
                    onChange={value => { setIssue(null); setVideoDraft({ ...videoDraft, frame: value || null }); }} />}
                </>}
            </div>
          </details>
          <label className="prompt-label" htmlFor="prompt"><SquarePen size={23} /> {view === 'video' ? 'شرح ویدیو' : 'شرح تصویر'}</label>
        </div>
        <div className="prompt-row">
          <textarea id="prompt" ref={prompt} dir="auto" rows={2} maxLength={promptLimit} value={draft.prompt}
            placeholder="چه چیزی توی ذهنت هست؟" aria-describedby={error ? 'draft-error' : undefined}
            onChange={event => {
              const value = event.target.value;
              setIssue(null); setReady(null);
              if (view === 'video') setVideoDraft({ ...videoDraft, prompt: value });
              else setImageDraft({ ...imageDraft, prompt: value });
            }} />
          <button ref={action} type="submit" className="action generate" disabled={job !== null} aria-label={view === 'video' ? 'ساخت ویدیو، دیدن برآورد' : 'ساخت تصویر، دیدن برآورد'}>
            {view === 'video' ? 'ساخت ویدیو' : 'ساخت تصویر'}
          </button>
        </div>
        {error && <p id="draft-error" role="alert" className="draft-error"><CircleHelp size={16} />{error}</p>}
        {(job || resultReady) && <div className="job-status">
          <p tabIndex={-1} ref={progress} role="status">{job ? 'در حال آماده‌سازی نمونه…' : 'نمونه آماده است.'}</p>
          {job ? <span className="progress-track" aria-hidden="true"><span /></span>
            : <button className="result-link" type="button" onClick={() => revealPreview(preview.current)}>
              <ArrowUp size={16} /> نمایش نتیجه
            </button>}
        </div>}
      </form>}
    </main>
    <ProofRail outputs={visible} selected={selected} library={view === 'assets'} reveal={reveal} onPick={choose} />
    {activeQuote && isComposer && <QuoteDialog quote={activeQuote} balance={ledger.balance} onCancel={cancelQuote} onConfirm={confirmQuote} />}
  </div>;
}

export function App() {
  const [route, setRoute] = useState(activeRoute);
  const previousPage = useRef(route.page);
  useEffect(() => {
    const update = () => setRoute(activeRoute());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (route.page === 'studio' || route.section === 'home') window.scrollTo({ top: 0, behavior: 'instant' });
      else document.getElementById(route.section)?.scrollIntoView({ block: 'start' });
      if (route.page !== previousPage.current && (route.page === 'studio' || route.section === 'home')) {
        document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
      }
      previousPage.current = route.page;
      if (route.page === 'landing' && route.section !== 'home') {
        document.querySelector<HTMLElement>('#' + route.section + ' h2')?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  return <>
    <a href="#main" className="skip-link" onClick={event => {
      const main = document.getElementById('main');
      if (!main) return;
      event.preventDefault();
      main.tabIndex = -1; main.focus();
    }}>رفتن به محتوا</a>
    {route.page === 'studio' ? <Studio view={route.view} /> : <Landing />}
  </>;
}
