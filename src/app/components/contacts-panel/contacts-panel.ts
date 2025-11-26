import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactsService, ToastService } from '../../services';
import { ContactFilter, Contact, UpdateContactRequest } from '../../models';

@Component({
  selector: 'app-contacts-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts-panel.html',
  styleUrl: './contacts-panel.css'
})
export class ContactsPanelComponent implements OnInit, OnDestroy {
  private contactsService = inject(ContactsService);
  private toastService = inject(ToastService);
  private statisticsRefreshInterval: ReturnType<typeof setInterval> | null = null;
  private contactsRefreshInterval: ReturnType<typeof setInterval> | null = null;

  // Expose signals to template - use paginatedContacts for display
  readonly contacts = this.contactsService.paginatedContacts;  // Client-side paginated
  readonly statistics = this.contactsService.statistics;
  readonly selectedFilter = this.contactsService.selectedFilter;
  readonly isLoading = this.contactsService.isLoading;
  readonly isImporting = this.contactsService.isImporting;
  readonly filteredContacts = this.contactsService.filteredContacts;  // All filtered (for count)
  readonly currentPage = this.contactsService.currentPage;
  readonly pageSize = this.contactsService.pageSize;
  readonly totalPages = this.contactsService.totalPages;
  readonly totalContacts = this.contactsService.totalContacts;  // Filtered count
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

  // Inline editing state
  editingContactId = signal<number | null>(null);
  editForm = signal<UpdateContactRequest>({
    Name: '',
    ArabicName: '',
    EnglishName: '',
    Phone: '',
    Gender: ''
  });
  isSaving = signal<boolean>(false);

  ngOnInit(): void {
    this.contactsService.fetchStatistics();
    this.contactsService.fetchContacts();
    this.startAutoRefresh();
  }

  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }

  private startAutoRefresh(): void {
    // Refresh statistics every 3 seconds
    this.statisticsRefreshInterval = setInterval(() => {
      this.contactsService.fetchStatistics();
    }, 3000);

    // Refresh contacts every 4 seconds
    this.contactsRefreshInterval = setInterval(() => {
      this.contactsService.fetchContacts();
    }, 4000);
  }

  private stopAutoRefresh(): void {
    if (this.statisticsRefreshInterval) {
      clearInterval(this.statisticsRefreshInterval);
      this.statisticsRefreshInterval = null;
    }
    if (this.contactsRefreshInterval) {
      clearInterval(this.contactsRefreshInterval);
      this.contactsRefreshInterval = null;
    }
  }

  refreshStatistics(): void {
    this.contactsService.refreshStatistics();
  }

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
    this.contactsService.setPage(page);
  }

  setPageSize(event: Event): void {
    const size = +(event.target as HTMLSelectElement).value;
    this.contactsService.setPageSize(size);
  }

  onPageSizeChange(size: number): void {
    this.contactsService.setPageSize(size);
  }

  clearContacts(): void {
    this.contactsService.clearContacts();
  }

  exportContacts(): void {
    console.log('Export contacts');
  }

  importContacts(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls,.csv';
    input.onchange = (event: Event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        this.handleFileImport(file);
      }
    };
    input.click();
  }

  private handleFileImport(file: File): void {
    this.contactsService.importContactsFromFile(file).subscribe({
      next: (response) => {
        this.toastService.success(
          `Total: ${response.total_rows} | Valid: ${response.valid_contacts} | Invalid: ${response.invalid_contacts}`,
          response.message
        );
      },
      error: (error) => {
        const errorMessage = error.error?.message || error.message || 'Failed to import contacts';
        this.toastService.error(errorMessage, 'Import Failed');
      }
    });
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

  // Inline editing methods
  startEdit(contact: Contact): void {
    this.editingContactId.set(contact.id);
    this.editForm.set({
      Name: contact.firstName,
      ArabicName: contact.arabicName,
      EnglishName: contact.englishName,
      Phone: contact.number,
      Gender: contact.gender === 'U' ? '' : contact.gender
    });
  }

  cancelEdit(): void {
    this.editingContactId.set(null);
    this.editForm.set({
      Name: '',
      ArabicName: '',
      EnglishName: '',
      Phone: '',
      Gender: ''
    });
  }

  saveEdit(): void {
    const contactId = this.editingContactId();
    if (!contactId) return;

    this.isSaving.set(true);
    this.contactsService.updateContact(contactId, this.editForm()).subscribe({
      next: () => {
        this.toastService.success('Contact updated successfully');
        this.cancelEdit();
        this.isSaving.set(false);
      },
      error: (error) => {
        const errorMessage = error.error?.error || error.error?.message || 'Failed to update contact';
        this.toastService.error(errorMessage);
        this.isSaving.set(false);
      }
    });
  }

  updateEditField(field: keyof UpdateContactRequest, value: string): void {
    this.editForm.update(form => ({
      ...form,
      [field]: value
    }));
  }

  onGenderInput(value: string): void {
    const upper = value.toUpperCase();
    // Only accept M or F
    if (upper === 'M' || upper === 'F' || upper === '') {
      this.updateEditField('Gender', upper);
    }
  }

  // Status change methods
  resendContact(contactId: number): void {
    this.contactsService.resendContact(contactId).subscribe({
      next: () => {
        this.toastService.success('Contact queued for resend');
      },
      error: (error) => {
        const errorMessage = error.error?.error || error.error?.message || 'Failed to resend';
        this.toastService.error(errorMessage);
      }
    });
  }

  markNotInterested(contactId: number): void {
    this.contactsService.markNotInterested(contactId).subscribe({
      next: () => {
        this.toastService.success('Contact marked as not interested');
      },
      error: (error) => {
        const errorMessage = error.error?.error || error.error?.message || 'Failed to update status';
        this.toastService.error(errorMessage);
      }
    });
  }

  markResponded(contactId: number): void {
    this.contactsService.markResponded(contactId).subscribe({
      next: () => {
        this.toastService.success('Contact marked as responded');
      },
      error: (error) => {
        const errorMessage = error.error?.error || error.error?.message || 'Failed to update status';
        this.toastService.error(errorMessage);
      }
    });
  }

  deleteContact(contactId: number): void {
    this.contactsService.deleteContact(contactId).subscribe({
      next: () => {
        this.toastService.success('Contact deleted');
      },
      error: (error) => {
        const errorMessage = error.error?.error || error.error?.message || 'Failed to delete contact';
        this.toastService.error(errorMessage);
      }
    });
  }

  isEditing(contactId: number): boolean {
    return this.editingContactId() === contactId;
  }
}
