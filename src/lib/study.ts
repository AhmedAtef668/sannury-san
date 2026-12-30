import { z } from 'zod';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGES = 6;
export const MAX_PAGES = 25;
export const documentExtensions = ['pdf', 'docx', 'pptx', 'txt'];
export const imageExtensions = ['jpg', 'jpeg', 'png', 'webp'];
export type InputMode = 'file' | 'images' | 'topic';
export const questionSchema = z.object({
  type: z.enum(['choice', 'boolean', 'short']),
  question: z.string().min(1),
  options: z.array(z.string()),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string()),
  explanation: z.string().min(1),
}).refine(q => q.type === 'short' ? q.acceptedAnswers.length > 0 : q.options.length >= 2 && q.options.includes(q.answer), 'Invalid answer');
export const studySchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  valid: z.boolean(),
  error: z.string(),
  sections: z.array(z.object({ title: z.string(), points: z.array(z.string()) })),
  keyPoints: z.array(z.string()),
  review: z.array(z.object({ question: z.string(), answer: z.string() })),
  questions: z.array(questionSchema),
});
export type Study = z.infer<typeof studySchema>;
export type Question = z.infer<typeof questionSchema>;
export type Result = { score: number; passed: boolean; correct: number; total: number; details: boolean[] };
export function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().normalize('NFKC').replace(/[\u064B-\u065F\u0670ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/[.,،؛!؟?]/g, '').replace(/\s+/g, ' ');
}
export function grade(questions: Question[], answers: Record<number, string>): Result {
  const details = questions.map((q, i) => {
    const answer = answers[i];
    if (!answer?.trim()) return false;
    if (q.type !== 'short') return answer === q.answer;
    return [q.answer, ...q.acceptedAnswers].some(a => normalizeAnswer(a) === normalizeAnswer(answer));
  });
  const correct = details.filter(Boolean).length;
  const score = questions.length ? Math.round(correct / questions.length * 100) : 0;
  return { score, passed: score >= 50, correct, total: questions.length, details };
}
export function canStartQuiz(hasStudy: boolean, needsReview: boolean, reviewed: boolean) {
  return hasStudy && (!needsReview || reviewed);
}
export function validateFiles(files: Pick<File, 'name' | 'size'>[], mode: InputMode): string | null {
  if (!files.length) return 'أرفق ملفاً أو صورة، أو اكتب عنوان الدرس أولاً.';
  if (mode === 'images' && files.length > MAX_IMAGES) return 'يمكنك رفع 6 صور كحد أقصى.';
  if (mode === 'file' && files.length !== 1) return 'اختر ملفاً واحداً للمذاكرة.';
  if (files.some(f => f.size === 0)) return 'الملف فارغ. اختر ملفاً يحتوي على مادة دراسية.';
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_FILE_BYTES) return 'الحجم الإجمالي المسموح هو 10 ميجابايت.';
  const extensions = mode === 'images' ? imageExtensions : documentExtensions;
  if (files.some(f => !extensions.includes(f.name.split('.').pop()?.toLowerCase() ?? ''))) return mode === 'images' ? 'اختر صوراً بصيغة JPG أو PNG أو WEBP.' : 'اختر ملف PDF أو DOCX أو PPTX أو TXT.';
  return null;
}
export const metadata = (title: string, description: string) => ({ meta: [
  { title: `${title} | ذاكرلي` }, { name: 'description', content: description },
  { property: 'og:title', content: `${title} | ذاكرلي` }, { property: 'og:description', content: description },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
] });
