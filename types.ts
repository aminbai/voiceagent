export interface CallLog {
  id: string;
  caller: string;
  type: 'Inbound' | 'Outbound';
  status: 'Completed' | 'Missed' | 'Voicemail' | 'Failed';
  duration: string;
  date: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  transcriptSnippet: string;
  recordingUrl?: string;
}

export interface TwilioConfig {
  connected: boolean;
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

export interface SalesforceConfig {
  connected: boolean;
  clientId: string;
  clientSecret: string;
  instanceUrl: string;
}

export interface WebhookConfig {
  connected: boolean;
  url: string;
  secret: string;
  events: string[]; // e.g., ['call.completed', 'lead.created']
}

export interface AgentConfig {
  name: string;
  language: string;
  voice: string;
  useCase: 'Support' | 'Sales' | 'Booking' | 'Survey';
  systemInstruction: string;
  verbosity: number;
  empathy: 'Low' | 'Medium' | 'High';
  confidence: number;
  speechRate: number;
  integrations: {
    twilio: TwilioConfig;
    salesforce: SalesforceConfig;
    webhook: WebhookConfig;
  };
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  lastContacted: string;
  status: 'Lead' | 'Customer' | 'Inactive';
}

export enum ConnectionState {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error'
}

export interface ChartData {
  name: string;
  value: number;
}