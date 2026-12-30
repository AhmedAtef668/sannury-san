import { Link, useRouterState } from '@tanstack/react-router';
import { ArrowLeft, BookOpen, Check, Heart, Menu, ShieldCheck, Sparkles, Upload, X, ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { useStudy } from './session';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

export function Brand() {
  return <Link to="/" className="brand" aria-label="ذاكرلي - الرئيسية"><span className="brand-mark" dir="ltr">AX<span className="brand-dot" /></span><span className="brand-name">ذاكرلي<span>مذاكرة أذكى، خطوة بخطوة</span></span></Link>;
}
export function SiteHeader() {
  const path = useRouterState({select:s=>s.location.pathname});
  const [open,setOpen] = useState(false);
  const { study } = useStudy();
  return <header className="site-header"><div className="container header-inner"><Brand/><nav className={open?'navigation open':'navigation'} aria-label="القائمة الرئيسية"><Link to="/" className={path==='/'?'nav-active':''} onClick={()=>setOpen(false)}>الرئيسية</Link><Link to="/how-it-works" className={path==='/how-it-works'?'nav-active':''} onClick={()=>setOpen(false)}>كيف يعمل</Link><Link to="/about" className={path==='/about'?'nav-active':''} onClick={()=>setOpen(false)}>حول الموقع</Link></nav><div className="header-actions"><span className="free-label"><span/> مجاني بالكامل</span><Link to={study?'/summary':'/'} className="button small">{study?'متابعة المذاكرة':'ابدأ المذاكرة'}<ArrowLeft size={16}/></Link><button className="mobile-menu icon-button" aria-label={open?'إغلاق القائمة':'فتح القائمة'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></div></header>;
}
export function SiteFooter() {
  const [privacy,setPrivacy] = useState(false);
  return <><footer className="site-footer"><div className="container footer-top"><Brand/><p>ارفع مادتك، لخّصها، واختبر فهمك.<br/><span>رفيقك في رحلة تعلّم أبسط وأذكى.</span></p><div className="footer-links"><Link to="/how-it-works">كيف يعمل</Link><Link to="/about">حول ذاكرلي</Link><button onClick={()=>setPrivacy(true)}>الخصوصية</button></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} ذاكرلي. كل خطوة تقرّبك من الفهم.</span><span>صُنع بكل <Heart size={13}/> للطلاب والمتعلمين</span></div></footer><Dialog open={privacy} onOpenChange={setPrivacy}><DialogContent dir="rtl" className="privacy-dialog"><DialogTitle>خصوصيتك أثناء المذاكرة</DialogTitle><DialogDescription className="dialog-copy">لا تحتاج إلى حساب. تُرسل المادة إلى خدمة الذكاء الاصطناعي لمعالجتها عند الضغط على «لخّصلي». لا ننشر ملفاتك للطلاب الآخرين ولا نحفظها في مكتبة عامة. يحتفظ الموقع بجلسة المذاكرة في الصفحة المفتوحة فقط؛ إعادة تحميل الصفحة أو إغلاقها تُنهي الجلسة. لا ترفع معلومات شخصية أو ملفات سرية. نتائج الذكاء الاصطناعي تحتاج مراجعتك مع المصدر الدراسي.</DialogDescription><button className="button" onClick={()=>setPrivacy(false)}>فهمت</button></DialogContent></Dialog></>;
}
export function HowSteps({full = false}: {full?:boolean}) {
  const steps = [{icon:Upload,title:'أرفق مادتك',text:'ارفع ملفاً أو صوراً من كتابك، أو اكتب عنوان الدرس.'},{icon:BookOpen,title:'افهم وراجع',text:'احصل على ملخص مرتب وأهم النقاط وأسئلة للمراجعة.'},{icon:ClipboardCheck,title:'اختبر فهمك',text:'جاوب على اختبار تفاعلي، واعرف أين تحتاج إلى مراجعة.'}];
  return <section className={`how-section ${full?'full-how':''}`}><div className="section-heading"><span className="eyebrow">من المادة إلى الفهم</span><h2>مذاكرتك أسهل في <span>٣ خطوات</span></h2><p>لا تشتّت نفسك بين أدوات كثيرة. كل ما تحتاجه في مكان واحد.</p></div><div className="steps-grid">{steps.map((step,i)=><article className="step-card" key={step.title}><span className="step-number">0{i+1}</span><div className="step-icon"><step.icon size={27} strokeWidth={1.7}/></div><h3>{step.title}</h3><p>{step.text}</p>{i<2&&<span className="step-arrow" aria-hidden="true"><ArrowLeft size={22}/></span>}</article>)}</div></section>;
}
export function Benefits() {
  return <section className="benefits-strip"><div><ShieldCheck size={23}/><span><strong>بدون حساب، بدون تعقيد</strong><small>ابدأ المذاكرة مباشرة</small></span></div><div><Sparkles size={23}/><span><strong>محتواك، بطريقتك</strong><small>ملفات، صور، أو عنوان درس</small></span></div><div><Check size={23}/><span><strong>مجاني من البداية للنهاية</strong><small>لا اشتراكات ولا رسوم للطالب</small></span></div></section>;
}
export function StudySteps({current}: {current: number}) {
  return <div className="study-steps">{['أرفق المادة','راجع الملخص','اختبر فهمك','النتيجة'].map((s,i)=><div key={s} className={i===current?'current':i<current?'done':''}><span>{i<current?<Check size={15}/>:i+1}</span><small>{s}</small>{i<3&&<i/>}</div>)}</div>;
}
export function EmptyStudy() {
  return <div className="empty-state"><BookOpen size={48}/><h1>لنبدأ رحلة مذاكرة جديدة</h1><p>أرفق مادتك أولاً لنجهّز لك الملخص والاختبار.</p><Link to="/" className="button">ابدأ المذاكرة<ArrowLeft size={18}/></Link></div>;
}
