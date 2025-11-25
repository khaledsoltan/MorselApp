import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CampaignService, ContactsService } from '../../services';

@Component({
  selector: 'app-campaign-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './campaign-progress.html',
  styleUrl: './campaign-progress.css'
})
export class CampaignProgressComponent {
  private campaignService = inject(CampaignService);
  private contactsService = inject(ContactsService);

  // Expose signals
  readonly status = this.campaignService.status;
  readonly progress = this.campaignService.progress;
  readonly isRunning = this.campaignService.isRunning;
  readonly isPaused = this.campaignService.isPaused;
  readonly isIdle = this.campaignService.isIdle;
  readonly canStart = this.campaignService.canStart;
  readonly selectedCount = this.contactsService.selectedCount;

  get progressPercent(): number {
    const p = this.progress();
    if (p.selectedContacts === 0) return 0;
    return Math.round((p.sent / p.selectedContacts) * 100);
  }

  get processedCount(): number {
    const p = this.progress();
    return p.sent + p.failed;
  }

  startCampaign(): void {
    this.campaignService.startCampaign();
  }

  pauseCampaign(): void {
    this.campaignService.pauseCampaign();
  }

  resumeCampaign(): void {
    this.campaignService.resumeCampaign();
  }

  stopCampaign(): void {
    this.campaignService.stopCampaign();
  }
}
