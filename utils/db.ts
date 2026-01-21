import { AgentConfig, Contact, CallLog } from '../types';

const STORAGE_KEYS = {
  CONFIG: 'voiceflow_config',
  CONTACTS: 'voiceflow_contacts',
  LOGS: 'voiceflow_logs',
};

const DB_NAME = 'VoiceFlowDB';
const DB_VERSION = 1;
const STORE_RECORDINGS = 'recordings';

const DEFAULT_CONFIG: AgentConfig = {
  name: 'VoiceFlow Assistant',
  language: 'English/Bangla',
  voice: 'Puck',
  useCase: 'Support',
  systemInstruction: 'You are VoiceFlow, an advanced AI support agent. Speak naturally, be polite and empathetic. Support English and Bengali.',
  verbosity: 50,
  empathy: 'High',
  confidence: 0.7,
  speechRate: 1.0,
  integrations: {
    twilio: { connected: false, accountSid: '', authToken: '', phoneNumber: '' },
    salesforce: { connected: false, clientId: '', clientSecret: '', instanceUrl: '' },
    webhook: { connected: false, url: '', secret: '', events: ['call.completed'] }
  }
};

const initialContacts: Contact[] = [
  { id: '1', name: 'Sarah Miller', phone: '+1 (555) 123-4567', email: 'sarah.m@example.com', role: 'CTO, TechCorp', lastContacted: 'Oct 24, 2023', status: 'Customer' },
  { id: '2', name: 'James Chen', phone: '+1 (555) 987-6543', email: 'j.chen@startup.io', role: 'Founder', lastContacted: 'Oct 22, 2023', status: 'Lead' },
  { id: '3', name: 'Rahim Ahmed', phone: '+880 1711-000000', email: 'rahim@dhaka.bd', role: 'Manager', lastContacted: 'Oct 23, 2023', status: 'Lead' },
];

export const audioDb = {
  open: (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_RECORDINGS)) {
          db.createObjectStore(STORE_RECORDINGS);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  saveRecording: async (id: string, blob: Blob) => {
    try {
      const db = await audioDb.open();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_RECORDINGS, 'readwrite');
        const store = tx.objectStore(STORE_RECORDINGS);
        store.put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error("Failed to save recording to DB", e);
    }
  },
  getRecording: async (id: string): Promise<Blob | undefined> => {
    try {
      const db = await audioDb.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_RECORDINGS, 'readonly');
        const store = tx.objectStore(STORE_RECORDINGS);
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error("Failed to get recording from DB", e);
      return undefined;
    }
  }
};

export const db = {
  // --- Config ---
  getConfig: (): AgentConfig => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
      return data ? { ...DEFAULT_CONFIG, ...JSON.parse(data) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  },
  saveConfig: (config: AgentConfig) => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  },

  // --- Contacts ---
  getContacts: (): Contact[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CONTACTS);
    return data ? JSON.parse(data) : initialContacts;
  },
  saveContacts: (contacts: Contact[]) => {
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  },

  // --- Logs ---
  getLogs: (initial: CallLog[]): CallLog[] => {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : initial;
  },
  saveLogs: (logs: CallLog[]) => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }
};