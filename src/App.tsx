/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Terminal, 
  Code2, 
  Cpu, 
  ShieldCheck, 
  Globe,
  PlusCircle,
  MessageSquare
} from 'lucide-react';
import Markdown from 'react-markdown';
import { ai, SYSTEM_INSTRUCTION } from './services/gemini';
import { Message } from './types';
import { cn } from './lib/utils';

const SUGGESTIONS = [
  { icon: <Code2 className="w-4 h-4" />, text: "Explique-moi les variables en Python" },
  { icon: <Globe className="w-4 h-4" />, text: "Comment fonctionne le protocole HTTP ?" },
  { icon: <Cpu className="w-4 h-4" />, text: "C'est quoi la différence entre RAM et ROM ?" },
  { icon: <ShieldCheck className="w-4 h-4" />, text: "Comment sécuriser mon mot de passe ?" },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInstance = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initChat = () => {
    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    chatInstance.current = chat;
  };

  useEffect(() => {
    initChat();
  }, []);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      if (!chatInstance.current) initChat();
      
      const response = await chatInstance.current.sendMessage({ message: messageText });
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text || "Désolé, je n'ai pas pu générer de réponse.",
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Une erreur est survenue lors de la communication avec l'IA. Veuillez réessayer.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    initChat();
  };

  return (
    <div className="flex h-screen bg-zinc-50 font-sans">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-zinc-200 p-4">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="p-2 bg-zinc-900 rounded-lg">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">Tuteur AI</h1>
        </div>

        <button 
          onClick={startNewChat}
          className="flex items-center gap-2 w-full p-3 mb-4 rounded-xl border border-zinc-200 hover:bg-zinc-50 transition-colors text-sm font-medium"
        >
          <PlusCircle className="w-4 h-4" />
          Nouvelle Session
        </button>

        <div className="flex-1 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-4 px-2">
            Récents
          </div>
          {messages.length > 0 ? (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-100 text-sm text-zinc-600">
              <MessageSquare className="w-4 h-4" />
              <span className="truncate">Session actuelle</span>
            </div>
          ) : (
            <div className="px-2 text-sm text-zinc-400 italic">Aucune session</div>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-zinc-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center">
              <User className="w-4 h-4 text-zinc-500" />
            </div>
            <div className="text-xs">
              <p className="font-medium text-zinc-900">Utilisateur</p>
              <p className="text-zinc-500">Apprenant</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header Mobile */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            <h1 className="font-bold">Tuteur AI</h1>
          </div>
          <button onClick={startNewChat}>
            <PlusCircle className="w-5 h-5 text-zinc-500" />
          </button>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="inline-flex p-4 bg-zinc-900 rounded-2xl mb-4">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
                  Bonjour ! Je suis ton tuteur informatique.
                </h2>
                <p className="text-zinc-500 text-lg">
                  Pose-moi n'importe quelle question sur le code, le matériel ou les réseaux.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {SUGGESTIONS.map((s, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => handleSend(s.text)}
                    className="flex items-center gap-3 p-4 bg-white border border-zinc-200 rounded-2xl hover:border-zinc-400 hover:shadow-sm transition-all text-left group"
                  >
                    <div className="p-2 bg-zinc-50 rounded-lg group-hover:bg-zinc-100 transition-colors">
                      {s.icon}
                    </div>
                    <span className="text-sm font-medium text-zinc-700">{s.text}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8 pb-32">
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4",
                      m.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                      m.role === 'user' ? "bg-zinc-200" : "bg-zinc-900"
                    )}>
                      {m.role === 'user' ? (
                        <User className="w-4 h-4 text-zinc-600" />
                      ) : (
                        <Bot className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className={cn(
                      "max-w-[85%] p-4 rounded-2xl",
                      m.role === 'user' 
                        ? "bg-zinc-100 text-zinc-800 rounded-tr-none" 
                        : "bg-white border border-zinc-200 text-zinc-900 rounded-tl-none shadow-sm"
                    )}>
                      <div className="markdown-body">
                        <Markdown>{m.content}</Markdown>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border border-zinc-200 p-4 rounded-2xl rounded-tl-none shadow-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 bg-gradient-to-t from-zinc-50 via-zinc-50 to-transparent">
          <div className="max-w-3xl mx-auto relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Pose ta question ici..."
              className="w-full p-4 pr-14 bg-white border border-zinc-200 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-400 transition-all"
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-zinc-400 mt-4">
            Propulsé par Gemini 3.1 Pro • Tuteur Informatique AI
          </p>
        </div>
      </main>
    </div>
  );
}
