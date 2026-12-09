import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  Maximize2,
  RotateCcw,
  AlertCircle,
  Plus,
  Globe,
  Sparkles,
} from 'lucide-react';
import { AssistantMessage, IBSubjectId } from '../../types';
import { IB_SUBJECTS } from '../../data/ibCurriculum';
import { streamAcademicAssistant } from '../../services/apiClient';
import { MathRichText } from '../common/MathRichText';
import { AcademicGraphPlot } from '../common/AcademicGraphPlot';

interface FloatingGeminiChatProps {
  selectedSubject: IBSubjectId;
  onSelectSubject: (subjectId: IBSubjectId) => void;
  onOpenFullAssistant: (sessionId?: number | null) => void;
}

const WIDGET_SUGGESTIONS: string[] = [
  'Resuelve paso a paso $x^2 - 5x + 6 = 0$',
  '¿Cómo funciona la Ley de Hess en Química IB?',
  'Explica la diferencia entre mitosis y meiosis',
];

export const FloatingGeminiChat: React.FC<FloatingGeminiChatProps> = ({
  selectedSubject,
  onSelectSubject,
  onOpenFullAssistant,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [phase, setPhase] = useState<'idle' | 'thinking' | 'streaming'>('idle');
  const [streamingText, setStreamingText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [useWebSearch, setUseWebSearch] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, phase, streamingText]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const isBusy = phase !== 'idle';

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    setSessionId(null);
    setMessages([]);
    setStreamingText('');
    setPhase('idle');
    setErrorMsg(null);
    setFailedPrompt(null);
  };

  const handleSend = async (overrideText?: string) => {
    const prompt = (overrideText ?? inputText).trim();
    if (!prompt || isBusy) return;

    if (!navigator.onLine) {
      setErrorMsg('Necesitas conexión a internet para consultar en tiempo real.');
      return;
    }

    setErrorMsg(null);
    setFailedPrompt(null);
    setStreamingText('');
    setPhase('thinking');

    const optimisticId = Date.now();
    const optimisticUserMsg: AssistantMessage = {
      id: optimisticId,
      sessionId: sessionId || 0,
      userUid: '',
      role: 'user',
      content: prompt,
      attachmentsMeta: null,
      graphSpec: null,
      sources: null,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    if (!overrideText) {
      setInputText('');
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await streamAcademicAssistant(
        {
          prompt,
          subjectId: selectedSubject,
          sessionId,
          useWebSearch,
        },
        {
          signal: controller.signal,
          onThinking: () => {
            setPhase((prev) => (prev === 'streaming' ? prev : 'thinking'));
          },
          onDelta: (delta) => {
            setPhase('streaming');
            setStreamingText((prev) => prev + delta);
          },
        }
      );

      setSessionId(result.sessionId);
      setMessages((prev) => [...prev, result.message]);
      setStreamingText('');
      setPhase('idle');
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setStreamingText('');
      setPhase('idle');
      setFailedPrompt(prompt);
      if (!overrideText) {
        setInputText(prompt);
      }
      setErrorMsg(err?.message || 'No se pudo obtener respuesta en tiempo real.');
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Abrir chat rápido con Tutor IA"
        className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white shadow-lg border border-[#8FE16B]/40 text-xs font-bold transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
      >
        <MessageSquare className="w-4 h-4 text-[#8FE16B] shrink-0" />
        <span>Tutor IA en vivo</span>
      </button>
    );
  }

  return (
    <section
      aria-label="Chat rápido con Tutor IA en tiempo real"
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(78vh,590px)] bg-white rounded-3xl border border-[#DCE8D8] shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#063D35] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/12 flex items-center justify-center text-[#8FE16B] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-extrabold tracking-tight truncate">
              Chat Académico Yachay
            </h2>
            <p className="text-[11px] text-[#CBE6BF] truncate">
              Respuestas en tiempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleNewChat}
              title="Nueva conversación"
              className="p-1.5 rounded-lg text-[#CBE6BF] hover:text-white hover:bg-white/10 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onOpenFullAssistant(sessionId);
            }}
            title="Abrir en pantalla completa"
            className="p-1.5 rounded-lg text-[#CBE6BF] hover:text-white hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar chat rápido"
            className="p-1.5 rounded-lg text-[#CBE6BF] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Subject Selector & Selective Google Search Toggle */}
      <div className="px-3.5 py-2 border-b border-[#EEF6EA] bg-[#FDFEFD] flex items-center justify-between gap-2 shrink-0">
        <label htmlFor="widget-subject-select" className="text-[11px] font-bold text-[#75817A] whitespace-nowrap">
          Enfoque:
        </label>
        <select
          id="widget-subject-select"
          value={selectedSubject}
          onChange={(e) => onSelectSubject(e.target.value as IBSubjectId)}
          className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-[#DCE8D8] bg-white text-[11px] font-bold text-[#063D35] focus:border-[#063D35] truncate"
        >
          <option value="todas">Consulta General + Áreas IB</option>
          {IB_SUBJECTS.map((subj) => (
            <option key={subj.id} value={subj.id}>
              {subj.shortName} ({subj.level})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setUseWebSearch((v) => !v)}
          aria-pressed={useWebSearch}
          title="Por defecto consulta Wikipedia y el temario IB gratis. Actívalo solo para noticias o datos recientes en Google."
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors shrink-0 ${
            useWebSearch
              ? 'bg-[#063D35] text-[#8FE16B] border-[#063D35]'
              : 'bg-white text-[#75817A] border-[#DCE8D8] hover:text-[#063D35]'
          }`}
        >
          <Globe className="w-3 h-3" />
          <span>Google</span>
        </button>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAFCF9]">
        {messages.length === 0 && phase === 'idle' ? (
          <div className="py-4 space-y-3">
            <div className="p-3.5 rounded-2xl bg-white border border-[#DCE8D8] space-y-1">
              <p className="text-xs font-extrabold text-[#063D35]">
                Pregunta cualquier tema académico
              </p>
              <p className="text-[11px] text-[#75817A] leading-relaxed">
                Resuelve ecuaciones en formato libro de texto, dudas IB o investigaciones rápidas al instante.
              </p>
            </div>

            <div className="space-y-1.5">
              {WIDGET_SUGGESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-[#EEF6EA] border border-[#DCE8D8] text-[11px] font-semibold text-[#063D35] transition-colors"
                >
                  <MathRichText text={q} inlineOnly />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3 text-xs leading-relaxed space-y-2 ${
                      isUser
                        ? 'bg-[#063D35] text-white'
                        : 'bg-white border border-[#DCE8D8] text-[#192522]'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                      {isUser ? 'Tú' : 'Tutor Yachay'}
                    </div>
                    <MathRichText text={msg.content} dark={isUser} />
                    {msg.graphSpec && <AcademicGraphPlot spec={msg.graphSpec} />}
                  </div>
                </div>
              );
            })}

            {phase === 'thinking' && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3.5 py-2.5 bg-white border border-[#DCE8D8] flex items-center gap-2 text-xs font-bold text-[#063D35]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#063D35]" />
                  <span>Pensando...</span>
                </div>
              </div>
            )}

            {phase === 'streaming' && streamingText && (
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl p-3 bg-white border border-[#8FE16B] text-[#192522] text-xs leading-relaxed space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#063D35]">
                    Tutor Yachay
                  </div>
                  <MathRichText
                    text={streamingText.replace(/```yachay-graph[\s\S]*$/i, '').trim() || 'Preparando gráfico...'}
                  />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer Composer */}
      <div className="p-3 border-t border-[#EEF6EA] bg-white space-y-2 shrink-0">
        {errorMsg && (
          <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{errorMsg}</span>
            </div>
            {failedPrompt && (
              <button
                type="button"
                onClick={() => handleSend(failedPrompt)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#063D35] text-white font-bold text-[10px] shrink-0"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reintentar</span>
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Escribe tu pregunta académica..."
            className="flex-1 resize-none px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FDFEFD] text-xs text-[#192522] placeholder-[#75817A] focus:border-[#063D35] focus:outline-none max-h-24"
          />
          <button
            type="submit"
            disabled={isBusy || !inputText.trim()}
            aria-label="Enviar pregunta"
            className="p-2.5 rounded-xl bg-[#063D35] hover:bg-[#0A4D43] disabled:bg-[#DCE8D8] text-white transition-colors shrink-0"
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>
    </section>
  );
};
