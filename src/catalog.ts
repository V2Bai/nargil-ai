export const imageModels = {
  banana: { name: 'Nano Banana 2', detail: 'ساخت از متن، با وضوح تا ۴K.', resolutions: ['1k', '2k', '4k'] },
  flux: { name: 'FLUX.2 Pro', detail: 'ساخت از متن با دو گزینهٔ وضوح.', resolutions: ['1k', '2k'] },
} as const;

export const videoModels = {
  grok: { name: 'Grok Imagine 1.5 Lite Video', detail: 'از متن یا یک تصویر آغازین؛ با تنظیم وضوح و مدت.' },
  veo: { name: 'Veo 3.1 Fast', detail: 'در این دمو از متن، با سه انتخاب مدت.' },
} as const;

export const videoResolutions = ['480p', '720p', '1080p'] as const;
export const videoRatios = ['auto', '16:9', '9:16', '1:1'] as const;
// The local sample always plays for six seconds. These choices describe the draft.
export const videoDurations = ['4', '6', '8'] as const;

export type ImageModel = keyof typeof imageModels;
export type VideoModel = keyof typeof videoModels;
export type ImageResolution = '1k' | '2k' | '4k';
export type VideoResolution = typeof videoResolutions[number];
export type VideoRatio = typeof videoRatios[number];
export type VideoDuration = typeof videoDurations[number];
