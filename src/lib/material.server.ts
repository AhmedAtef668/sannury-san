import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { MAX_PAGES } from './study';
import type { ResponsesInputItem } from '@lovable.dev/ai-gateway';

function decodeXml(xml: string) {
  return xml.replace(/<\/(?:w:p|a:p)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).trim();
}
// Check declared ZIP sizes before expanding any Office document.
function checkZip(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let size = 0, count = 0;
  for (let i = 0; i + 46 <= bytes.length; i++) {
    if (view.getUint32(i, true) !== 0x02014b50) continue;
    size += view.getUint32(i + 24, true); count++;
    if (size > 20 * 1024 * 1024 || count > 3000) throw new Error('الملف كبير بعد فك ضغطه. استخدم ملفاً أصغر.');
    i += 45 + view.getUint16(i + 28, true) + view.getUint16(i + 30, true) + view.getUint16(i + 32, true);
  }
  if (!count) throw new Error('لم نتمكن من قراءة الملف. تحقق من سلامته.');
}
export async function materialContent(files: File[]): Promise<ResponsesInputItem[]> {
  const content: NonNullable<Extract<ResponsesInputItem, { role: 'user' | 'system' | 'developer'; content: unknown[] }>['content']> = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') {
      if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') throw new Error('لم نتمكن من قراءة ملف PDF. تحقق من سلامته.');
      let pdf: PDFDocument;
      try { pdf = await PDFDocument.load(bytes); } catch { throw new Error('ملف PDF تالف أو محمي بكلمة مرور. جرّب نسخة أخرى.'); }
      if (pdf.getPageCount() > MAX_PAGES) throw new Error('اختر ملف PDF لا يتجاوز 25 صفحة.');
      content.push({ type: 'input_file', filename: file.name, file_data: `data:application/pdf;base64,${Buffer.from(bytes).toString('base64')}` });
    } else if (ext === 'docx' || ext === 'pptx') {
      checkZip(bytes);
      const zip = await JSZip.loadAsync(bytes);
      const names = ext === 'docx' ? ['word/document.xml'] : Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b) => a.localeCompare(b, undefined, { numeric: true }));
      if (!names.length || names.length > 25) throw new Error('اختر عرضاً يحتوي على 25 شريحة أو أقل.');
      let text = '';
      for (const name of names) {
        const entry = zip.file(name);
        if (!entry) throw new Error('لم نتمكن من قراءة الملف. تحقق من سلامته.');
        const xml = await entry.async('string');
        text += decodeXml(xml) + '\n';
      }
      if (text.trim().length < 80) throw new Error('المحتوى غير كافٍ. إذا كانت الصفحات صوراً، ارفعها بصيغة صور أو PDF.');
      if (text.length > 60000) throw new Error('المادة طويلة جداً. قسّمها إلى أجزاء أصغر.');
      content.push({ type: 'input_text', text });
    } else if (ext === 'txt') {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (text.trim().length < 80 || text.includes('\0')) throw new Error('المحتوى غير كافٍ أو غير قابل للقراءة. استخدم ملف نص UTF-8 أوضح.');
      if (text.length > 60000) throw new Error('المادة طويلة جداً. قسّمها إلى أجزاء أصغر.');
      content.push({ type: 'input_text', text });
    } else {
      const valid = ext === 'png' ? bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 : ext === 'webp' ? new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP' : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      if (!valid) throw new Error('الصورة تالفة أو لا تطابق صيغتها. اختر صورة أخرى.');
      content.push({ type: 'input_image', detail: 'high', image_url: `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${Buffer.from(bytes).toString('base64')}` });
    }
  }
  return [{ role: 'user', content }];
}
