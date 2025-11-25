import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TemplatesService, CampaignService } from '../../services';
import { Template, TemplateTab } from '../../models';

@Component({
  selector: 'app-templates-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './templates-panel.html',
  styleUrl: './templates-panel.css'
})
export class TemplatesPanelComponent {
  private templatesService = inject(TemplatesService);
  private campaignService = inject(CampaignService);

  // Output for template selection
  templateSelected = output<Template>();

  // Expose signals
  readonly templates = this.templatesService.filteredTemplates;
  readonly activeTab = this.templatesService.activeTab;
  readonly searchQuery = this.templatesService.searchQuery;
  readonly systemCount = this.templatesService.systemTemplatesCount;
  readonly userCount = this.templatesService.userTemplatesCount;

  searchValue = '';

  setActiveTab(tab: TemplateTab): void {
    this.templatesService.setActiveTab(tab);
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    this.templatesService.setSearch(value);
  }

  selectTemplate(template: Template): void {
    this.campaignService.applyTemplate(template.content);
    this.templateSelected.emit(template);
  }

  deleteTemplate(event: Event, id: number): void {
    event.stopPropagation();
    this.templatesService.deleteTemplate(id);
  }

  refreshTemplates(): void {
    // Refresh logic
    console.log('Refreshing templates...');
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
    });
  }

  truncateText(text: string, maxLength: number = 80): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}
