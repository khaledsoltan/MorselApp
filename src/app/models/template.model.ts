export interface Template {
  id: number;
  title: string;
  content: string;
  type: 'system' | 'user';
  createdAt: Date;
  icon?: string;
}

export type TemplateTab = 'system' | 'user';
