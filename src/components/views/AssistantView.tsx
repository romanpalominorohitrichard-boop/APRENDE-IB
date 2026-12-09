import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Send,
  Mic,
  MicOff,
  Paperclip,
  X,
  Plus,
  Trash2,
  BookOpen,
  Sparkles,
  FileText,
  Image as ImageIcon,
  Loader2,
  Copy,
  Check,
  History,
  AlertCircle,
  RotateCcw,
  Globe,
} from 'lucide-react';
import {
  AssistantMessage,
  AssistantSession,
  IBSubjectId,
} from '../../types';
import { IB_SUBJECTS } from '../../data/ibCurriculum';
import {
  AssistantAttachmentPayload,
  clearAllAssistantSessions,
  deleteAssistantSession,
  getAssistantSession,
  listAssistantSessions,
  streamAcademicAssistant,
  transcribeVoiceAudio,
} from '../../services/apiClient';
import { MathRichText } from '../common/MathRichText';
import { AcademicGraphPlot } from '../common/AcademicGraphPlot';

interface AssistantViewProps {
  selectedSubject: IBSubjectId;
  onSelectSubject: (subjectId: IBSubjectId) => void;
  initialSessionId?: number | null;
}

interface PendingAttachment extends AssistantAttachmentPayload {
  id: string;
  sizeBytes: number;
  previewUrl?: string;
}

const ACADEMIC_QUICK_PROMPTS: { label: string; subjectId: IBSubjectId; prompt: string }[] = [
  {
    label: 'Desarrollo Binomial (LaTeX)',
    subjectId: 'mat-aa-nm',
    prompt:
      'Resuelve paso a paso el desarrollo $(5 + \\frac{nx}{1!} + \\frac{n(n-1)x^2}{2!} + 2)$ para $n = 4$ y $x = \\frac{1}{2}$, mostrando cada simplificación en formato ecuación.',
  },
  {
    label: 'Función Cuadrática + Gráfico',
    subjectId: 'mat-aa-nm',
    prompt:
      'Analiza y grafica la función $f(x) = x^2 - 4x + 3$. Calcula su vértice, intersecciones con los ejes y el área bajo la curva $\\int_1^3 (x^2 - 4x + 3)\\,dx$ paso a paso.',
  },
  {
    label: 'Entalpía y Ley de Hess',
    subjectId: 'quimica-nm',
    prompt:
      'Explica paso a paso cómo calcular $\\Delta H^\\circ_{\\text{reacción}}$ usando la Ley de Hess y entalpías de formación $\\Delta H_f^\\circ$ con un ejemplo numérico completo.',
  },
  {
    label: 'Investigación Científica y Fuentes',
    subjectId: 'todas',
    prompt:
      'Explícame los avances actuales en fusión nuclear y energía limpia, citando conceptos físicos clave como $E = mc^2$ y fuentes científicas confiables.',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function getSpeechRecognitionCtor(): any {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  selectedSubject,
  onSelectSubject,
  initialSessionId = null,
}) => {
  const [sessions, setSessions] = useState<AssistantSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);

  const [queryText, setQueryText] = useState('');
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [sending, setSending] = useState(false);
  const [streamPhase, setStreamPhase] = useState<'idle' | 'thinking' | 'streaming'>('idle');
  const [streamingText, setStreamingText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedRetryDraft, setFailedRetryDraft] = useState<{
    prompt: string;
    subjectId: IBSubjectId;
    attachments: PendingAttachment[];
  } | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const [useWebSearch, setUseWebSearch] = useState(false);

  // Clear all history confirmation state
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);

  // Dual Voice recording + Browser SpeechRecognition state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [liveSpeechPreview, setLiveSpeechPreview] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRecRef = useRef<any>(null);
  const speechTranscriptRef = useRef<string>('');
  const isRecordingRef = useRef<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);

  const loadSessionsList = async () => {
    setLoadingSessions(true);
    try {
      const list = await listAssistantSessions();
      setSessions(list);
    } catch {
      // Offline or unready
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessionsList();
  }, []);

  useEffect(() => {
    if (initialSessionId && initialSessionId !== activeSessionId) {
      handleOpenSession(initialSessionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, streamPhase, streamingText]);

  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return;
    }
    const timer = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
      isRecordingRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      try {
        speechRecRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleOpenSession = async (sessionId: number) => {
    setErrorMsg(null);
    setLoadingThread(true);
    setShowMobileHistory(false);
    try {
      const data = await getAssistantSession(sessionId);
      setActiveSessionId(data.session.id);
      setMessages(data.messages || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo abrir esta consulta.');
    } finally {
      setLoadingThread(false);
    }
  };

  const handleNewConsultation = () => {
    setActiveSessionId(null);
    setMessages([]);
    setErrorMsg(null);
    setFailedRetryDraft(null);
    setShowMobileHistory(false);
  };

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: number) => {
    e.stopPropagation();
    try {
      await deleteAssistantSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        handleNewConsultation();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo eliminar la consulta.');
    }
  };

  const handleConfirmClearAllHistory = async () => {
    if (clearingHistory) return;
    setClearingHistory(true);
    setErrorMsg(null);
    try {
      await clearAllAssistantSessions();
      setSessions([]);
      setConfirmClearHistory(false);
      handleNewConsultation();
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo vaciar el historial.');
    } finally {
      setClearingHistory(false);
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const remainingSlots = Math.max(0, 3 - attachments.length);
    if (remainingSlots === 0) {
      setErrorMsg('Puedes adjuntar hasta 3 archivos por consulta.');
      return;
    }

    const picked = Array.from(fileList).slice(0, remainingSlots);
    const added: PendingAttachment[] = [];

    for (const file of picked) {
      if (file.size > 8 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" supera el límite de 8 MB por archivo.`);
        continue;
      }

      const mime =
        file.type ||
        (file.name.endsWith('.md')
          ? 'text/markdown'
          : file.name.endsWith('.csv')
          ? 'text/csv'
          : 'text/plain');
      const allowed = [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/gif',
        'application/pdf',
        'text/plain',
        'text/csv',
        'text/markdown',
      ];
      if (!allowed.includes(mime)) {
        setErrorMsg(`Formato no compatible en "${file.name}". Usa imágenes (PNG, JPG, WEBP), PDF o TXT/CSV.`);
        continue;
      }

      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Error leyendo archivo'));
        reader.readAsDataURL(file);
      });

      added.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        mimeType: mime,
        sizeBytes: file.size,
        dataBase64,
        previewUrl: mime.startsWith('image/') ? dataBase64 : undefined,
      });
    }

    if (added.length > 0) {
      setAttachments((prev) => [...prev, ...added]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const appendRecognizedText = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    setQueryText((prev) => (prev ? `${prev.trim()} ${cleaned}` : cleaned));
  };

  const stopSpeechRecognition = () => {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.onend = null;
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
  };

  const startBrowserSpeechCapture = (): boolean => {
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) return false;
    try {
      const rec = new SpeechRec();
      rec.lang = 'es-PE';
      rec.continuous = true;
      rec.interimResults = true;
      speechTranscriptRef.current = '';

      rec.onresult = (event: any) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += `${transcript} `;
          } else {
            interimText += `${transcript} `;
          }
        }
        const combined = `${finalText}${interimText}`.trim();
        speechTranscriptRef.current = combined;
        setLiveSpeechPreview(combined);
      };

      rec.onerror = () => {
        // Keep MediaRecorder running silently if SpeechRecognition errors
      };

      rec.onend = () => {
        if (isRecordingRef.current) {
          try {
            rec.start();
          } catch {
            // ignore restart limitation
          }
        }
      };

      rec.start();
      speechRecRef.current = rec;
      return true;
    } catch {
      return false;
    }
  };

  const handleToggleRecording = async () => {
    setErrorMsg(null);

    if (isRecording) {
      isRecordingRef.current = false;
      setIsRecording(false);
      stopSpeechRecognition();

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else {
        // Pure browser SpeechRecognition mode finished
        const captured = speechTranscriptRef.current.trim();
        setLiveSpeechPreview('');
        if (captured) {
          appendRecognizedText(captured);
        } else {
          setErrorMsg('No se detectó voz clara. Intenta hablar un poco más cerca del micrófono.');
        }
      }
      return;
    }

    const canRecordAudio =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined';

    if (!canRecordAudio) {
      const speechStarted = startBrowserSpeechCapture();
      if (speechStarted) {
        isRecordingRef.current = true;
        setIsRecording(true);
        setLiveSpeechPreview('');
        return;
      }
      setErrorMsg('Tu navegador no admite captura de micrófono. Prueba usando Chrome, Edge o Safari actualizado.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      audioChunksRef.current = [];

      // Start parallel live SpeechRecognition backup if supported
      startBrowserSpeechCapture();

      const preferredMime = pickSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const effectiveMime = (recorder.mimeType || preferredMime || 'audio/webm').split(';')[0].trim();
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        stopSpeechRecognition();

        const liveFallback = speechTranscriptRef.current.trim();
        setLiveSpeechPreview('');

        const blob = new Blob(audioChunksRef.current, { type: effectiveMime || 'audio/webm' });
        if (blob.size < 400) {
          if (liveFallback) {
            appendRecognizedText(liveFallback);
          } else {
            setErrorMsg('El audio fue muy corto o silencioso. Mantén activo el micrófono mientras hablas.');
          }
          return;
        }

        if (!navigator.onLine) {
          if (liveFallback) {
            appendRecognizedText(liveFallback);
          } else {
            setErrorMsg('Sin conexión para transcribir el audio con IA.');
          }
          return;
        }

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('No se pudo leer el audio grabado.'));
            reader.readAsDataURL(blob);
          });

          const transcript = await transcribeVoiceAudio(base64, effectiveMime || 'audio/webm');
          if (transcript) {
            appendRecognizedText(transcript);
          } else if (liveFallback) {
            appendRecognizedText(liveFallback);
          } else {
            setErrorMsg('No se pudo distinguir la voz en el audio. Intenta hablar más claro o revisar tu micrófono.');
          }
        } catch (err: any) {
          if (liveFallback) {
            appendRecognizedText(liveFallback);
          } else {
            setErrorMsg(err?.message || 'No se pudo transcribir el audio del micrófono.');
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      isRecordingRef.current = true;
      setLiveSpeechPreview('');
      recorder.start(250);
      setIsRecording(true);
    } catch {
      stopSpeechRecognition();
      setErrorMsg('Permiso de micrófono denegado o dispositivo ocupado. Habilita el micrófono en tu navegador para dictar.');
    }
  };

  const handleSubmit = async (
    overridePrompt?: string,
    overrideSubject?: IBSubjectId,
    overrideAttachments?: PendingAttachment[]
  ) => {
    const promptToSend = (overridePrompt ?? queryText).trim();
    const subjectToSend = overrideSubject ?? selectedSubject;
    const attachmentsToSend = overrideAttachments ?? attachments;
    if (!promptToSend && attachmentsToSend.length === 0) return;
    if (sending) return;

    if (!navigator.onLine) {
      setErrorMsg('Necesitas conexión a internet para consultar al Buscador de IA.');
      return;
    }

    setErrorMsg(null);
    setFailedRetryDraft(null);
    setSending(true);
    setStreamingText('');
    setStreamPhase('thinking');

    const optimisticId = Date.now();
    const optimisticUserMsg: AssistantMessage = {
      id: optimisticId,
      sessionId: activeSessionId || 0,
      userUid: '',
      role: 'user',
      content:
        promptToSend ||
        `Analiza el archivo adjunto: ${attachmentsToSend.map((a) => a.name).join(', ')}`,
      attachmentsMeta:
        attachmentsToSend.length > 0
          ? attachmentsToSend.map((a) => ({
              name: a.name,
              mimeType: a.mimeType,
              sizeBytes: a.sizeBytes,
            }))
          : null,
      graphSpec: null,
      sources: null,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    const outgoingAttachments = attachmentsToSend.map((a) => ({
      name: a.name,
      mimeType: a.mimeType,
      dataBase64: a.dataBase64,
    }));

    if (!overridePrompt && !overrideAttachments) {
      setQueryText('');
      setAttachments([]);
    }

    const controller = new AbortController();
    streamAbortRef.current = controller;

    try {
      const result = await streamAcademicAssistant(
        {
          prompt: promptToSend,
          subjectId: subjectToSend,
          sessionId: activeSessionId,
          attachments: outgoingAttachments,
          useWebSearch,
        },
        {
          signal: controller.signal,
          onThinking: () => {
            setStreamPhase((prev) => (prev === 'streaming' ? prev : 'thinking'));
          },
          onDelta: (delta) => {
            setStreamPhase('streaming');
            setStreamingText((prev) => prev + delta);
          },
        }
      );

      setActiveSessionId(result.sessionId);
      setMessages((prev) => [...prev, result.message]);
      setStreamingText('');
      setStreamPhase('idle');
      loadSessionsList();
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setStreamingText('');
      setStreamPhase('idle');
      setFailedRetryDraft({
        prompt: promptToSend,
        subjectId: subjectToSend,
        attachments: attachmentsToSend,
      });
      if (!overridePrompt && !overrideAttachments) {
        setQueryText(promptToSend);
        setAttachments(attachmentsToSend);
      }
      setErrorMsg(err?.message || 'Error al obtener respuesta del Asistente de IA.');
    } finally {
      setSending(false);
    }
  };

  const handleCopyMessage = async (msg: AssistantMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isEmptyThread = messages.length === 0 && !loadingThread;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
      {/* Left History Column */}
      <aside
        className={`lg:col-span-3 space-y-3 ${
          showMobileHistory ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="p-4 bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] shadow-xs space-y-3">
          <button
            type="button"
            onClick={handleNewConsultation}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 text-[#8FE16B]" />
            <span>Nueva Consulta</span>
          </button>

          <div className="pt-2 border-t border-[#EEF6EA]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#75817A] flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                <span>Historial</span>
              </span>

              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition-colors"
                  title="Eliminar todas las conversaciones del historial"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Vaciar</span>
                </button>
              )}
            </div>

            {loadingSessions ? (
              <div className="py-6 text-center text-xs text-[#75817A]">Cargando consultas...</div>
            ) : sessions.length === 0 ? (
              <div className="py-6 px-2 text-center text-xs text-[#75817A]">
                Aún no tienes consultas guardadas. Realiza tu primera pregunta o investigación.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[58vh] overflow-y-auto pr-1">
                {sessions.map((sess) => {
                  const isActive = activeSessionId === sess.id;
                  return (
                    <div
                      key={sess.id}
                      onClick={() => handleOpenSession(sess.id)}
                      className={`group p-2.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                        isActive
                          ? 'bg-[#EEF6EA] border-[#8FE16B] text-[#063D35]'
                          : 'bg-[#FDFEFD] border-[#EEF6EA] hover:border-[#DCE8D8] text-[#192522]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{sess.title}</p>
                        <span className="text-[10px] text-[#75817A] block mt-0.5">
                          {new Date(sess.updatedAt).toLocaleDateString('es-PE', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSession(e, sess.id)}
                        className="p-1 rounded-lg text-[#75817A] hover:text-rose-600 hover:bg-rose-50 opacity-70 group-hover:opacity-100 shrink-0"
                        title="Eliminar consulta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Search & Academic Tutor Area */}
      <section className="lg:col-span-9 flex flex-col bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] shadow-xs overflow-hidden min-h-[75vh]">
        {/* Header Bar */}
        <div className="px-5 py-4 border-b border-[#EEF6EA] flex flex-wrap items-center justify-between gap-3 bg-[#FDFEFD]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#063D35] flex items-center justify-center text-[#8FE16B] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#063D35] leading-tight">
                Buscador y Asistente de IA Académico
              </h1>
              <p className="text-[11px] text-[#75817A]">
                Investigación con fuentes web en tiempo real, base educativa ampliada, ecuaciones y gráficos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMobileHistory((v) => !v)}
              className="lg:hidden px-3 py-1.5 rounded-xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#063D35] flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5" />
              <span>Historial ({sessions.length})</span>
            </button>

            <select
              value={selectedSubject}
              onChange={(e) => onSelectSubject(e.target.value as IBSubjectId)}
              aria-label="Asignatura o enfoque de investigación"
              className="px-3 py-1.5 rounded-xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#063D35] focus:border-[#063D35]"
            >
              <option value="todas">Búsqueda General + Todas las áreas IB</option>
              {IB_SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.shortName} ({subj.level})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Thread or Search-First Landing */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5">
          {loadingThread ? (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin text-[#063D35] mx-auto" />
              <p className="text-xs text-[#75817A]">Cargando conversación...</p>
            </div>
          ) : isEmptyThread ? (
            <div className="max-w-3xl mx-auto py-4 sm:py-8 space-y-6">
              <div className="text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EEF6EA] text-[#063D35] text-xs font-bold">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Buscador Educativo e Investigativo con Fuentes Verificadas</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D35] tracking-tight">
                  ¿Qué tema deseas investigar o qué ejercicio quieres resolver hoy?
                </h2>
                <p className="text-xs sm:text-sm text-[#75817A] max-w-xl mx-auto">
                  Pregunta sobre cualquier asignatura, investigación científica, historia, tecnología o ejercicio complejo. Consulta fuentes actualizadas, sube fotos/PDF o dicta usando tu micrófono.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ACADEMIC_QUICK_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onSelectSubject(item.subjectId);
                      handleSubmit(item.prompt, item.subjectId);
                    }}
                    className="p-4 rounded-2xl bg-[#FDFEFD] hover:bg-[#EEF6EA]/80 border border-[#DCE8D8] hover:border-[#8FE16B] text-left transition-all space-y-1.5 group"
                  >
                    <span className="text-xs font-extrabold text-[#063D35] flex items-center justify-between">
                      <span>{item.label}</span>
                      <Search className="w-3.5 h-3.5 text-[#75817A] group-hover:text-[#063D35]" />
                    </span>
                    <div className="text-xs text-[#75817A] line-clamp-2">
                      <MathRichText text={item.prompt} inlineOnly />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5 max-w-4xl mx-auto">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 space-y-2.5 ${
                        isUser
                          ? 'bg-[#063D35] text-white shadow-xs'
                          : 'bg-[#FDFEFD] border border-[#DCE8D8] text-[#192522] shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider ${
                            isUser ? 'text-[#8FE16B]' : 'text-[#063D35]'
                          }`}
                        >
                          {isUser ? 'Tu consulta' : 'Tutor Investigativo Yachay'}
                        </span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#75817A] hover:text-[#063D35]"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700">Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {msg.attachmentsMeta && msg.attachmentsMeta.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.attachmentsMeta.map((att, idx) => (
                            <span
                              key={idx}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                                isUser
                                  ? 'bg-white/15 text-white'
                                  : 'bg-[#EEF6EA] text-[#063D35]'
                              }`}
                            >
                              {att.mimeType.startsWith('image/') ? (
                                <ImageIcon className="w-3.5 h-3.5" />
                              ) : (
                                <FileText className="w-3.5 h-3.5" />
                              )}
                              <span className="truncate max-w-[160px]">{att.name}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="text-sm leading-relaxed">
                        <MathRichText text={msg.content} dark={isUser} />
                      </div>

                      {msg.graphSpec && <AcademicGraphPlot spec={msg.graphSpec} />}
                    </div>
                  </div>
                );
              })}

              {sending && streamPhase === 'thinking' && (
                <div className="flex justify-start">
                  <div className="rounded-2xl p-4 bg-[#EEF6EA]/70 border border-[#DCE8D8] flex items-center gap-3 text-xs font-bold text-[#063D35]">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Pensando...</span>
                  </div>
                </div>
              )}

              {sending && streamPhase === 'streaming' && streamingText && (
                <div className="flex justify-start">
                  <div className="max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 bg-[#FDFEFD] border border-[#8FE16B] text-[#192522] shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#063D35]">
                        Tutor Investigativo Yachay
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#75817A]">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Respondiendo en vivo</span>
                      </span>
                    </div>
                    <div className="text-sm leading-relaxed">
                      <MathRichText
                        text={
                          streamingText.replace(/```yachay-graph[\s\S]*$/i, '').trim() ||
                          'Preparando gráfico interactivo...'
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Search / Prompt Composer Footer */}
        <div className="p-4 sm:p-5 border-t border-[#EEF6EA] bg-[#FDFEFD] space-y-3">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {failedRetryDraft && (
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() =>
                      handleSubmit(
                        failedRetryDraft.prompt,
                        failedRetryDraft.subjectId,
                        failedRetryDraft.attachments
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-[11px] transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reintentar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setFailedRetryDraft(null);
                  }}
                  className="text-rose-700 hover:text-rose-900 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {isRecording && (
            <div className="p-2.5 rounded-xl bg-[#EEF6EA] border border-[#8FE16B] text-xs text-[#063D35] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Mic className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-bold whitespace-nowrap tabular-nums">
                  Escuchando ({recordingSeconds}s)...
                </span>
                {liveSpeechPreview && (
                  <span className="text-[#75817A] truncate italic">
                    “{liveSpeechPreview}”
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleToggleRecording}
                className="px-2.5 py-1 rounded-lg bg-[#063D35] text-white font-bold text-[11px] shrink-0"
              >
                Finalizar voz
              </button>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 p-2 pr-2.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] text-xs"
                >
                  {att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover border border-[#DCE8D8]"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#063D35]">
                      <FileText className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-[#063D35] truncate max-w-[140px]">{att.name}</p>
                    <span className="text-[10px] text-[#75817A]">{formatBytes(att.sizeBytes)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                    className="p-1 rounded-lg text-[#75817A] hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilesSelected(e.dataTransfer.files);
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 p-2.5 rounded-2xl bg-white border-2 border-[#DCE8D8] focus-within:border-[#063D35] transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,text/markdown"
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="hidden"
            />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl bg-[#EEF6EA] hover:bg-[#DCE8D8] text-[#063D35] transition-colors"
                title="Adjuntar imagen, foto de ejercicio o documento PDF/TXT"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleRecording}
                disabled={isTranscribing}
                className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  isRecording
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#EEF6EA] hover:bg-[#DCE8D8] text-[#063D35]'
                }`}
                title={isRecording ? 'Detener micrófono y transcribir' : 'Dictar pregunta por micrófono'}
              >
                {isTranscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isRecording ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span className="text-[11px] font-bold tabular-nums">{recordingSeconds}s</span>
                  </>
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setUseWebSearch((v) => !v)}
                aria-pressed={useWebSearch}
                title="Por defecto consulta Wikipedia y tu temario IB gratis. Activa Google solo cuando necesites noticias o datos recientes."
                className={`p-2.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
                  useWebSearch
                    ? 'bg-[#063D35] text-[#8FE16B] border-[#063D35]'
                    : 'bg-[#EEF6EA] hover:bg-[#DCE8D8] text-[#063D35] border-transparent'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span className="hidden md:inline">Google</span>
              </button>
            </div>

            <textarea
              rows={2}
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={
                isTranscribing
                  ? 'Procesando audio a texto...'
                  : 'Investiga cualquier tema, resuelve fórmulas o pregunta con tu micrófono...'
              }
              className="flex-1 resize-none bg-transparent text-sm text-[#192522] placeholder:text-[#75817A] focus:outline-none py-1.5 px-1"
            />

            <button
              type="button"
              disabled={sending || (!queryText.trim() && attachments.length === 0)}
              onClick={() => handleSubmit()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#063D35] hover:bg-[#0A4D43] disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#8FE16B]" />}
              <span>Buscar</span>
            </button>
          </div>

          <p className="text-[11px] text-[#75817A] text-center">
            Temario IB + Wikipedia gratis por defecto · Botón Google opcional para actualidad · LaTeX, imágenes, PDF y voz
          </p>
        </div>
      </section>

      {/* Confirmation Modal for Clearing All History */}
      {confirmClearHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#DCE8D8] space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#063D35]">
                  ¿Vaciar todo el historial?
                </h3>
                <p className="text-xs text-[#75817A] leading-relaxed">
                  Se eliminarán todas tus conversaciones guardadas en el Asistente de IA. Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={clearingHistory}
                onClick={() => setConfirmClearHistory(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE8D8] bg-white hover:bg-[#EEF6EA] text-xs font-bold text-[#063D35] transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={clearingHistory}
                onClick={handleConfirmClearAllHistory}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                {clearingHistory && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Sí, vaciar todo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
