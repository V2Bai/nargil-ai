import type { Scene } from './domain.ts';

export const scenes: Record<Scene, { title: string; alt: string; photo: string; proof: string; clip: string }> = {
  amber: {
    title: 'غروب کهربایی',
    alt: 'نیمهٔ نارگیل شکسته روی پارچهٔ کتانی در نور کهربایی غروب',
    photo: 'amber.webp', proof: 'amber-proof.webp', clip: 'amber-motion.mp4',
  },
  whole: {
    title: 'نارگیل دوتایی',
    alt: 'نارگیل کامل و نیمهٔ باز آن در سایهٔ برگ نخل',
    photo: 'whole.webp', proof: 'whole-proof.webp', clip: 'whole-motion.mp4',
  },
  slices: {
    title: 'برش‌های آفتابی',
    alt: 'برش‌های سفید نارگیل روی سطح سفالی در آفتاب عصر',
    photo: 'slices.webp', proof: 'slices-proof.webp', clip: 'slices-motion.mp4',
  },
};

export const initialPrompt = 'یک نارگیل تازه شکسته با بافت طبیعی، روی پارچهٔ کتانی در نور گرم غروب';
