import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CampaignService } from '../../services';

@Component({
  selector: 'app-advanced-timing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './advanced-timing.html',
  styleUrl: './advanced-timing.css'
})
export class AdvancedTimingComponent {
  private campaignService = inject(CampaignService);

  // Expose signals
  readonly timing = this.campaignService.timing;

  isExpanded = true;
  precisionOptions = [0, 0.1, 0.01, 0.001];

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  updateDelayMin(value: number): void {
    this.campaignService.updateTiming({ messageDelayMin: value });
  }

  updateDelayMax(value: number): void {
    this.campaignService.updateTiming({ messageDelayMax: value });
  }

  toggleRandomBreaks(): void {
    const current = this.timing().randomBreaksEnabled;
    this.campaignService.updateTiming({ randomBreaksEnabled: !current });
  }

  updateMessagesMin(value: number): void {
    this.campaignService.updateTiming({ messagesCountMin: value });
  }

  updateMessagesMax(value: number): void {
    this.campaignService.updateTiming({ messagesCountMax: value });
  }

  updateBreakMin(value: number): void {
    this.campaignService.updateTiming({ breakDurationMin: value });
  }

  updateBreakMax(value: number): void {
    this.campaignService.updateTiming({ breakDurationMax: value });
  }

  toggleDecimalRandom(): void {
    const current = this.timing().decimalRandomEnabled;
    this.campaignService.updateTiming({ decimalRandomEnabled: !current });
  }

  updatePrecision(value: number): void {
    this.campaignService.updateTiming({ precision: value });
  }

  saveSettings(): void {
    console.log('Settings saved:', this.timing());
  }

  resetSettings(): void {
    this.campaignService.resetTiming();
  }

  refreshSettings(): void {
    console.log('Settings refreshed');
  }
}
