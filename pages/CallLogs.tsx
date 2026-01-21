import React, { useState } from 'react';
import { CallLog } from '../types';
import { Play, FileText, MoreVertical, PhoneIncoming, PhoneOutgoing, Pause, Filter, Download, Search } from 'lucide-react';
import { audioDb } from '../utils/db';

interface CallLogsProps {
  logs: CallLog[];
}

export const CallLogs: React.FC<CallLogsProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [typeFilter, setTypeFilter] = useState<string>('All Types');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.caller.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.transcriptSnippet.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All Status' || log.status === statusFilter;
    const matchesType = typeFilter === 'All Types' || log.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const handlePlay = async (id: string, url?: string) => {
    if (playingId === id && audioElement) {
      audioElement.pause();
      setPlayingId(null);
      return;
    }

    if (audioElement) {
      audioElement.pause();
    }

    let playUrl = url;

    // If url is marked as 'indexed_db_available', fetch from DB
    if (url === 'indexed_db_available') {
        const blob = await audioDb.getRecording(id);
        if (blob) {
            playUrl = URL.createObjectURL(blob);
        } else {
            alert("Audio file not found in local storage.");
            return;
        }
    }

    if (!playUrl) {
      alert("No recording available for this call.");
      return;
    }

    const audio = new Audio(playUrl);
    audio.play();
    audio.onended = () => {
        setPlayingId(null);
        // Clean up object URL to prevent memory leaks if it came from blob
        if (url === 'indexed_db_available') {
            URL.revokeObjectURL(playUrl!);
        }
    };
    setAudioElement(audio);
    setPlayingId(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Call Logs</h1>
           <p className="text-slate-400 text-sm">Review call history, recordings, and transcripts.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search logs..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full sm:w-64 bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
             />
           </div>
           
           <div className="flex gap-2">
             <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
             >
                <option>All Status</option>
                <option>Completed</option>
                <option>Missed</option>
                <option>Voicemail</option>
                <option>Failed</option>
             </select>

             <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
             >
                <option>All Types</option>
                <option>Inbound</option>
                <option>Outbound</option>
             </select>

             <button className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
               <Download className="w-4 h-4" />
               <span className="hidden sm:inline">Export</span>
             </button>
           </div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700">
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Caller / Number</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Duration</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Sentiment</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filteredLogs.length > 0 ? filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-700/30 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full ${log.type === 'Inbound' ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                        {log.type === 'Inbound' 
                          ? <PhoneIncoming className="w-3.5 h-3.5 text-green-400" /> 
                          : <PhoneOutgoing className="w-3.5 h-3.5 text-blue-400" />
                        }
                      </div>
                      <span className="text-sm text-slate-300 font-medium">{log.type}</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-sm text-white">{log.caller}</td>
                  <td className="p-4">
                     <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                       log.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                       log.status === 'Missed' || log.status === 'Failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                       'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                     }`}>
                       {log.status}
                     </span>
                  </td>
                  <td className="p-4 text-sm text-slate-300">{log.duration}</td>
                  <td className="p-4 text-sm text-slate-400">{log.date}</td>
                  <td className="p-4">
                     <div className={`flex items-center gap-1.5 text-xs font-medium ${
                       log.sentiment === 'Positive' ? 'text-green-400' :
                       log.sentiment === 'Negative' ? 'text-red-400' : 'text-slate-400'
                     }`}>
                       <div className={`w-1.5 h-1.5 rounded-full ${
                          log.sentiment === 'Positive' ? 'bg-green-400' :
                          log.sentiment === 'Negative' ? 'bg-red-400' : 'bg-slate-400'
                       }`}></div>
                       {log.sentiment}
                     </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handlePlay(log.id, log.recordingUrl)}
                        disabled={!log.recordingUrl}
                        className={`p-2 rounded-lg transition-colors ${
                            playingId === log.id 
                            ? 'bg-green-500/20 text-green-400' 
                            : log.recordingUrl ? 'hover:bg-slate-700 text-slate-400 hover:text-white' : 'text-slate-700 cursor-not-allowed'
                        }`}
                        title={!log.recordingUrl ? "No Recording" : playingId === log.id ? "Pause" : "Play Recording"}
                      >
                        {playingId === log.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors" title="View Transcript">
                        <FileText className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No logs found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};