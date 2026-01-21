import React from 'react';
import { Database, Server, Smartphone, Globe, Cloud, Shield, Cpu, MessageSquare, Sliders, Layers } from 'lucide-react';

export const Architecture: React.FC = () => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <div className="flex justify-between items-end border-b border-slate-700 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">System Architecture</h1>
          <p className="text-slate-400">Technical design showing the VoiceFlow AI infrastructure and customization layers.</p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-sm text-green-400 bg-green-900/20 px-3 py-1.5 rounded-full border border-green-900/50">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
           All Systems Operational
        </div>
      </div>

      {/* Diagram Representation */}
      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Server className="w-96 h-96 text-blue-500" />
        </div>
        
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* Client Layer */}
          <div className="space-y-4">
            <h3 className="text-blue-400 font-bold uppercase tracking-wider text-xs flex items-center gap-2 border-b border-blue-500/30 pb-2">
              <Globe className="w-4 h-4" /> Client Layer
            </h3>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 flex flex-col gap-2 hover:border-blue-500/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded text-slate-300"><Smartphone className="w-5 h-5" /></div>
                <div>
                    <div className="font-semibold text-white text-sm">Telephony Gateway</div>
                    <div className="text-[10px] text-slate-500 font-mono">Twilio / SIP / WebRTC</div>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 flex flex-col gap-2 hover:border-blue-500/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded text-slate-300"><Layers className="w-5 h-5" /></div>
                <div>
                    <div className="font-semibold text-white text-sm">Agent Console</div>
                    <div className="text-[10px] text-slate-500 font-mono">React + Socket.io</div>
                </div>
              </div>
            </div>
          </div>

          {/* Orchestration Layer */}
          <div className="space-y-4">
            <h3 className="text-purple-400 font-bold uppercase tracking-wider text-xs flex items-center gap-2 border-b border-purple-500/30 pb-2">
              <Cpu className="w-4 h-4" /> Orchestration
            </h3>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 space-y-3 ring-1 ring-purple-500/20">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                 <span className="font-bold text-white text-sm">Session Manager</span>
               </div>
               <div className="text-xs text-slate-400 pl-4 border-l-2 border-slate-800">
                  Handles connection state, audio buffering, and latency optimization.
               </div>
            </div>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 space-y-3">
               <div className="flex items-center gap-2">
                 <Sliders className="w-4 h-4 text-orange-400" />
                 <span className="font-bold text-white text-sm">Persona Engine</span>
               </div>
               <div className="text-xs text-slate-400">
                  Injects system instructions (Tone, Speed, Empathy) into the AI context dynamically.
               </div>
            </div>
          </div>

          {/* AI Core */}
          <div className="space-y-4">
            <h3 className="text-indigo-400 font-bold uppercase tracking-wider text-xs flex items-center gap-2 border-b border-indigo-500/30 pb-2">
              <MessageSquare className="w-4 h-4" /> Intelligence
            </h3>
            <div className="h-full bg-gradient-to-b from-indigo-900/40 to-purple-900/40 p-4 rounded-lg border border-indigo-500/30 flex flex-col justify-center items-center text-center gap-4">
              <div className="p-4 bg-indigo-500/20 rounded-full animate-pulse">
                <MessageSquare className="w-8 h-8 text-indigo-300" />
              </div>
              <div>
                <div className="font-bold text-white">Gemini Live API</div>
                <div className="text-xs text-indigo-200 mt-1">Multimodal (Audio+Text)</div>
                <div className="text-[10px] text-indigo-300/70 mt-2 font-mono">gemini-2.5-flash-native-audio</div>
              </div>
            </div>
          </div>

          {/* Data Persistence */}
          <div className="space-y-4">
            <h3 className="text-green-400 font-bold uppercase tracking-wider text-xs flex items-center gap-2 border-b border-green-500/30 pb-2">
              <Database className="w-4 h-4" /> Persistence
            </h3>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 flex items-center gap-3">
              <Database className="w-5 h-5 text-green-500" />
              <div>
                <div className="font-semibold text-white text-sm">PostgreSQL</div>
                <div className="text-[10px] text-slate-500">Structured Data</div>
              </div>
            </div>
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-lg border border-slate-700 flex items-center gap-3">
              <Cloud className="w-5 h-5 text-sky-500" />
              <div>
                <div className="font-semibold text-white text-sm">Object Storage</div>
                <div className="text-[10px] text-slate-500">Call Recordings</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
           <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
             <Database className="w-5 h-5 text-slate-400" /> Data Models
           </h3>
           <pre className="bg-slate-950 p-4 rounded-lg text-xs font-mono text-green-400 overflow-x-auto border border-slate-900">
{`// Agent Configuration
model AgentConfig {
  id              UUID @pk
  voiceId         String    // e.g., "Puck", "Kore"
  empathyLevel    Enum      // Low, Medium, High
  speechRate      Float     // 0.5x to 2.0x
  systemPrompt    String    // Custom instructions
}

model CallLog {
  id              UUID @pk
  transcript      JSONB
  sentimentScore  Float
  recordingUrl    String?
}`}
           </pre>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
           <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
             <Shield className="w-5 h-5 text-slate-400" /> Security & Privacy
           </h3>
           <div className="grid grid-cols-1 gap-3">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex items-start gap-3">
                <div className="mt-1 w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></div>
                <div>
                   <div className="text-sm font-semibold text-white">Ephemeral Audio Processing</div>
                   <div className="text-xs text-slate-500">Audio streams are processed in memory and not stored unless recording is explicitly enabled.</div>
                </div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex items-start gap-3">
                <div className="mt-1 w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></div>
                <div>
                   <div className="text-sm font-semibold text-white">Role-Based Access Control (RBAC)</div>
                   <div className="text-xs text-slate-500">Strict separation between Admin (Configuration) and Agent (Console) roles.</div>
                </div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex items-start gap-3">
                <div className="mt-1 w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></div>
                <div>
                   <div className="text-sm font-semibold text-white">Encrypted Transport</div>
                   <div className="text-xs text-slate-500">All WebSocket and API traffic is secured via TLS 1.3.</div>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};