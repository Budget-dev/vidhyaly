'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { type AITutorInput, type MindmapData, type MindmapBranch } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bot, Loader2, Send, Mic, Square, ShieldCheck, Globe, 
  BrainCircuit, Zap, ChevronRight, Layers, LogOut,
  Home, ArrowLeft, Sun, Droplets, BatteryCharging, Wind, 
  Leaf, Apple, Network, Cloud, Info, Sparkles, Activity,
  Dna, Atom, CircleDot, MessageSquare, Layout, BookOpen as BookIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';
import { useToast } from '@/hooks/use-toast';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import ChatMessage from '@/components/ai/chat-message';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

// --- Internal Animated Loader Component ---
const ConceptLoader = () => (
  <div className="concept-loader-container">
    <style dangerouslySetInnerHTML={{ __html: `
      .book-loader {
        --background: linear-gradient(135deg, #8B5CF6, #1E40AF);
        --shadow: rgba(139, 92, 246, 0.2);
        --text: #6C7486;
        --page: rgba(255, 255, 255, 0.36);
        --page-fold: rgba(255, 255, 255, 0.52);
        --duration: 3s;
        width: 200px;
        height: 140px;
        position: relative;
      }
      .book-loader:before, .book-loader:after {
        --r: -6deg;
        content: "";
        position: absolute;
        bottom: 8px;
        width: 120px;
        top: 80%;
        box-shadow: 0 16px 12px var(--shadow);
        transform: rotate(var(--r));
      }
      .book-loader:before { left: 4px; }
      .book-loader:after { --r: 6deg; right: 4px; }
      .book-loader .book-div {
        width: 100%;
        height: 100%;
        border-radius: 13px;
        position: relative;
        z-index: 1;
        perspective: 600px;
        box-shadow: 0 4px 6px var(--shadow);
        background-image: var(--background);
      }
      .book-loader .book-div ul {
        margin: 0;
        padding: 0;
        list-style: none;
        position: relative;
      }
      .book-loader .book-div ul li {
        --r: 180deg;
        --o: 0;
        --c: var(--page);
        position: absolute;
        top: 10px;
        left: 10px;
        transform-origin: 100% 50%;
        color: var(--c);
        opacity: var(--o);
        transform: rotateY(var(--r));
        animation: var(--duration) ease infinite;
      }
      .book-loader .book-div ul li:nth-child(2) { --c: var(--page-fold); animation-name: page-flip-2; }
      .book-loader .book-div ul li:nth-child(3) { --c: var(--page-fold); animation-name: page-flip-3; }
      .book-loader .book-div ul li:nth-child(4) { --c: var(--page-fold); animation-name: page-flip-4; }
      .book-loader .book-div ul li:nth-child(5) { --c: var(--page-fold); animation-name: page-flip-5; }
      .book-loader .book-div ul li svg { width: 90px; height: 120px; display: block; }
      .book-loader .book-div ul li:first-child { --r: 0deg; --o: 1; }
      .book-loader .book-div ul li:last-child { --o: 1; }
      .book-loader span {
        display: block;
        left: 0;
        right: 0;
        top: 100%;
        margin-top: 20px;
        text-align: center;
        color: var(--text);
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        font-size: 10px;
      }
      @keyframes page-flip-2 {
        0% { transform: rotateY(180deg); opacity: 0; }
        20% { opacity: 1; }
        35%, 100% { opacity: 0; }
        50%, 100% { transform: rotateY(0deg); }
      }
      @keyframes page-flip-3 {
        15% { transform: rotateY(180deg); opacity: 0; }
        35% { opacity: 1; }
        50%, 100% { opacity: 0; }
        65%, 100% { transform: rotateY(0deg); }
      }
      @keyframes page-flip-4 {
        30% { transform: rotateY(180deg); opacity: 0; }
        50% { opacity: 1; }
        65%, 100% { opacity: 0; }
        80%, 100% { transform: rotateY(0deg); }
      }
      @keyframes page-flip-5 {
        45% { transform: rotateY(180deg); opacity: 0; }
        65% { opacity: 1; }
        80%, 100% { opacity: 0; }
        95%, 100% { transform: rotateY(0deg); }
      }
    ` }} />
    <div className="book-loader">
      <div className="book-div">
        <ul>
          {[...Array(6)].map((_, i) => (
            <li key={i}>
              <svg fill="currentColor" viewBox="0 0 90 120">
                <path d="M90,0 L90,120 L11,120 C4.92486775,120 0,115.075132 0,109 L0,11 C0,4.92486775 4.92486775,0 11,0 L90,0 Z M71.5,81 L18.5,81 C17.1192881,81 16,82.1192881 16,83.5 C16,84.8254834 17.0315359,85.9100387 18.3356243,85.9946823 L18.5,86 L71.5,86 C72.8807119,86 74,84.8807119 74,83.5 C74,82.1745166 72.9684641,81.0899613 71.6643757,81.0053177 L71.5,81 Z M71.5,57 L18.5,57 C17.1192881,57 16,58.1192881 16,59.5 C16,60.8254834 17.0315359,61.9100387 18.3356243,61.9946823 L18.5,62 L71.5,62 C72.8807119,62 74,60.8807119 74,59.5 C74,58.1192881 72.8807119,57 71.5,57 Z M71.5,33 L18.5,33 C17.1192881,33 16,34.1192881 16,35.5 C16,36.8254834 17.0315359,37.9100387 18.3356243,37.9946823 L18.5,38 L71.5,38 C72.8807119,38 74,36.8807119 74,35.5 C74,34.1192881 72.8807119,33 71.5,33 Z" />
              </svg>
            </li>
          ))}
        </ul>
      </div>
      <span>Synthesizing Concept Map</span>
    </div>
  </div>
);

interface Message {
  role: 'user' | 'model';
  content: string;
  mindmapData?: MindmapData;
}

const QUICK_TOPICS = [
  { id: 'photosynthesis', label: 'Photosynthesis', query: 'Explain photosynthesis' },
  { id: 'cell', label: 'Cell Structure', query: 'Explain cell structure and organelles' },
  { id: 'newton', label: 'Newton\'s Laws', query: 'Explain Newton\'s three laws of motion' },
  { id: 'thermo', label: 'Thermodynamics', query: 'Explain basic laws of thermodynamics' },
  { id: 'organic', label: 'Organic Chemistry', query: 'Explain basic principles of organic chemistry' },
];

/**
 * Maps concept titles to relevant icons.
 */
function ConceptIcon({ title, className }: { title: string; className?: string }) {
  const lower = title.toLowerCase();
  if (lower.includes('light-dependent') || lower.includes('sun') || lower.includes('light reactions')) return <Sun className={className} />;
  if (lower.includes('water splitting') || lower.includes('droplet') || lower.includes('photolysis')) return <Droplets className={className} />;
  if (lower.includes('atp') || lower.includes('nadph') || lower.includes('energy') || lower.includes('battery') || lower.includes('metabolism')) return <BatteryCharging className={className} />;
  if (lower.includes('oxygen') || lower.includes('wind') || lower.includes('release') || lower.includes('gas') || lower.includes('diffusion')) return <Wind className={className} />;
  if (lower.includes('carbon fixation') || lower.includes('leaf') || lower.includes('stomata')) return <Leaf className={className} />;
  if (lower.includes('glucose') || lower.includes('sugar') || lower.includes('apple') || lower.includes('production')) return <Apple className={className} />;
  if (lower.includes('food web') || lower.includes('network') || lower.includes('ecosystem') || lower.includes('link') || lower.includes('interaction')) return <Network className={className} />;
  if (lower.includes('co2') || lower.includes('cloud') || lower.includes('removal')) return <Cloud className={className} />;
  if (lower.includes('calvin') || lower.includes('cycle') || lower.includes('synthesis')) return <RefreshCwIcon className={className} />;
  if (lower.includes('dna') || lower.includes('genetics')) return <Dna className={className} />;
  if (lower.includes('atom') || lower.includes('physics')) return <Atom className={className} />;
  if (lower.includes('cell') || lower.includes('structure') || lower.includes('organelle') || lower.includes('system') || lower.includes('membrane')) return <MicroscopeIcon className={className} />;
  return <Layers className={className} />;
}

const RefreshCwIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
);

const MicroscopeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 1 0-2-2v6"/><path d="M11 6V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3"/></svg>
);

/**
 * Specialized SVG visualizations for Level 3 detail.
 */
function ProcessVisualization({ node }: { node: string }) {
  const lower = node.toLowerCase();
  
  // 1. Water Splitting Diagram
  if (lower.includes('water splitting') || lower.includes('photolysis')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
          <circle cx="100" cy="100" r="40" fill="#06B6D4" className="animate-pulse" />
          <text x="100" y="105" textAnchor="middle" fill="white" className="font-black text-sm">H₂O</text>
          
          <path d="M100 60 L100 20" stroke="#8B5CF6" strokeWidth="4" markerEnd="url(#arrow)" />
          <text x="100" y="15" textAnchor="middle" fill="#8B5CF6" className="font-bold text-[10px]">½ O₂</text>
          
          <path d="M140 100 L180 100" stroke="#06B6D4" strokeWidth="4" />
          <text x="185" y="105" fill="#06B6D4" className="font-bold text-[10px]">2H⁺</text>
          
          <path d="M60 100 L20 100" stroke="#FF6B9D" strokeWidth="4" />
          <text x="15" y="105" textAnchor="end" fill="#FF6B9D" className="font-bold text-[10px]">2e⁻</text>
          
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#8B5CF6" />
            </marker>
          </defs>
        </svg>
        <div className="absolute -bottom-4 bg-white/80 backdrop-blur px-4 py-2 rounded-xl border-2 border-slate-100 shadow-sm text-[10px] font-bold text-slate-600 max-w-[200px] text-center">
          "Light energy breaks water into Oxygen, Protons, and Electrons."
        </div>
      </div>
    );
  }

  // 2. Generic Cycle Visualization (Calvin Cycle, Krebs, etc.)
  if (lower.includes('cycle') || lower.includes('fixation') || lower.includes('synthesis')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <path d="M100 40 A60 60 0 1 1 99.9 40" fill="none" stroke="#8B5CF6" strokeWidth="8" strokeDasharray="10 5" className="animate-spin-slow" />
          <circle cx="100" cy="100" r="35" fill="#1E40AF" />
          <text x="100" y="105" textAnchor="middle" fill="white" className="font-black text-[10px]">PROCESS</text>
          
          <circle cx="100" cy="40" r="15" fill="#06B6D4" />
          <text x="100" y="44" textAnchor="middle" fill="white" className="font-bold text-[8px]">INPUT</text>
          
          <circle cx="160" cy="100" r="15" fill="#FF6B9D" />
          <text x="160" y="104" textAnchor="middle" fill="white" className="font-bold text-[8px]">OUT</text>
        </svg>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur px-4 py-2 rounded-xl border-2 border-slate-100 shadow-sm text-[10px] font-bold text-slate-600 text-center">
          "A continuous loop of transformations."
        </div>
      </div>
    );
  }

  // 3. Energy Battery (ATP, NADPH)
  if (lower.includes('atp') || lower.includes('nadph') || lower.includes('energy') || lower.includes('battery') || lower.includes('metabolism')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square flex flex-col items-center justify-center">
        <div className="w-24 h-48 border-4 border-slate-200 rounded-2xl relative overflow-hidden flex items-end">
          <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-8 h-4 bg-slate-200 rounded-t-lg" />
          <div className="w-full bg-gradient-to-t from-yellow-400 to-orange-500 animate-pulse h-[80%] rounded-b-xl shadow-[0_0_20px_rgba(234,179,8,0.5)]" />
        </div>
        <div className="mt-8 flex gap-2">
          <Zap className="text-yellow-500 fill-yellow-500 animate-bounce" />
          <span className="font-black text-slate-800 uppercase tracking-tighter">Energy Charge</span>
        </div>
      </div>
    );
  }

  // 4. Gas/Molecular Flow (Oxygen, CO2, Release)
  if (lower.includes('oxygen') || lower.includes('co2') || lower.includes('release') || lower.includes('gas') || lower.includes('removal') || lower.includes('diffusion')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <line x1="20" y1="100" x2="180" y2="100" stroke="#E2E8F0" strokeWidth="4" strokeDasharray="10 10" />
          {[...Array(5)].map((_, i) => (
            <circle key={i} cx={40 + (i * 30)} cy={100} r={8} fill="#94A3B8" className="animate-ping" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <path d="M100 80 Q130 40 160 80" fill="none" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrow-cyan)" />
          <text x="130" y="30" textAnchor="middle" className="text-[10px] font-black fill-cyan-600">DIFFUSION</text>
          <defs>
            <marker id="arrow-cyan" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06B6D4" />
            </marker>
          </defs>
        </svg>
      </div>
    );
  }

  // 5. Structure/Organelle (Cell, Nucleus, Structure)
  if (lower.includes('cell') || lower.includes('structure') || lower.includes('organelle') || lower.includes('nucleus') || lower.includes('system') || lower.includes('membrane')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="100" cy="100" r="80" fill="none" stroke="#CBD5E1" strokeWidth="4" />
          <circle cx="100" cy="100" r="30" fill="#8B5CF6" fillOpacity="0.2" stroke="#8B5CF6" strokeWidth="2" />
          <circle cx="100" cy="100" r="10" fill="#8B5CF6" />
          <rect x="140" y="60" width="20" height="20" rx="4" fill="#06B6D4" className="animate-spin-slow" />
          <rect x="40" y="120" width="15" height="15" rx="2" fill="#F43F5E" />
        </svg>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center mt-4">Hierarchical Organization</p>
      </div>
    );
  }

  // 6. Network/Web (Ecosystem, Network, Food Web)
  if (lower.includes('network') || lower.includes('web') || lower.includes('ecosystem') || lower.includes('link') || lower.includes('interaction')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="100" cy="100" r="15" fill="#1E40AF" />
          <line x1="100" y1="100" x2="50" y2="50" stroke="#1E40AF" strokeWidth="2" />
          <line x1="100" y1="100" x2="150" y2="50" stroke="#1E40AF" strokeWidth="2" />
          <line x1="100" y1="100" x2="100" y2="160" stroke="#1E40AF" strokeWidth="2" />
          <circle cx="50" cy="50" r="10" fill="#8B5CF6" />
          <circle cx="150" cy="50" r="10" fill="#06B6D4" />
          <circle cx="100" cy="160" r="10" fill="#F43F5E" />
        </svg>
      </div>
    );
  }

  // 7. Force/Physics Vector (Law, Force, Motion)
  if (lower.includes('law') || lower.includes('force') || lower.includes('motion') || lower.includes('reaction') || lower.includes('vector')) {
    return (
      <div className="relative w-full max-w-sm mx-auto aspect-square">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <rect x="80" y="80" width="40" height="40" fill="#334155" rx="4" />
          <path d="M40 100 L70 100" stroke="#F43F5E" strokeWidth="6" markerEnd="url(#arrow-red)" />
          <path d="M160 100 L130 100" stroke="#10B981" strokeWidth="6" markerEnd="url(#arrow-green)" />
          <text x="40" y="85" className="text-[10px] font-black fill-red-600">ACTION</text>
          <text x="160" y="85" textAnchor="end" className="text-[10px] font-black fill-green-600">REACTION</text>
          <defs>
            <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#F43F5E" />
            </marker>
            <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10B981" />
            </marker>
          </defs>
        </svg>
      </div>
    );
  }

  // Fallback - Enhanced Concept Node (Static Insight View)
  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-12 bg-slate-50/50 rounded-[2rem] md:rounded-[3rem] border-4 border-dashed border-slate-200/50">
      <div className="relative mb-6 md:mb-10 group">
        <div className="absolute inset-0 bg-[#8B5CF6] blur-3xl opacity-10 group-hover:opacity-20 transition-opacity" />
        <div className="relative p-6 md:p-10 bg-white rounded-full shadow-2xl border-4 border-white transform group-hover:scale-110 transition-transform duration-500">
           <ConceptIcon title={node} className="h-12 w-12 md:h-20 md:w-20 text-[#8B5CF6]" />
        </div>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#06B6D4] text-white px-4 py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest shadow-lg border-2 border-white">
          Concept Verified
        </div>
      </div>
      <div className="text-center max-w-sm">
        <h4 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tighter mb-3">{node}</h4>
        <div className="h-1 w-12 md:w-16 bg-[#8B5CF6] mx-auto mb-4 md:mb-6 rounded-full" />
        <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-slate-100">
            <p className="text-[10px] md:text-xs font-bold text-slate-500 leading-relaxed uppercase tracking-wider">
              Specific visual mechanics for this entity are being synthesized. 
              Focus on the core characteristics of <span className="text-[#8B5CF6]">{node}</span> and its role in the wider academic context.
            </p>
        </div>
      </div>
    </div>
  );
}

export default function AiTutorPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfig, setAiConfig] = useState<{ exists: boolean; preferredModel: string } | null>(null);
  
  // Navigation State
  const [currentMindmap, setCurrentMindmap] = useState<MindmapData | null>(null);
  const [viewLevel, setViewLevel] = useState<1 | 2 | 3>(1);
  const [selectedBranch, setSelectedBranch] = useState<MindmapBranch | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  
  // Mobile Responsiveness State
  const [activeTab, setActiveTab] = useState<'chat' | 'explorer'>('chat');
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Authentication Guard
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewLevel === 3) handleGoBack();
        else if (viewLevel === 2) handleResetView();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewLevel]);

  // Sync scroll
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (user) {
      getUserAIConfig(user.uid).then(config => setAiConfig(config as any));
    }
  }, [user]);

  const handleSendMessage = useCallback(async (customInput?: string) => {
    const textToSend = customInput || input;
    const trimmedInput = textToSend.trim();
    if (!trimmedInput || !user) return;
    
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

    const userMessage: Message = { role: 'user', content: trimmedInput };
    const currentHistory = messages.map(({ mindmapData, ...rest}) => rest); 
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await askAITutor({
        userId: user.uid,
        question: trimmedInput,
        history: currentHistory,
      });
      
      const modelMessage: Message = { 
        role: 'model', 
        content: result.answer, 
        mindmapData: result.mindmapData 
      };
      
      setMessages(prev => [...prev, modelMessage]);
      if (result.mindmapData) {
        setCurrentMindmap(result.mindmapData);
        setViewLevel(1);
        setSelectedBranch(null);
        setSelectedNode(null);
      }

    } catch (error: any) {
      const errorMessage: Message = { role: 'model', content: error.message || 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isListening, messages, user]);

  const handleResetView = () => {
    setViewLevel(1);
    setSelectedBranch(null);
    setSelectedNode(null);
  };

  const handleGoBack = () => {
    if (viewLevel === 3) {
      setViewLevel(2);
      setSelectedNode(null);
    } else if (viewLevel === 2) {
      handleResetView();
    }
  };

  const handleSelectBranch = (branch: MindmapBranch) => {
    setSelectedBranch(branch);
    setViewLevel(2);
  };

  const handleSelectNode = (node: string) => {
    setSelectedNode(node);
    setViewLevel(3);
  };

  const handleToggleListening = useCallback(() => {
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
        return;
    }
    
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
        toast({ variant: "destructive", title: "Unsupported", description: "Your browser does not support voice recognition." });
        return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => { setIsListening(false); recognitionRef.current = null; };
    recognition.onerror = (event: any) => {
        setIsListening(false);
        toast({ variant: "destructive", title: "Voice Error", description: `Recognition failed: ${event.error}` });
    };
    
    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev ? `${prev.trim()} ${transcript}` : transcript);
    };
    
    recognition.start();
  }, [isListening, toast]);

  if (isUserLoading || !user) return <div className="h-screen flex items-center justify-center"><LoadingAnimation /></div>;

  return (
    <div className="fixed inset-0 top-16 flex flex-col lg:flex-row w-full bg-background overflow-hidden border-t z-0">
      
      {/* LEFT PANEL: Chat */}
      <div className={cn(
        "w-full lg:w-[40%] flex-col border-r bg-slate-50/50 overflow-hidden relative h-full transition-all duration-300",
        activeTab === 'chat' ? 'flex' : 'hidden lg:flex'
      )}>
        <div className="flex-shrink-0 py-4 px-6 border-b bg-white/80 backdrop-blur-md flex items-center justify-between min-h-[80px] z-20">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xs font-black tracking-tight uppercase text-slate-900">
                Vidhyaly AI Tutor
              </h2>
              {aiConfig && (
                <Badge variant="outline" className="hidden xs:flex text-[9px] h-5 border-slate-200 bg-white px-2">
                  {aiConfig.exists ? <ShieldCheck className="h-2.5 w-2.5 mr-1 text-green-600" /> : <Globe className="h-2.5 w-2.5 mr-1" />}
                  {aiConfig.exists ? 'Workspace' : 'Standard'}
                </Badge>
              )}
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">Active Mastery Protocol</p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setActiveTab('explorer')}
              className="lg:hidden h-8 px-3 rounded-lg border-primary/20 text-[10px] font-black uppercase tracking-tight text-primary hover:bg-primary/5"
            >
              <Layout className="h-3 w-3 mr-1.5" /> Map
            </Button>
            <Button variant="ghost" size="sm" asChild className="hover:bg-red-50 hover:text-red-600 font-bold text-[10px] uppercase h-8">
              <Link href="/"><LogOut className="h-3 w-3 mr-1.5" /> Exit</Link>
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 px-4 z-10" ref={scrollAreaRef}>
          <div className="space-y-6 py-6 min-h-full flex flex-col">
            {messages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-6">
                <div className="flex justify-center mb-8 h-32 items-center relative">
                  <div className="gooey-loader-container">
                    <div className="gooey-dot gooey-dot-1" />
                    <div className="gooey-dot gooey-dot-2" />
                    <div className="gooey-dot gooey-dot-3" />
                  </div>
                  <svg className="absolute hidden">
                    <filter id="gooey-filter">
                      <feGaussianBlur result="blur" stdDeviation="5" in="SourceGraphic" />
                      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7" mode="matrix" in="blur" />
                    </filter>
                  </svg>
                </div>
                <h3 className="font-black text-lg mb-2 text-slate-900 uppercase tracking-tighter">Conquer NEET Concepts</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed font-medium">
                  Type a concept you're struggling with. I'll provide a conversational breakdown and a visual map.
                </p>
              </div>
            )}
            
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                avatarIcon="👨‍🔬"
                userInitials={user?.displayName?.[0] || 'U'}
                onSpeak={(text) => {
                  window.speechSynthesis.cancel();
                  // Clean symbols like #$%!&*() for natural TTS
                  const cleanedText = text.replace(/[#$%\!&*()={}\[\]<>|\\\/_\-+*]/g, ' ');
                  const ut = new SpeechSynthesisUtterance(cleanedText);
                  window.speechSynthesis.speak(ut);
                }}
              />
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xl shadow-md">👨‍🔬</div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <section className="dots-container scale-50">
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                  </section>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex-shrink-0 p-4 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-20">
          <div className="flex gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleSendMessage(topic.query)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-50 hover:bg-[#8B5CF6] hover:text-white text-[10px] font-black uppercase tracking-tight transition-all border border-slate-200 shadow-sm active:scale-95"
              >
                {topic.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-end gap-2 pb-[safe-area-inset-bottom]">
            <div className="flex-1 relative">
                <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a NEET question..."
                className="w-full min-h-[44px] max-h-[120px] resize-none bg-slate-50 focus-visible:ring-[#8B5CF6] text-sm py-3 px-4 rounded-xl border-2 border-slate-100 shadow-inner"
                rows={1}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSendMessage())}
                disabled={isLoading}
                />
            </div>
            <div className="flex gap-2 pb-1">
              <Button 
                onClick={handleToggleListening} 
                variant={isListening ? "destructive" : "outline"} 
                size="icon" 
                disabled={isLoading}
                className="rounded-xl h-11 w-11 border-2 border-slate-100 shadow-sm"
              >
                {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={isLoading || !input.trim()}
                size="icon"
                className="rounded-xl h-11 w-11 bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-xl transition-all active:scale-95"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Hierarchical Mindmap */}
      <div className={cn(
        "flex-1 flex-col bg-slate-50 overflow-hidden relative h-full transition-all duration-300",
        activeTab === 'explorer' ? 'flex' : 'hidden lg:flex'
      )}>
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:24px_24px] z-0" />
        
        {/* Breadcrumb & Navigation Header */}
        <div className="flex-shrink-0 py-4 px-4 sm:px-6 border-b border-slate-200 flex items-center justify-between relative z-20 bg-white/60 backdrop-blur-lg min-h-[80px]">
          <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setActiveTab('chat')}
                className="lg:hidden h-8 w-8 hover:bg-slate-100 rounded-lg text-primary"
                title="Back to Chat"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleResetView}
                className="h-8 w-8 hover:bg-slate-100 rounded-lg text-slate-400"
                title="Return to main view"
              >
                <Home className="h-4 w-4" />
              </Button>
              {viewLevel > 1 && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleGoBack}
                  className="h-8 w-8 hover:bg-slate-100 rounded-lg text-slate-400"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="h-6 w-px bg-slate-200 mx-1 shrink-0" />
            <div className="flex items-center gap-1 sm:gap-2 overflow-hidden max-w-full">
                <span className={cn(
                  "text-[8px] sm:text-[10px] font-black uppercase tracking-widest transition-colors truncate",
                  viewLevel === 1 ? "text-primary" : "text-slate-400 cursor-pointer hover:text-primary"
                )} onClick={handleResetView}>
                  {currentMindmap?.central || "Root Concept"}
                </span>
                {viewLevel >= 2 && selectedBranch && (
                  <>
                    <ChevronRight className="h-3 w-3 text-slate-300 shrink-0" />
                    <span className={cn(
                      "text-[8px] sm:text-[10px] font-black uppercase tracking-widest transition-colors truncate",
                      viewLevel === 2 ? "text-[#8B5CF6]" : "text-slate-400 cursor-pointer hover:text-[#8B5CF6]"
                    )} onClick={() => setViewLevel(2)}>
                      {selectedBranch.title}
                    </span>
                  </>
                )}
                {viewLevel === 3 && selectedNode && (
                  <>
                    <ChevronRight className="h-3 w-3 text-slate-300 shrink-0" />
                    <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-[#06B6D4] truncate">
                      {selectedNode}
                    </span>
                  </>
                )}
            </div>
          </div>
          {currentMindmap && viewLevel === 1 && !isLoading && (
              <Badge className="hidden xs:flex bg-[#8B5CF6] text-white px-3 sm:px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-wider shadow-lg shadow-[#8B5CF6]/20 border-2 border-white/20">
                <Layers className="h-3 w-3 mr-1.5" /> Explorer
              </Badge>
          )}
        </div>

        {/* Dynamic Canvas Container */}
        <div className="flex-1 overflow-auto p-4 sm:p-10 relative z-10 custom-scrollbar">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center animate-in fade-in duration-500">
              <ConceptLoader />
            </div>
          ) : !currentMindmap ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-[#8B5CF6] blur-3xl opacity-20" />
                <BrainCircuit size={80} strokeWidth={1} className="relative text-slate-400" />
              </div>
              <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">Visualization Standby</p>
              <p className="text-[10px] mt-2 font-bold text-slate-400 uppercase">Initiate conversation to generate concept map</p>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto">
              
              {/* LEVEL 1: OVERVIEW */}
              {viewLevel === 1 && (
                <div className="animate-in fade-in zoom-in-95 duration-700">
                  <div className="flex justify-center mb-12 sm:mb-20 relative">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-[#8B5CF6] blur-2xl opacity-20" />
                        <div className="relative px-6 sm:px-10 py-4 sm:py-6 bg-[#8B5CF6] rounded-2xl text-lg sm:text-xl font-black shadow-2xl border-4 border-white text-white text-center min-w-[200px] sm:min-w-[260px] uppercase tracking-tight">
                            {currentMindmap.central}
                            <Zap className="absolute -top-3 -right-3 h-6 w-6 sm:h-8 sm:w-8 text-white bg-[#06B6D4] p-1.5 rounded-full border-4 border-white shadow-lg" />
                        </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-12 items-start pb-20">
                    {currentMindmap.branches.map((branch, idx) => (
                      <div 
                        key={idx} 
                        className="group relative cursor-pointer animate-in slide-in-from-bottom-4 duration-700" 
                        style={{ animationDelay: `${idx * 100}ms` }}
                        onClick={() => handleSelectBranch(branch)}
                      >
                        <div className="relative mb-4 sm:mb-6">
                          <div className="absolute -top-12 sm:-top-20 left-1/2 -translate-x-1/2 w-1 h-12 sm:h-20 bg-gradient-to-b from-[#8B5CF6]/30 to-[#1E40AF]/20" />
                          <div className="bg-[#1E40AF] group-hover:bg-[#8B5CF6] text-white p-3 sm:p-4 rounded-xl text-xs sm:text-sm font-black text-center border-4 border-white shadow-xl uppercase tracking-tight transition-colors">
                            {branch.title}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-2 opacity-100 sm:opacity-60 group-hover:opacity-100 transition-opacity">
                          {branch.nodes.slice(0, 3).map((node, nodeIdx) => (
                            <div key={nodeIdx} className="bg-white p-2.5 sm:p-3 rounded-xl text-[10px] text-slate-500 border-2 border-slate-100 text-center shadow-sm font-bold">
                              {node}
                            </div>
                          ))}
                          {branch.nodes.length > 3 && (
                            <div className="text-[9px] text-center font-black text-slate-400 uppercase">+{branch.nodes.length - 3} more concepts</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LEVEL 2: BRANCH FOCUS */}
              {viewLevel === 2 && selectedBranch && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="text-center mb-8 sm:mb-16">
                    <div className="inline-flex items-center gap-3 bg-[#1E40AF]/5 px-4 sm:px-6 py-2 sm:py-3 rounded-2xl border-2 border-[#1E40AF]/10 mb-4">
                      <ConceptIcon title={selectedBranch.title} className="h-5 w-5 sm:h-6 sm:w-6 text-[#1E40AF]" />
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tighter">{selectedBranch.title}</h3>
                    </div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground font-medium max-w-sm mx-auto uppercase tracking-widest">Select a sub-topic to see detailed visual mechanics</p>
                  </div>

                  <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
                    {selectedBranch.nodes.map((node, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleSelectNode(node)}
                        className="group bg-white p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-2 border-slate-100 shadow-sm hover:shadow-xl hover:border-[#06B6D4] transition-all cursor-pointer transform hover:-translate-y-1"
                      >
                        <div className="h-10 w-10 sm:h-12 sm:w-12 bg-slate-50 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-[#06B6D4]/10 transition-colors">
                          <ConceptIcon title={node} className="h-5 w-5 sm:h-6 sm:w-6 text-slate-400 group-hover:text-[#06B6D4]" />
                        </div>
                        <h4 className="text-xs sm:text-sm font-black text-slate-800 uppercase leading-tight mb-2">{node}</h4>
                        <div className="flex items-center gap-1.5 mt-auto">
                          <span className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-[#06B6D4]">Explore Mechanics</span>
                          <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-[#06B6D4]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LEVEL 3: DETAIL VISUALIZATION */}
              {viewLevel === 3 && selectedNode && (
                <div className="animate-in fade-in zoom-in-95 duration-500 max-w-3xl mx-auto">
                  <div className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-8 md:p-12 shadow-soft border-2 border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 sm:p-8 opacity-[0.03]">
                      <Sparkles className="h-16 w-16 sm:h-32 w-32" />
                    </div>
                    
                    <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
                      <div className="p-3 sm:p-4 bg-[#06B6D4]/10 rounded-2xl sm:rounded-3xl">
                        <ConceptIcon title={selectedNode} className="h-6 w-6 sm:h-8 sm:w-8 text-[#06B6D4]" />
                      </div>
                      <div>
                        <h3 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">{selectedNode}</h3>
                        <p className="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Deep mechanics visualization</p>
                      </div>
                    </div>

                    <div className="mb-8 sm:mb-12">
                      <ProcessVisualization node={selectedNode} />
                    </div>

                    <div className="bg-slate-50 rounded-[1.5rem] sm:rounded-3xl p-4 sm:p-6 border-2 border-dashed border-slate-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Info className="h-4 w-4 text-[#8B5CF6]" />
                        <span className="text-[8px] sm:text-[10px] font-black uppercase text-[#8B5CF6]">Key Insight</span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed italic">
                        "The {selectedNode} is a critical component of {selectedBranch?.title || 'this system'}. 
                        Understanding its specific behavior is essential for mastering {currentMindmap.central}."
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
