import { createFileRoute } from '@tanstack/react-router';
import { ArrowDownLeft, BookOpen, Check, CircleCheck, GraduationCap, Lightbulb, Sparkles } from 'lucide-react';
import { UploadCard } from '@/components/study/upload-card';
import { Benefits, HowSteps } from '@/components/study/layout';
import { useStudy } from '@/components/study/session';
import { metadata, type InputMode } from '@/lib/study';

export const Route = createFileRoute('/')({
  validateSearch: (s:Record<string,unknown>): {tab?:string} => typeof s['tab']==='string'?{tab:s['tab']}:{},
  head:()=>metadata('ذاكر بذكاء، وافهم أسرع','حوّل ملفاتك وصور دروسك إلى ملخص منظم وأسئلة مراجعة واختبار تفاعلي. مجاني وبالعربية، دون حساب.'),
  component: Home,
});
function Home(){
  const search=Route.useSearch();const navigate=Route.useNavigate();const {mode: savedMode,setMode}=useStudy();
  const mode:InputMode=search.tab==='images'||search.tab==='topic'||search.tab==='file'?search.tab:savedMode;
  function changeMode(next:InputMode){setMode(next);navigate({to:'.',search:{tab:next},replace:true,resetScroll:false});}
  return <main><section className="hero-section"><div className="hero-orbit orbit-one" aria-hidden="true"/><div className="hero-orbit orbit-two" aria-hidden="true"/><div className="container hero-grid"><div className="hero-copy"><span className="hero-badge"><Sparkles size={15}/><span>رفيق مذاكرتك، بقوة الذكاء الاصطناعي</span></span><h1>ذاكر بذكاء،<br/><span className="highlight-heading">وافهم أسرع<svg viewBox="0 0 330 22" preserveAspectRatio="none" aria-hidden="true"><path d="M5 13 Q158 -2 323 12 M21 21 Q161 7 301 17"/></svg></span><span className="heading-star" aria-hidden="true">✳</span></h1><p className="hero-description">من صفحات كثيرة إلى أفكار واضحة.<br/>حوّل مادتك إلى ملخص مرتب، راجع أهم النقاط،<br className="desktop-break"/> واختبر فهمك — كل هذا في مكان واحد.</p><div className="hero-checks"><span><CircleCheck size={17}/>ملخصات واضحة</span><span><CircleCheck size={17}/>أسئلة من مادتك</span><span><CircleCheck size={17}/>اختبارات تفاعلية</span></div><div className="study-sketch" aria-hidden="true"><div className="sketch-note"><span className="note-tape"/><div className="note-heading"><BookOpen size={18}/><strong>خطة اليوم</strong><span>✧</span></div><div><span className="sketch-check"><Check size={12}/></span>أفهم الدرس</div><div><span className="sketch-check"><Check size={12}/></span>أراجع أهم النقاط</div><div><span className="sketch-empty"/>أختبر نفسي</div><span className="note-underline"/></div><span className="lightbulb-sketch"><Lightbulb size={39} strokeWidth={1.3}/></span><span className="sketch-caption">الفهم أولاً،<br/>والدرجات الحلوة بعدها!</span><ArrowDownLeft className="sketch-arrow" size={44} strokeWidth={1.2}/></div></div><div className="hero-form"><div className="form-side-label"><GraduationCap size={15}/><span>خطوتك الأولى نحو الفهم</span></div><UploadCard mode={mode} onMode={changeMode}/></div></div><div className="container hero-bottom"><span><span className="tiny-star">✦</span>مذاكرة أقل تعقيداً. فهم أكثر عمقاً.</span><span>صُمّم للطلاب، ولكل من يحب التعلّم<GraduationCap size={18}/></span></div></section><div className="container"><HowSteps/><Benefits/><section className="closing-note"><div className="closing-icon"><BookOpen size={30} strokeWidth={1.6}/></div><div><h2>خطوة صغيرة اليوم، فهم أكبر بكرة.</h2><p>ابدأ بدرس واحد. ذاكرلي معك في كل خطوة.</p></div><a href="#study-input" className="button secondary">لنبدأ المذاكرة<ArrowDownLeft size={18}/></a></section></div></main>;
}
