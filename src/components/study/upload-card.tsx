import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Check, FileText, ImagePlus, LoaderCircle, PenLine, ShieldCheck, Sparkles, UploadCloud, X } from 'lucide-react';
import { useStudy } from './session';
import { validateFiles, studySchema, type InputMode } from '@/lib/study';

function ImagePreview({file}: {file:File}) {
  const [url,setUrl] = useState('');
  useEffect(()=>{const next=URL.createObjectURL(file);setUrl(next);return()=>URL.revokeObjectURL(next);},[file]);
  return url?<img src={url} alt={file.name}/>:null;
}
export function UploadCard({mode,onMode}: {mode:InputMode;onMode:(mode:InputMode)=>void}) {
  const {files,setFiles,topic,setTopic,setStudy,setSource} = useStudy();
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [progress,setProgress] = useState('جارٍ تجهيز المادة...');
  const [dragging,setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const valid = mode==='topic'?topic.trim().length>=3:files.length>0;
  function addFiles(next:File[]) {
    const combined = mode==='images'?[...files,...next]:next;
    const problem = validateFiles(combined,mode);
    if(problem){setError(problem);return;}
    setError('');setFiles(combined);
  }
  async function summarize() {
    if(busy)return;
    const problem=mode==='topic'?(topic.trim().length<3?'اكتب عنوان درس بين 3 و200 حرف.':null):validateFiles(files,mode);
    if(problem){setError(problem);return;}
    setBusy(true);setError('');setProgress('جارٍ قراءة المادة...');
    try {
      const form=new FormData();form.set('mode',mode);form.set('topic',mode==='topic'?topic:'');
      if(mode!=='topic')files.forEach(f=>form.append('files',f));
      const response=await fetch('/api/summarize',{method:'POST',body:form});
      if(!response.ok){const data:unknown=await response.json();throw new Error(typeof data==='object'&&data&&'error' in data&&typeof data.error==='string'?data.error:'حدث خطأ مؤقت. حاول مجدداً.');}
      if(!response.body)throw new Error('تعذر الاتصال بخدمة التلخيص.');
      const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';let completed=false;
      while(true){const {done,value}=await reader.read();buffer+=decoder.decode(value,{stream:!done});const lines=buffer.split('\n');buffer=lines.pop()??'';
        for(const line of lines){if(!line.trim())continue;const event:unknown=JSON.parse(line);
          if(typeof event!=='object'||!event||!('type' in event))continue;
          if(event.type==='progress'&&'message' in event&&typeof event.message==='string')setProgress(event.message);
          if(event.type==='error'&&'message' in event&&typeof event.message==='string')throw new Error(event.message);
          if(event.type==='complete'&&'study' in event){const study=studySchema.parse(event.study);setStudy(study);setSource(mode==='topic'?`عنوان الدرس: ${topic}`:files.map(f=>f.name).join('، '));completed=true;}
        }
        if(done)break;
      }
      if(!completed)throw new Error('انقطع الاتصال قبل اكتمال الملخص. احتفظنا بمدخلاتك؛ لا تكرر الإرسال مباشرة.');
      await navigate({to:'/summary'});
    } catch(e){setError(e instanceof Error?e.message:'حدث خطأ مؤقت. احتفظنا بمدخلاتك.');}
    finally{setBusy(false);}
  }
  const tabs=[{value:'file' as const,label:'ارفع ملفاً',icon:FileText},{value:'images' as const,label:'ارفع صوراً',icon:ImagePlus},{value:'topic' as const,label:'عنوان الدرس',icon:PenLine}];
  return <div className={`upload-card ${dragging?'is-dragging':''}`} id="study-input"><div className="upload-heading"><span className="mini-icon"><BookIcon/></span><div><h2>جاهز لمذاكرة أذكى؟</h2><p>أضف مادتك، واترك الباقي لِذاكرلي.</p></div><span className="card-sparkle"><Sparkles size={22}/></span></div><div className="input-tabs" role="tablist" aria-label="طريقة إدخال المادة">{tabs.map(t=><button role="tab" aria-selected={mode===t.value} aria-controls="material-panel" id={`tab-${t.value}`} className={mode===t.value?'selected':''} key={t.value} disabled={busy} onClick={()=>{onMode(t.value);setFiles([]);setError('');}}><t.icon size={18}/>{t.label}</button>)}</div><div role="tabpanel" id="material-panel" aria-labelledby={`tab-${mode}`}>
    {mode==='topic'?<div className="topic-panel"><label htmlFor="lesson-title">ما الدرس الذي تريد مراجعته؟</label><textarea id="lesson-title" placeholder="مثال: البناء الضوئي، قوانين نيوتن، المبتدأ والخبر..." maxLength={200} value={topic} disabled={busy} onChange={e=>{setTopic(e.target.value);setError('');}}/><div className="field-caption"><span>اكتب عنواناً واضحاً ومحدداً</span><span>{topic.length}/200</span></div><p className="topic-note">الملخص يعتمد على المعرفة العامة بالموضوع. راجعه مع كتابك الدراسي.</p></div>:<><input ref={input} type="file" aria-label={mode==='images'?'اختيار الصور':'اختيار الملف'} accept={mode==='images'?'.jpg,.jpeg,.png,.webp':'.pdf,.docx,.pptx,.txt'} multiple={mode==='images'} hidden disabled={busy} onChange={e=>{addFiles(Array.from(e.target.files??[]));e.target.value='';}}/><button className="drop-zone" disabled={busy} onClick={()=>input.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);if(!busy)addFiles(Array.from(e.dataTransfer.files));}}><div className="upload-illustration"><span className="back-page"/><span className="front-page"><UploadCloud size={31} strokeWidth={1.5}/></span><span className="little-plus">+</span></div><strong>{mode==='images'?'اسحب صور مادتك إلى هنا':'اسحب ملف مادتك إلى هنا'}</strong><span className="choose-text">أو <u>{mode==='images'?'اختر صوراً من جهازك':'اختر ملفاً من جهازك'}</u></span><small dir="ltr">{mode==='images'?'JPG, PNG, WEBP':'PDF, DOCX, PPTX, TXT'}</small></button><div className="file-limits"><span>{mode==='images'?'حتى 6 صور بالترتيب':'ملف واحد · حتى 25 صفحة أو شريحة'}</span><span>10 ميجابايت كحد أقصى</span></div>{files.length>0&&<div className="attachments">{files.map((f,i)=><div className="attachment" key={`${f.name}-${i}`}>{mode==='images'?<ImagePreview file={f}/>:<FileText size={23}/>}<div><strong>{mode==='images'?`${i+1}. `:''}{f.name}</strong><small>{(f.size/1024).toFixed(0)} كيلوبايت</small></div><Check size={17} className="attachment-check"/><button aria-label={`حذف ${f.name}`} disabled={busy} className="icon-button" onClick={()=>setFiles(files.filter((_,n)=>n!==i))}><X size={16}/></button></div>)}</div>}</>}
    </div>{error&&<p className="input-error" role="alert">{error}</p>}{busy&&<div className="processing" role="status"><LoaderCircle size={19} className="spin"/><span>{progress}<small>قد يستغرق ذلك دقيقة أو أكثر. يمكنك الانتظار هنا.</small></span></div>}<button className="button summarize-button" disabled={!valid||busy} onClick={summarize}>{busy?<><LoaderCircle size={20} className="spin"/>جارٍ التلخيص...</>:<><Sparkles size={20}/>لخّصلي<ArrowLeft size={19}/></>}</button>{!valid&&!busy&&<p className="empty-guidance">{mode==='topic'?'اكتب عنوان الدرس أولاً للبدء':'أرفق مادتك أولاً للبدء'}</p>}<div className="upload-trust"><ShieldCheck size={14}/><span>مادتك لا تُنشر للآخرين</span><i/><span>بدون تسجيل أو اشتراك</span></div></div>;
}
function BookIcon(){return <FileText size={21}/>;}
