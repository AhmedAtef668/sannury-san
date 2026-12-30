import { describe, expect, it } from 'vitest';
import { canStartQuiz, grade, normalizeAnswer, validateFiles, type Question } from '@/lib/study';
const q:Question={type:'choice',question:'سؤال',options:['أ','ب'],answer:'أ',acceptedAnswers:[],explanation:'توضيح'};
describe('Study rules from SRS',()=>{
  it('passes exactly 50/100',()=>{const questions=Array.from({length:10},()=>q);const result=grade(questions,{0:'أ',1:'أ',2:'أ',3:'أ',4:'أ'});expect(result.score).toBe(50);expect(result.passed).toBe(true);});
  it('does not pass below 50',()=>{const result=grade(Array.from({length:10},()=>q),{0:'أ',1:'أ',2:'أ',3:'أ'});expect(result.score).toBe(40);expect(result.passed).toBe(false);});
  it('requires summary review after a failed attempt',()=>{expect(canStartQuiz(true,true,false)).toBe(false);expect(canStartQuiz(true,true,true)).toBe(true);});
  it('allows a new quiz after passing without mandatory review',()=>{expect(canStartQuiz(true,false,false)).toBe(true);});
  it('rejects starting without study material',()=>{expect(canStartQuiz(false,false,true)).toBe(false);});
  it('grades unsubmitted answers as incorrect and weights questions equally',()=>{const result=grade([q,q,q,q],{0:'أ',1:'ب'});expect(result.score).toBe(25);expect(result.correct).toBe(1);expect(result.details).toEqual([true,false,false,false]);});
  it('accepts declared short answer synonyms without guessing',()=>{const short:Question={...q,type:'short',answer:'البناء الضوئي',options:[],acceptedAnswers:['التمثيل الضوئي']};expect(grade([short],{0:'التَّمْثِيل الضوئي'}).score).toBe(100);expect(grade([short],{0:'التنفس الخلوي'}).score).toBe(0);});
  it('rejects empty content',()=>{expect(validateFiles([],'file')).toBeTruthy();expect(validateFiles([{name:'lesson.txt',size:0}],'file')).toBeTruthy();});
  it('rejects unsupported or oversized files',()=>{expect(validateFiles([{name:'app.exe',size:300}],'file')).toBeTruthy();expect(validateFiles([{name:'lesson.pdf',size:11*1024*1024}],'file')).toBeTruthy();});
  it('supports required files and multiple ordered images within limits',()=>{for(const ext of ['pdf','docx','pptx','txt'])expect(validateFiles([{name:`lesson.${ext}`,size:1000}],'file')).toBeNull();expect(validateFiles([{name:'1.jpg',size:1000},{name:'2.png',size:1000}],'images')).toBeNull();expect(validateFiles(Array.from({length:7},()=>({name:'photo.jpg',size:1000})),'images')).toBeTruthy();});
});
