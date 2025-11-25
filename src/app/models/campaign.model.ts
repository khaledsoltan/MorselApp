export interface CampaignProgress {
  selectedContacts: number;
  sent: number;
  delivered: number;
  failed: number;
  pending: number;
  remaining: number;
  inProgress: number;
  successRate: number;
  estimatedTime: string;
  speed: number;
}

export interface CampaignMessage {
  maleMessage: string;
  femaleMessage: string;
  attachments: Attachment[];
}

export interface Attachment {
  id: number;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export type CampaignStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimingSettings {
  messageDelayMin: number;
  messageDelayMax: number;
  randomBreaksEnabled: boolean;
  messagesCountMin: number;
  messagesCountMax: number;
  breakDurationMin: number;
  breakDurationMax: number;
  decimalRandomEnabled: boolean;
  precision: number;
}
