import { Injectable, signal, computed } from '@angular/core';
import {
  CampaignProgress,
  CampaignMessage,
  CampaignStatus,
  TimingSettings,
  Attachment
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {
  // State signals
  private statusSignal = signal<CampaignStatus>('idle');
  private messageSignal = signal<CampaignMessage>({
    maleMessage: '',
    femaleMessage: '',
    attachments: []
  });
  private templateNameSignal = signal<string>('');
  private templateDescriptionSignal = signal<string>('');
  private progressSignal = signal<CampaignProgress>({
    selectedContacts: 10,
    sent: 0,
    delivered: 0,
    failed: 0,
    pending: 10,
    remaining: 10,
    inProgress: 0,
    successRate: 0,
    estimatedTime: 'Calculating...',
    speed: 0
  });
  private timingSignal = signal<TimingSettings>({
    messageDelayMin: 30,
    messageDelayMax: 60,
    randomBreaksEnabled: true,
    messagesCountMin: 100,
    messagesCountMax: 150,
    breakDurationMin: 1,
    breakDurationMax: 3,
    decimalRandomEnabled: false,
    precision: 0
  });

  // Public readonly signals
  readonly status = this.statusSignal.asReadonly();
  readonly message = this.messageSignal.asReadonly();
  readonly progress = this.progressSignal.asReadonly();
  readonly timing = this.timingSignal.asReadonly();
  readonly templateName = this.templateNameSignal.asReadonly();
  readonly templateDescription = this.templateDescriptionSignal.asReadonly();

  // Computed signals
  readonly maleMessage = computed(() => this.messageSignal().maleMessage);
  readonly femaleMessage = computed(() => this.messageSignal().femaleMessage);
  readonly attachments = computed(() => this.messageSignal().attachments);

  readonly isRunning = computed(() => this.statusSignal() === 'running');
  readonly isPaused = computed(() => this.statusSignal() === 'paused');
  readonly isIdle = computed(() => this.statusSignal() === 'idle');

  readonly maleMessageLength = computed(() => this.messageSignal().maleMessage.length);
  readonly femaleMessageLength = computed(() => this.messageSignal().femaleMessage.length);

  readonly canStart = computed(() => {
    const msg = this.messageSignal();
    return (msg.maleMessage.length > 0 || msg.femaleMessage.length > 0) &&
           this.statusSignal() === 'idle';
  });

  // Message Actions
  setMaleMessage(message: string): void {
    this.messageSignal.update(m => ({ ...m, maleMessage: message }));
  }

  setFemaleMessage(message: string): void {
    this.messageSignal.update(m => ({ ...m, femaleMessage: message }));
  }

  addAttachment(attachment: Omit<Attachment, 'id'>): void {
    const newAttachment: Attachment = {
      ...attachment,
      id: Date.now()
    };
    this.messageSignal.update(m => ({
      ...m,
      attachments: [...m.attachments, newAttachment]
    }));
  }

  removeAttachment(id: number): void {
    this.messageSignal.update(m => ({
      ...m,
      attachments: m.attachments.filter(a => a.id !== id)
    }));
  }

  clearAttachments(): void {
    this.messageSignal.update(m => ({ ...m, attachments: [] }));
  }

  // Campaign Actions
  startCampaign(): void {
    this.statusSignal.set('running');
    this.progressSignal.update(p => ({ ...p, inProgress: 1 }));
  }

  pauseCampaign(): void {
    this.statusSignal.set('paused');
  }

  resumeCampaign(): void {
    this.statusSignal.set('running');
  }

  stopCampaign(): void {
    this.statusSignal.set('idle');
    this.resetProgress();
  }

  resetProgress(): void {
    this.progressSignal.set({
      selectedContacts: 10,
      sent: 0,
      delivered: 0,
      failed: 0,
      pending: 10,
      remaining: 10,
      inProgress: 0,
      successRate: 0,
      estimatedTime: 'Calculating...',
      speed: 0
    });
  }

  updateProgress(updates: Partial<CampaignProgress>): void {
    this.progressSignal.update(p => ({ ...p, ...updates }));
  }

  // Timing Actions
  updateTiming(updates: Partial<TimingSettings>): void {
    this.timingSignal.update(t => ({ ...t, ...updates }));
  }

  resetTiming(): void {
    this.timingSignal.set({
      messageDelayMin: 30,
      messageDelayMax: 60,
      randomBreaksEnabled: true,
      messagesCountMin: 100,
      messagesCountMax: 150,
      breakDurationMin: 1,
      breakDurationMax: 3,
      decimalRandomEnabled: false,
      precision: 0
    });
  }

  // Template Integration
  applyTemplate(maleMessage: string, femaleMessage?: string): void {
    this.messageSignal.update(m => ({
      ...m,
      maleMessage,
      femaleMessage: femaleMessage || maleMessage
    }));
  }

  setTemplateName(name: string): void {
    this.templateNameSignal.set(name);
  }

  setTemplateDescription(description: string): void {
    this.templateDescriptionSignal.set(description);
  }

  clearTemplateInfo(): void {
    this.templateNameSignal.set('');
    this.templateDescriptionSignal.set('');
  }
}
