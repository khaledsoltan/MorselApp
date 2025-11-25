export interface Contact {
  id: number;
  arabicName: string;
  englishName: string;
  number: string;
  gender: 'M' | 'F' | 'U';
  status: ContactStatus;
  selected?: boolean;
}

export type ContactStatus =
  | 'Pending'
  | 'Sent'
  | 'Delivered'
  | 'Failed'
  | 'NotValid'
  | 'Responded'
  | 'NotInterested';

export interface ContactStatistics {
  total: number;
  pending: number;
  sent: number;
  delivered: number;
  failed: number;
  issues: number;
  responded: number;
  notInterested: number;
}

export type ContactFilter =
  | 'All'
  | 'Pending'
  | 'Sent'
  | 'Delivered'
  | 'Issues'
  | 'Respond'
  | 'NotInt'
  | 'Failed';
