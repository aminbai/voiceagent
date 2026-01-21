import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardHome } from './pages/DashboardHome';
import { LiveAgentConsole } from './pages/LiveAgentConsole';
import { CallLogs } from './pages/CallLogs';
import { Contacts } from './pages/Contacts';
import { Architecture } from './pages/Architecture';
import { Settings } from './pages/Settings';
import { CallLog, AgentConfig, Contact } from './types';
import { db } from './utils/db';

const initialLogsFallback: CallLog[] = [
  { id: '1', caller: '+1 (555) 123-4567', type: 'Inbound', status: 'Completed', duration: '4m 32s', date: 'Oct 24, 10:30 AM', sentiment: 'Positive', transcriptSnippet: "Thank you for helping me with the refund..." },
  { id: '2', caller: '+1 (555) 987-6543', type: 'Outbound', status: 'Voicemail', duration: '0m 45s', date: 'Oct 24, 11:15 AM', sentiment: 'Neutral', transcriptSnippet: "Hi, this is VoiceFlow calling regarding..." },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Load initial state from DB
  const [callLogs, setCallLogs] = useState<CallLog[]>(() => db.getLogs(initialLogsFallback));
  const [agentConfig, setAgentConfig] = useState<AgentConfig>(() => db.getConfig());
  const [contacts, setContacts] = useState<Contact[]>(() => db.getContacts());

  // Save changes to DB whenever state updates
  useEffect(() => {
    db.saveLogs(callLogs);
  }, [callLogs]);

  const handleCallComplete = (newLog: CallLog) => {
    setCallLogs(prev => [newLog, ...prev]);
  };

  const handleConfigUpdate = (newConfig: AgentConfig) => {
    setAgentConfig(newConfig);
    db.saveConfig(newConfig);
  };

  const handleContactsUpdate = (newContacts: Contact[]) => {
    setContacts(newContacts);
    db.saveContacts(newContacts);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome />;
      case 'live-agent':
        return <LiveAgentConsole onCallComplete={handleCallComplete} globalConfig={agentConfig} />;
      case 'calls':
        return <CallLogs logs={callLogs} />;
      case 'contacts':
        return <Contacts contacts={contacts} onUpdate={handleContactsUpdate} />;
      case 'architecture':
        return <Architecture />;
      case 'settings':
        return <Settings config={agentConfig} onSave={handleConfigUpdate} />;
      default:
        return (
          <div className="flex items-center justify-center h-full text-slate-500">
            Feature coming soon...
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-200 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64">
        {/* Top Header */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-end px-8">
           <div className="flex items-center space-x-4">
             <div className="text-right">
               <div className="text-xs font-semibold text-green-500 bg-green-500/10 px-2 py-1 rounded">SYSTEM ONLINE</div>
             </div>
           </div>
        </header>

        <div className="p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;