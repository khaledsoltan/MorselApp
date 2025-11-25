import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  ContactsPanelComponent,
  MessageComposerComponent,
  TemplatesPanelComponent,
  CampaignProgressComponent,
  AdvancedTimingComponent
} from '../components';

@Component({
  selector: 'app-home',
  imports: [
    ContactsPanelComponent,
    MessageComposerComponent,
    TemplatesPanelComponent,
    CampaignProgressComponent,
    AdvancedTimingComponent
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  constructor(private router: Router) {}

  logout() {
    this.router.navigate(['/login']);
  }
}
