import { createContext, useContext, useState, type ReactNode } from 'react';
import { grade, canStartQuiz, type Study, type Result, type InputMode, type Question } from '@/lib/study';

type SessionContext = {
  study: Study | null; setStudy: (study: Study) => void;
  source: string; setSource: (source: string) => void;
  mode: InputMode; setMode: (mode: InputMode) => void;
  files: File[]; setFiles: (files: File[]) => void;
  topic: string; setTopic: (topic: string) => void;
  questions: Question[]; answers: Record<number,string>;
  answer: (index: number, value: string) => void;
  result: Result | null; needsReview: boolean;
  beginQuiz: (reviewed: boolean) => boolean;
  finishQuiz: () => void; reset: () => void;
};
const Context = createContext<SessionContext | null>(null);
export function StudyProvider({children}: {children: ReactNode}) {
  const [study, setStudy] = useState<Study | null>(null);
  const [source, setSource] = useState('');
  const [mode, setMode] = useState<InputMode>('file');
  const [files, setFiles] = useState<File[]>([]);
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number,string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [needsReview, setNeedsReview] = useState(false);
  function beginQuiz(reviewed: boolean) {
    if (!canStartQuiz(Boolean(study), needsReview, reviewed) || !study) return false;
    setQuestions([...study.questions].sort(() => Math.random() - 0.5));
    setAnswers({}); setResult(null); setNeedsReview(false); return true;
  }
  function finishQuiz() { const next = grade(questions, answers); setResult(next); setNeedsReview(!next.passed); }
  function reset() { setStudy(null); setSource(''); setFiles([]); setTopic(''); setQuestions([]); setAnswers({}); setResult(null); setNeedsReview(false); }
  return <Context.Provider value={{study,setStudy,source,setSource,mode,setMode,files,setFiles,topic,setTopic,questions,answers,answer:(i,v)=>setAnswers(a=>({...a,[i]:v})),result,needsReview,beginQuiz,finishQuiz,reset}}>{children}</Context.Provider>;
}
export function useStudy() { const value = useContext(Context); if (!value) throw new Error('Study provider is missing'); return value; }
