/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  User, 
  Bot, 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Settings, 
  LogOut, 
  Plus,
  Search,
  MoreVertical,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message } from './types';
import { generateResponse } from './services/gemini';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: 'Bienvenido, Ejecutivo de Reclutamiento. Soy su asistente especializado. ¿En qué puedo apoyarle hoy con sus procesos de selección?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const aiResponseText = await generateResponse(input, history);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: aiResponseText,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error in chat:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Lo siento, ha ocurrido un error al procesar su solicitud. Por favor, verifique su conexión e intente de nuevo.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">RecruitAI</span>
          </div>

          <nav className="space-y-1">
            <SidebarLink icon={<LayoutDashboard size={18} />} label="Dashboard" />
            <SidebarLink icon={<Users size={18} />} label="Candidatos" />
            <SidebarLink icon={<Briefcase size={18} />} label="Vacantes" />
            <SidebarLink icon={<Bot size={18} />} label="Asistente IA" active />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <nav className="space-y-1">
            <SidebarLink icon={<Settings size={18} />} label="Configuración" />
            <SidebarLink icon={<LogOut size={18} />} label="Cerrar Sesión" />
          </nav>
          <div className="mt-6 flex items-center gap-3 p-2 rounded-xl bg-slate-50">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
              <img 
                src="https://picsum.photos/seed/recruiter/100/100" 
                alt="Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-900">Jenny Rosales</span>
              <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">Senior Recruiter</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-slate-900">Asistente de Selección Inteligente</h1>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded tracking-wider">Online</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Buscar en el historial..." 
                className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all w-64"
              />
            </div>
            <button className="p-2 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
              <MoreVertical size={20} />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
          <div className="max-w-4xl mx-auto space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                      message.role === 'user' ? 'bg-slate-200' : 'bg-slate-900'
                    }`}>
                      {message.role === 'user' ? <User size={16} className="text-slate-600" /> : <Bot size={16} className="text-white" />}
                    </div>
                    <div>
                      <div className={message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block px-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="chat-bubble-ai flex items-center gap-1 py-4">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Escriba su consulta aquí (ej. 'Ayúdame a redactar preguntas para un Senior Frontend Developer')..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 transition-all resize-none min-h-[60px] max-h-[200px]"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={`absolute right-3 bottom-3 p-2.5 rounded-xl transition-all ${
                input.trim() && !isLoading 
                ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-3 uppercase tracking-widest font-medium">
            Impulsado por Gemini 3.1 Flash Lite • RecruitAI v1.0
          </p>
        </div>
      </main>

      {/* Right Panel - Contextual Info */}
      <aside className="w-80 bg-white border-l border-slate-200 p-6 hidden lg:flex flex-col">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">Sugerencias Rápidas</h2>
        <div className="space-y-3">
          <SuggestionCard 
            title="Importancia de la IA" 
            desc="¿Por qué implementar IA en selección?" 
            onClick={() => setInput("Necesito que me digas la importancia de implementar inteligencia artificial en procesos de seleccion y contratación de personal.")}
          />
          <SuggestionCard 
            title="Perfil de Puesto" 
            desc="Redactar descripción para Director de IT" 
            onClick={() => setInput("Ayúdame a redactar una descripción de puesto ejecutiva para un Director de IT con enfoque en transformación digital.")}
          />
          <SuggestionCard 
            title="Preguntas de Entrevista" 
            desc="Habilidades blandas para liderazgo" 
            onClick={() => setInput("Genera 5 preguntas situacionales para evaluar liderazgo y resiliencia en mandos medios.")}
          />
        </div>

        <div className="mt-10">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">Métricas de Hoy</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-2xl font-bold text-slate-900">12</span>
              <span className="text-[10px] text-slate-500 block uppercase font-bold mt-1">Entrevistas</span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-2xl font-bold text-slate-900">45</span>
              <span className="text-[10px] text-slate-500 block uppercase font-bold mt-1">CVs Filtrados</span>
            </div>
          </div>
        </div>

        <div className="mt-auto bg-slate-900 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Tip Pro</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Utiliza la IA para analizar el sentimiento en las cartas de presentación y predecir el ajuste cultural.
          </p>
        </div>
      </aside>
    </div>
  );
}

function SidebarLink({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <a 
      href="#" 
      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm ${
        active 
        ? 'bg-slate-900 text-white shadow-md shadow-slate-200' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && <ChevronRight size={14} className="ml-auto opacity-50" />}
    </a>
  );
}

function SuggestionCard({ title, desc, onClick }: { title: string, desc: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full text-left p-4 rounded-2xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all group"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{title}</span>
        <Plus size={14} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
      </div>
      <p className="text-xs text-slate-500 line-clamp-2">{desc}</p>
    </button>
  );
}

