import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Phone, PhoneOff, Settings2, Activity, UserCheck, AlertCircle, Key, Timer, Gauge, HeartPulse, Disc } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { pcmToGeminiInputBlob, base64ToAudioBuffer } from '../utils/audioUtils';
import { AgentConfig, ConnectionState, CallLog } from '../types';
import { audioDb } from '../utils/db';

interface LiveAgentConsoleProps {
  onCallComplete?: (log: CallLog) => void;
  globalConfig: AgentConfig;
}

export const LiveAgentConsole: React.FC<LiveAgentConsoleProps> = ({ onCallComplete, globalConfig }) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [transcripts, setTranscripts] = useState<{role: 'user'|'agent', text: string}[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  
  // Real-time Metrics
  const [callDuration, setCallDuration] = useState(0);
  const [sentiment, setSentiment] = useState<'Positive'|'Neutral'|'Negative'>('Neutral');
  const [confidence, setConfidence] = useState(100);

  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const processingNodeRef = useRef<ScriptProcessorNode | null>(null);
  const isMicOnRef = useRef(isMicOn);
  
  // Recording Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  // Local Config
  const [localConfig, setLocalConfig] = useState<AgentConfig>(globalConfig);

  useEffect(() => {
    setLocalConfig(prev => ({ ...prev, ...globalConfig }));
  }, [globalConfig]);

  useEffect(() => {
    const checkKey = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio?.hasSelectedApiKey) {
        const hasKey = await aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        setHasApiKey(!!process.env.API_KEY);
      }
    };
    checkKey();
  }, []);

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  useEffect(() => {
    return () => disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (connectionState === ConnectionState.CONNECTED) {
      timerIntervalRef.current = window.setInterval(() => {
        setCallDuration(prev => prev + 1);
        if (Math.random() > 0.8) {
           setConfidence(prev => Math.max(70, Math.min(100, prev + (Math.random() * 10 - 5))));
        }
        if (Math.random() > 0.95) {
           const sentiments: ('Positive'|'Neutral'|'Negative')[] = ['Positive', 'Neutral', 'Negative'];
           setSentiment(sentiments[Math.floor(Math.random() * sentiments.length)]);
        }
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [connectionState, confidence, localConfig.confidence]);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const disconnect = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop(); 
    } else if (connectionState === ConnectionState.CONNECTED) {
       finishCallLog(null);
    }
    
    setIsRecording(false);
    sessionRef.current = null;
    
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== 'closed') audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
    }
    
    if (processingNodeRef.current) {
      processingNodeRef.current.disconnect();
      processingNodeRef.current = null;
    }

    audioSourcesRef.current.forEach(s => { try { s.stop(); } catch(e){} });
    audioSourcesRef.current.clear();
    
    setConnectionState(ConnectionState.DISCONNECTED);
    setTranscripts(prev => {
        if (prev.length > 0 && prev[prev.length-1].text !== '[Call Ended]') {
             return [...prev, { role: 'agent', text: '[Call Ended]' }];
        }
        return prev;
    });
  }, [connectionState]); 

  const finishCallLog = (recordingBlob: Blob | null) => {
      if (!onCallComplete) return;

      const logId = Date.now().toString();
      
      // Save recording to IndexedDB if it exists
      if (recordingBlob) {
        audioDb.saveRecording(logId, recordingBlob);
      }

      const lastTranscript = transcripts.map(t => t.text).join(' ').slice(0, 50) + "...";
      
      const newLog: CallLog = {
          id: logId,
          caller: 'Unknown User',
          type: 'Inbound',
          status: 'Completed',
          duration: formatDuration(callDuration),
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sentiment: sentiment,
          transcriptSnippet: lastTranscript || "No transcript",
          recordingUrl: recordingBlob ? 'indexed_db_available' : undefined // Marker to check DB
      };
      onCallComplete(newLog);
  };

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio?.openSelectKey) {
      await aistudio.openSelectKey();
      setHasApiKey(true);
      setError(null);
    }
  };

  const handleHandover = () => {
    if (connectionState !== ConnectionState.CONNECTED) return;
    setTranscripts(prev => [...prev, { role: 'agent', text: '[SYSTEM] Initiating handover protocol...' }]);
    setTimeout(() => {
        setTranscripts(prev => [...prev, { role: 'agent', text: '[SYSTEM] Context transferred. Connecting to Tier 2 Support Agent...' }]);
    }, 1000);
  };

  const toggleRecording = () => {
     if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') return;

     if (isRecording) {
         mediaRecorderRef.current.pause();
     } else {
         mediaRecorderRef.current.resume();
     }
     setIsRecording(!isRecording);
  };

  const connectToGemini = async () => {
    setError(null);
    setConnectionState(ConnectionState.CONNECTING);
    setCallDuration(0);
    setConfidence(100);
    setSentiment('Neutral');
    recordedChunksRef.current = [];
    setIsRecording(false);
    
    try {
      const aistudio = (window as any).aistudio;
      if (aistudio?.hasSelectedApiKey) {
        const hasKey = await aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await aistudio.openSelectKey();
            setHasApiKey(true);
        }
      }
      if (!process.env.API_KEY) throw new Error("API Key not found.");

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 24000 });
      audioContextRef.current = ctx;

      const inputAnalyser = ctx.createAnalyser();
      inputAnalyser.fftSize = 256;
      inputAnalyserRef.current = inputAnalyser;
      const outputAnalyser = ctx.createAnalyser();
      outputAnalyser.fftSize = 256;
      outputAnalyserRef.current = outputAnalyser;
      
      const recDest = ctx.createMediaStreamDestination();
      recordingDestinationRef.current = recDest;
      const mediaRecorder = new MediaRecorder(recDest.stream);
      mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
          finishCallLog(blob);
      };
      
      mediaRecorder.start();
      mediaRecorder.pause(); 
      mediaRecorderRef.current = mediaRecorder;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } });
      audioStreamRef.current = stream;

      const micSourceForRecord = ctx.createMediaStreamSource(stream);
      micSourceForRecord.connect(recDest);

      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const micSource = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processingNodeRef.current = processor;
      
      const vizSource = inputCtx.createMediaStreamSource(stream);
      const vizAnalyser = inputCtx.createAnalyser();
      vizAnalyser.fftSize = 256;
      inputAnalyserRef.current = vizAnalyser;
      vizSource.connect(vizAnalyser);

      const behaviorInstruction = `
        Behavior Settings:
        - Verbosity Level (0-100): ${localConfig.verbosity}.
        - Empathy Level: ${localConfig.empathy}.
        - Speaking Rate: ${localConfig.speechRate}x normal speed.
      `;
      const fullSystemInstruction = `${localConfig.systemInstruction}\n${behaviorInstruction}`;

      const configObj = {
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: localConfig.voice } } },
          systemInstruction: fullSystemInstruction,
        },
      };

      const sessionPromise = ai.live.connect({
        ...configObj,
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Connected");
            setConnectionState(ConnectionState.CONNECTED);
            setTranscripts(prev => [...prev, { role: 'agent', text: '[Call Connected]' }]);
            
            processor.onaudioprocess = (e) => {
              if (!isMicOnRef.current) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = pcmToGeminiInputBlob(inputData);
              sessionPromise.then(session => { try { session.sendRealtimeInput({ media: pcmBlob }); } catch(err){} });
            };
            micSource.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const serverContent = msg.serverContent;
            if (serverContent?.modelTurn?.parts?.[0]?.text) {
                 setTranscripts(prev => {
                    const last = prev[prev.length - 1];
                    if (last && last.role === 'agent' && last.text !== '[Call Connected]' && !last.text.includes('[SYSTEM]')) {
                        return [...prev.slice(0, -1), { role: 'agent', text: last.text + serverContent.modelTurn.parts[0].text }];
                    }
                    return [...prev, { role: 'agent', text: serverContent.modelTurn.parts[0].text }];
                 });
            }
            const audioData = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const ctx = audioContextRef.current;
              if (ctx.state === 'suspended') await ctx.resume();
              const buffer = await base64ToAudioBuffer(audioData, ctx);
              if (nextStartTimeRef.current < ctx.currentTime) nextStartTimeRef.current = ctx.currentTime;
              
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              
              source.connect(outputAnalyser); 
              outputAnalyser.connect(ctx.destination);
              source.connect(recDest);

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              audioSourcesRef.current.add(source);
              source.onended = () => { audioSourcesRef.current.delete(source); };
            }
            if (serverContent?.interrupted) {
               audioSourcesRef.current.forEach(source => source.stop());
               audioSourcesRef.current.clear();
               nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
             console.log("Gemini Live Closed");
          },
          onerror: (err) => {
            console.error("Gemini Live Error", err);
            setError(err.message.includes("Requested entity was not found") ? "Invalid Key" : "Connection Error");
            disconnect();
          }
        }
      });
      sessionRef.current = sessionPromise;
    } catch (e: any) {
      setError(e.message);
      setConnectionState(ConnectionState.ERROR);
    }
  };

  const toggleCall = () => {
    if (connectionState === ConnectionState.CONNECTED || connectionState === ConnectionState.CONNECTING) {
      disconnect();
    } else {
      connectToGemini();
    }
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex gap-6">
      <div className="flex-1 flex flex-col space-y-6">
        {/* Header */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <Activity className={`w-5 h-5 ${connectionState === ConnectionState.CONNECTED ? 'text-green-400' : 'text-slate-400'}`} />
              Live Agent Console
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Connected to: <span className="text-blue-400 font-mono">gemini-2.5-flash-native-audio</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
             <div className={`mr-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
               connectionState === ConnectionState.CONNECTED ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 
               connectionState === ConnectionState.CONNECTING ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
               'bg-slate-700 text-slate-400 border border-slate-600'
             }`}>
               {connectionState}
             </div>
             
             {/* Record Button */}
             <button
                onClick={toggleRecording}
                disabled={connectionState !== ConnectionState.CONNECTED}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium border transition-all disabled:opacity-50 disabled:cursor-not-allowed
                  ${isRecording 
                    ? 'bg-red-500/10 border-red-500/50 text-red-400 hover:bg-red-500/20' 
                    : 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600'
                  }`}
                title="Toggle Recording"
             >
                <Disc className={`w-5 h-5 ${isRecording ? 'animate-pulse text-red-500' : ''}`} />
                <span className="hidden lg:inline">{isRecording ? 'Recording' : 'Record'}</span>
             </button>

             <button
                onClick={handleHandover}
                disabled={connectionState !== ConnectionState.CONNECTED}
                className="flex items-center gap-2 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium border border-slate-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
             >
                <UserCheck className="w-5 h-5" />
                <span className="hidden lg:inline">Transfer</span>
             </button>
             
             {(!hasApiKey || error?.includes("API Key")) && (window as any).aistudio?.openSelectKey ? (
                <button onClick={handleSelectKey} className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold shadow-lg transition-all bg-purple-600 hover:bg-purple-700 text-white">
                   <Key className="w-5 h-5" /> API Key
                </button>
             ) : (
                <button
                  onClick={toggleCall}
                  disabled={connectionState === ConnectionState.CONNECTING}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold shadow-lg transition-all ${
                    connectionState === ConnectionState.CONNECTED ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
                  } ${connectionState === ConnectionState.CONNECTING ? 'opacity-50' : ''}`}
                >
                  {connectionState === ConnectionState.CONNECTED ? <><PhoneOff className="w-5 h-5" /> End Call</> : <><Phone className="w-5 h-5" /> Start Call</>}
                </button>
             )}
          </div>
        </div>

        {/* Live Metrics Panel */}
        {connectionState === ConnectionState.CONNECTED && (
          <div className="grid grid-cols-3 gap-4">
             <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Duration</p>
                  <p className="text-xl font-mono text-white mt-1">{formatDuration(callDuration)}</p>
                </div>
                <Timer className="w-8 h-8 text-blue-500/20" />
             </div>
             <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Sentiment</p>
                  <p className={`text-xl font-bold mt-1 ${
                      sentiment === 'Positive' ? 'text-green-400' : sentiment === 'Negative' ? 'text-red-400' : 'text-yellow-400'
                  }`}>{sentiment}</p>
                </div>
                <HeartPulse className="w-8 h-8 text-pink-500/20" />
             </div>
             <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Confidence</p>
                  <p className={`text-xl font-bold mt-1 ${
                      confidence < (localConfig.confidence * 100) ? 'text-red-400 animate-pulse' : 'text-white'
                  }`}>{Math.round(confidence)}%</p>
                </div>
                <Gauge className="w-8 h-8 text-green-500/20" />
             </div>
          </div>
        )}

        {/* Main Visualizer Area */}
        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden flex flex-col">
           <div className="flex-1 flex flex-col justify-center items-center p-12 space-y-8">
              <div className="w-full max-w-2xl text-center space-y-2">
                 <p className="text-blue-400 font-medium text-sm uppercase tracking-widest">Agent Voice Output</p>
                 <div className="h-24 bg-slate-800/50 rounded-lg border border-slate-700/50 p-2 shadow-inner">
                    <AudioVisualizer analyser={outputAnalyserRef.current} isActive={connectionState === ConnectionState.CONNECTED} color="#60a5fa" />
                 </div>
              </div>
              <div className="w-full max-w-2xl text-center space-y-2">
                 <p className="text-emerald-400 font-medium text-sm uppercase tracking-widest">User Microphone Input</p>
                 <div className="h-24 bg-slate-800/50 rounded-lg border border-slate-700/50 p-2 shadow-inner">
                    <AudioVisualizer analyser={inputAnalyserRef.current} isActive={connectionState === ConnectionState.CONNECTED && isMicOn} color="#34d399" />
                 </div>
              </div>
           </div>
           <div className="h-20 bg-slate-800 border-t border-slate-700 flex items-center justify-center gap-6">
              <button onClick={() => setIsMicOn(!isMicOn)} className={`p-4 rounded-full border ${isMicOn ? 'bg-slate-700 border-slate-600 text-white' : 'bg-red-500/20 border-red-500 text-red-500'}`}>
                {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
              </button>
           </div>
           {error && (
             <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 max-w-md text-center">
               <AlertCircle className="w-4 h-4 flex-shrink-0" /> <span className="text-sm">{error}</span>
             </div>
           )}
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-96 flex flex-col space-y-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 space-y-4">
           <h3 className="text-lg font-semibold text-white flex items-center gap-2">
             <Settings2 className="w-5 h-5 text-blue-400" /> Agent Configuration
           </h3>
           <div className="space-y-3">
             <div>
               <label className="text-xs text-slate-400 uppercase font-bold">Use Case</label>
               <select className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" value={localConfig.useCase} onChange={(e) => setLocalConfig({...localConfig, useCase: e.target.value as any})}>
                 <option value="Support">Customer Support</option>
                 <option value="Sales">Sales Representative</option>
                 <option value="Booking">Appointment Booking</option>
               </select>
             </div>
             <div>
               <label className="text-xs text-slate-400 uppercase font-bold">Voice Personality</label>
               <select className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" value={localConfig.voice} onChange={(e) => setLocalConfig({...localConfig, voice: e.target.value})}>
                 <option value="Puck">Puck (Energetic)</option>
                 <option value="Kore">Kore (Calm)</option>
                 <option value="Fenrir">Fenrir (Deep)</option>
                 <option value="Zephyr">Zephyr (Soft)</option>
               </select>
             </div>
           </div>
        </div>
        <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 flex flex-col overflow-hidden">
           <div className="p-4 border-b border-slate-700 bg-slate-800/50"><h3 className="text-sm font-semibold text-white uppercase tracking-wider">Live Transcript</h3></div>
           <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {transcripts.length === 0 && <div className="text-center text-slate-500 mt-10 text-sm">Waiting for call to start...</div>}
              {transcripts.map((t, i) => (
                <div key={i} className={`flex ${t.role === 'agent' ? 'justify-start' : 'justify-end'}`}>
                   <div className={`max-w-[85%] p-3 rounded-xl text-sm ${t.role === 'agent' ? (t.text.includes('[SYSTEM]') ? 'bg-orange-500/20 text-orange-200 border border-orange-500/30 rounded-tl-none font-mono text-xs' : 'bg-slate-700 text-white rounded-tl-none') : 'bg-blue-600 text-white rounded-tr-none'}`}>
                     {t.text}
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};