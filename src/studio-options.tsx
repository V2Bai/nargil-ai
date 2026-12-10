import { imageModels, videoModels, videoDurations, videoRatios, videoResolutions, type ImageModel, type VideoModel } from './catalog.ts';
import { sceneIds, type Draft, type VideoDraft } from './domain.ts';
import { scenes } from './fixtures.ts';
import { PanelTop } from './icons.tsx';
import { OptionSelect } from './option-select.tsx';

const fa = (value: number) => value.toLocaleString('fa-IR');
const ltr = 'ltr' as const;
const imageChoices = (Object.keys(imageModels) as ImageModel[])
  .map(value => ({ value, label: imageModels[value].name, direction: ltr }));
const videoChoices = (Object.keys(videoModels) as VideoModel[])
  .map(value => ({ value, label: videoModels[value].name, direction: ltr }));
const modes = [{ value: 'text', label: 'از متن' }, { value: 'frame', label: 'از تصویر آغازین' }] as const;
const frames = [{ value: '' as const, label: 'انتخاب تصویر…' }, ...sceneIds.map(value => ({ value, label: scenes[value].title }))];
const durations = videoDurations.map(value => ({ value, label: fa(Number(value)) + ' ثانیه' }));
const videoSizes = videoResolutions.map(value => ({ value, label: fa(Number(value.slice(0, -1))) + 'p', direction: ltr }));
const ratios = videoRatios.map(value => ({
  value, label: value === 'auto' ? 'خودکار' : value.split(':').map(part => fa(Number(part))).join(':'),
  direction: value === 'auto' ? undefined : ltr,
}));

export function StudioOptions({ draft, disabled, onChange }: {
  draft: Draft; disabled: boolean; onChange: (draft: Draft) => void;
}) {
  function chooseVideoModel(model: VideoModel, current: VideoDraft) {
    if (model === current.model) return;
    const { prompt } = current;
    onChange(model === 'veo'
      ? { kind: 'video', prompt, model, mode: 'text', duration: '6' }
      : { kind: 'video', prompt, model, mode: 'text', duration: '6', resolution: '480p', ratio: 'auto' });
  }

  return <div className="model-popover">
    <p className="catalog-note"><PanelTop size={16} /> مدل‌ها برای تمرین‌اند؛ خروجی‌ها نمونهٔ آماده‌اند.</p>
    {draft.kind === 'image' ? <>
      <OptionSelect label="مدل تصویر" value={draft.model} items={imageChoices} disabled={disabled}
        onChange={model => { if (model !== draft.model) onChange({ ...draft, model, resolution: '1k' }); }} />
      <p className="model-detail">{imageModels[draft.model].detail}</p>
      <OptionSelect label="وضوح تصویر" value={draft.resolution} disabled={disabled}
        items={imageModels[draft.model].resolutions.map(value => ({
          value, label: fa(Number(value[0])) + 'K', direction: ltr,
        }))} onChange={resolution => onChange({ ...draft, resolution })} />
    </> : <>
      <OptionSelect label="مدل ویدیو" value={draft.model} items={videoChoices}
        disabled={disabled} onChange={model => chooseVideoModel(model, draft)} />
      <p className="model-detail">{videoModels[draft.model].detail}</p>
      {draft.model === 'grok' && <>
        <OptionSelect label="شیوهٔ ساخت" value={draft.mode} items={modes} disabled={disabled} onChange={mode => {
          if (mode === draft.mode) return;
          const { kind, prompt, model, duration, resolution } = draft;
          onChange(mode === 'frame'
            ? { kind, prompt, model, duration, resolution, mode, frame: null }
            : { kind, prompt, model, duration, resolution, mode, ratio: 'auto' });
        }} />
        {draft.mode === 'frame'
          ? <OptionSelect label="تصویر آغازین" value={draft.frame ?? ''} items={frames} frame disabled={disabled}
            onChange={value => onChange({ ...draft, frame: value || null })} />
          : <OptionSelect label="نسبت تصویر" value={draft.ratio} items={ratios} disabled={disabled}
            onChange={ratio => onChange({ ...draft, ratio })} />}
        <OptionSelect label="وضوح ویدیو" value={draft.resolution} items={videoSizes} disabled={disabled}
          onChange={resolution => onChange({ ...draft, resolution })} />
      </>}
      <OptionSelect label="مدت در تنظیمات" value={draft.duration} items={durations} disabled={disabled}
        onChange={duration => onChange({ ...draft, duration })} />
      {draft.model === 'grok' && draft.mode === 'text' && <div className="catalog-presets" role="group" aria-label="تنظیم سریع نسبت تصویر">
          <button type="button" className="secondary" disabled={disabled} aria-pressed={draft.ratio === '16:9'}
            onClick={() => onChange({ ...draft, ratio: '16:9' })}>افقی ۱۶:۹</button>
          <button type="button" className="secondary" disabled={disabled} aria-pressed={draft.ratio === '9:16'}
            onClick={() => onChange({ ...draft, ratio: '9:16' })}>عمودی ۹:۱۶</button>
        </div>}
        <p className="model-detail">ویدیوی نمونه همیشه ۶ ثانیه است.</p>
    </>}
  </div>;
}
