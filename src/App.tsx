/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Square, 
  Sparkles, 
  Clock, 
  ChevronRight, 
  History, 
  ShieldCheck, 
  AlertCircle,
  Hash,
  Lightbulb,
  Music,
  Briefcase,
  User as UserIcon,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AISummary {
  title: string;
  action_points: string[];
}

interface Insight {
  insight_id: string;
  timestamp: string;
  original_audio_duration: string;
  category: string;
  ai_summary: AISummary;
  raw_transcription: string;
}

const MOCK_INSIGHTS: Insight[] = [
  {
    insight_id: "ins_001",
    timestamp: new Date().toISOString(),
    original_audio_duration: "01:45",
    category: "Projetos / Académico",
    ai_summary: {
      title: "Estrutura Inicial do TCC",
      action_points: [
        "Definir o cronograma de atividades de Setembro a Abril.",
        "Finalizar o escopo do suporte para aplicação mobile hospitalar.",
        "Validar o fluxo de telas principais do protótipo com o orientador."
      ]
    },
    raw_transcription: "Pois é, estive a pensar aqui no projeto final da faculdade e acho que o foco principal do TCC deve ser mesmo a integração do website com o aplicativo mobile focado no comércio de produtos médicos."
  },
  {
    insight_id: "ins_002",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    original_audio_duration: "00:52",
    category: "Ideias de Negócios",
    ai_summary: {
      title: "Aplicativo Kandú",
      action_points: [
        "Testar paleta de cores focada em tons de vermelho.",
        "Criar a primeira versão do logo minimalista.",
        "Desenhar a landing page inicial."
      ]
    },
    raw_transcription: "Olha, o app Kandú precisa de uma identidade visual muito forte pá. Vermelho vivo, esteticamente atraente para o mercado angolano."
  }
];

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingsCount, setRecordingsCount] = useState(0);
  const [insights, setInsights] = useState<Insight[]>(MOCK_INSIGHTS);
  const [duration, setDuration] = useState(0);
  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'processing'>('idle');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const dailyLimit = 3;

  const startRecording = () => {
    if (recordingsCount >= dailyLimit) {
      alert("Limite diário atingido (Free Tier)");
      return;
    }
    setIsRecording(true);
    setRecordingStatus('recording');
    setDuration(0);
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
    setRecordingStatus('processing');
    if (timerRef.current) clearInterval(timerRef.current);
    
    // In a real app, we would send the audio blob to an STT service.
    // For this demo, we use a simulation that then calls our backend Gemini API.
    const mockTranscriptions = [
      "Preciso organizar o cronograma do projeto hospitalar e validar as telas com o orientador na próxima semana.",
      "O app Kandú deve ter um logo minimalista e focar em cores vibrantes como vermelho para atrair o mercado.",
      "Vou testar novos rimas de Trap no Voloco e depois exportar as guias para o FL Studio para finalização."
    ];
    const transcription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription })
      });
      
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);

      const newInsight: Insight = {
        insight_id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        original_audio_duration: formatDuration(duration),
        category: data.category || "Geral",
        ai_summary: {
          title: data.title || "Novo Insight",
          action_points: data.action_points || ["Analisar conteúdo"]
        },
        raw_transcription: transcription
      };

      setInsights([newInsight, ...insights]);
      setRecordingsCount(prev => prev + 1);
    } catch (error) {
      console.error("Erro ao processar insight:", error);
      alert("Houve um erro ao processar sua voz. Tente novamente.");
    } finally {
      setRecordingStatus('idle');
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0D0D11] text-white font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0D0D11]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Mic className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Echo</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Free Tier</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              {[...Array(dailyLimit)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-4 h-1 rounded-full ${i < recordingsCount ? 'bg-red-500' : 'bg-indigo-500/30'}`} 
                />
              ))}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
            <UserIcon className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 py-8 pb-32">
        {/* Welcome Section */}
        <section className="mb-10 text-center sm:text-left">
          <h2 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Olá, Utilizador Echo
          </h2>
          <p className="text-gray-400">Transforme sua voz em inteligência acionável.</p>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-12">
          <motion.div 
            whileHover={{ y: -4, borderColor: "rgba(99, 102, 241, 0.2)" }}
            className="bg-[#16161F] p-4 rounded-2xl border border-white/5 transition-colors cursor-default shadow-lg"
          >
            <div className="flex items-center gap-2 text-indigo-400 mb-2">
              <Clock className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Duração Total</span>
            </div>
            <p className="text-2xl font-mono">03:27</p>
          </motion.div>
          <motion.div 
            whileHover={{ y: -4, borderColor: "rgba(99, 102, 241, 0.2)" }}
            className="bg-[#16161F] p-4 rounded-2xl border border-white/5 transition-colors cursor-default shadow-lg"
          >
            <div className="flex items-center gap-2 text-indigo-400 mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Insights IA</span>
            </div>
            <p className="text-2xl font-mono">{insights.length}</p>
          </motion.div>
        </div>

        {/* Recording Visualizer */}
        <AnimatePresence mode="wait">
          {recordingStatus !== 'idle' && (
            <motion.div 
              initial={{ height: 0, opacity: 0, y: 10 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: 10 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="bg-indigo-600/10 rounded-2xl border border-indigo-500/20 mb-8 overflow-hidden p-6 text-center shadow-[0_0_40px_rgba(79,70,229,0.1)]"
            >
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex items-baseline gap-1 h-12">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: recordingStatus === 'recording' ? [8, 32, 12, 40, 8] : [8, 12, 8],
                        opacity: recordingStatus === 'recording' ? [0.3, 1, 0.3] : [0.2, 0.4, 0.2]
                      }}
                      transition={{ 
                        duration: recordingStatus === 'recording' ? 1 : 1.5, 
                        repeat: Infinity, 
                        delay: i * 0.1,
                        ease: "easeInOut"
                      }}
                      className="w-1.5 bg-indigo-500 rounded-full"
                    />
                  ))}
                </div>
              </div>
              <motion.p 
                key={recordingStatus}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-2xl font-mono text-indigo-400 mb-1"
              >
                {recordingStatus === 'recording' ? formatDuration(duration) : '...'}
              </motion.p>
              <p className="text-xs text-indigo-300/60 font-semibold uppercase tracking-widest animate-pulse">
                {recordingStatus === 'recording' ? 'Gravação ativa...' : 'Sinfonia Artificial...'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Insights Feed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
              <History className="w-4 h-4" /> Feed de Insights
            </h3>
            <motion.button 
              whileHover={{ x: 3 }}
              className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              VER TUDO
            </motion.button>
          </div>
          
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.1 } },
              hidden: {}
            }}
            className="space-y-6"
          >
            <AnimatePresence mode="popLayout">
              {insights.map((insight, idx) => (
                <InsightCard key={insight.insight_id} insight={insight} index={idx} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      {/* Floating Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0D0D11] via-[#0D0D11]/90 to-transparent flex justify-center z-50">
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={recordingStatus === 'processing'}
            className={`
              relative z-10 flex items-center justify-center w-16 h-16 rounded-full shadow-[0_0_50px_rgba(79,70,229,0.3)] transition-all duration-500
              ${isRecording ? 'bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)] rotate-90' : 'bg-indigo-600'}
              ${recordingStatus === 'processing' ? 'opacity-50 grayscale' : 'opacity-100'}
            `}
          >
            <AnimatePresence mode="wait">
              {isRecording ? (
                <motion.div
                  key="stop"
                  initial={{ opacity: 0, scale: 0, rotate: -90 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0, rotate: 90 }}
                >
                  <Square className="w-6 h-6 fill-white" />
                </motion.div>
              ) : (
                <motion.div
                  key="mic"
                  initial={{ opacity: 0, scale: 0, rotate: 90 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0, rotate: -90 }}
                >
                  <Mic className="w-6 h-6" />
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Pulsing ring for recording */}
            {isRecording && (
              <motion.div 
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-red-500 -z-10"
              />
            )}
          </motion.button>
          
          {/* Label Tooltip */}
          <AnimatePresence>
            {!isRecording && !recordingStatus.includes('processing') && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                whileHover={{ opacity: 1, y: 0 }}
                className="absolute -top-12 left-1/2 -translate-x-1/2 bg-indigo-600 text-[10px] font-bold py-1 px-3 rounded-full pointer-events-none whitespace-nowrap shadow-lg shadow-indigo-500/20"
              >
                LANÇAR ECHO
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </footer>
    </div>
  );
}

function InsightCard({ insight, index }: { insight: Insight; index: number; key?: string | number }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getCategoryIcon = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('projeto')) return <Briefcase className="w-3 h-3" />;
    if (c.includes('negócio')) return <Lightbulb className="w-3 h-3" />;
    if (c.includes('música')) return <Music className="w-3 h-3" />;
    return <Hash className="w-3 h-3" />;
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring", damping: 20, stiffness: 100 }
    }
  };

  return (
    <motion.div
      layout
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      className="bg-[#16161F] rounded-3xl border border-white/5 overflow-hidden group hover:border-white/10 transition-all shadow-xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
    >
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <motion.div 
              whileHover={{ rotate: 15 }}
              className="bg-indigo-500/10 text-indigo-400 p-1.5 rounded-lg"
            >
              {getCategoryIcon(insight.category)}
            </motion.div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              {insight.category}
            </span>
          </div>
          <span className="text-[10px] font-mono text-gray-600">
            {insight.original_audio_duration} • {new Date(insight.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <h4 className="text-lg font-bold mb-3 group-hover:text-indigo-400 transition-colors">
          {insight.ai_summary.title}
        </h4>

        <ul className="space-y-3 mb-4">
          {insight.ai_summary.action_points.map((point, i) => (
            <motion.li 
              key={i} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              className="flex gap-3 text-sm text-gray-400"
            >
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
              {point}
            </motion.li>
          ))}
        </ul>

        <AnimatePresence>
          {isExpanded && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-white/5 mt-4">
                <p className="text-xs text-gray-500 leading-relaxed italic">
                  "{insight.raw_transcription}"
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button 
          whileHover={{ x: 5 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-indigo-400 mt-2 hover:text-indigo-300 transition-colors"
        >
          {isExpanded ? 'Esconder Origem' : 'Ver Transcrição'} <ChevronRight className={`w-3 h-3 ${isExpanded ? 'rotate-90' : ''} transition-transform`} />
        </motion.button>
      </div>
    </motion.div>
  );
}
