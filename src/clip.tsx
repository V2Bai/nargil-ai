import { useRef, useState } from 'react';
import { Pause, Play } from './icons.tsx';
import { scenes } from './fixtures.ts';
import type { Scene } from './domain.ts';

const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file;

export function Clip({ scene, stage = false }: { scene: Scene; stage?: boolean }) {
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

