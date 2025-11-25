import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactsService } from '../../services';
import { ContactFilter } from '../../models';

@Component({
  selector: 'app-contacts-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts-panel.html',
  styleUrl: './contacts-panel.css'
})
export class ContactsPanelComponent {
  private contactsService = inject(ContactsService);

  // Expose signals to template
  readonly contacts = this.contactsService.paginatedContacts;
  readonly statistics = this.contactsService.statistics;
  readonly selectedFilter = this.contactsService.selectedFilter;
  readonly filteredContacts = this.contactsService.filteredContacts;
  readonly currentPage = this.contactsService.currentPage;
  readonly pageSize = this.contactsService.pageSize;
  readonly totalPages = this.contactsService.totalPages;
  readonly selectedCount = this.contactsService.selectedCount;

  readonly filters: ContactFilter[] = [
    'All', 'Pending', 'Sent', 'Delivered', 'Issues', 'Respond', 'NotInt', 'Failed'
  ];

  readonly filterLabels: Record<ContactFilter, string> = {
    'All': 'All',
    'Pending': 'Pending',
    'Sent': 'Sent',
    'Delivered': 'Delivered',
    'Issues': 'Issues',
    'Respond': 'Respond',
    'NotInt': 'Not Int.',
    'Failed': 'Failed'
  };

  readonly filterIcons: Record<ContactFilter, string> = {
    'All': '≡',
    'Pending': '⏳',
    'Sent': '✓',
    'Delivered': '✓✓',
    'Issues': '⚠',
    'Respond': '💬',
    'NotInt': '🚫',
    'Failed': '✗'
  };

  selectAllChecked = false;

  setFilter(filter: ContactFilter): void {
    this.contactsService.setFilter(filter);
  }

  toggleSelect(contactId: number): void {
    this.contactsService.toggleSelect(contactId);
  }

  toggleSelectAll(): void {
    this.selectAllChecked = !this.selectAllChecked;
    this.contactsService.selectAll(this.selectAllChecked);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.contactsService.setPage(page);
    }
  }

  setPageSize(event: Event): void {
    const size = +(event.target as HTMLSelectElement).value;
    this.contactsService.setPageSize(size);
  }

  clearContacts(): void {
    this.contactsService.clearContacts();
  }

  exportContacts(): void {
    console.log('Export contacts');
  }

  importContacts(): void {
    console.log('Import contacts');
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'Pending': 'status-pending',
      'Sent': 'status-sent',
      'Delivered': 'status-delivered',
      'Failed': 'status-failed',
      'NotValid': 'status-notvalid',
      'Responded': 'status-responded',
      'NotInterested': 'status-notinterested'
    };
    return classes[status] || '';
  }

  getGenderIcon(gender: string): string {
    return gender === 'M' ? '♂' : gender === 'F' ? '♀' : '?';
  }

  getPagesArray(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
      pages.push(i);
    }

    return pages;
  }
}
