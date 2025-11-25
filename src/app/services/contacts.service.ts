import { Injectable, signal, computed } from '@angular/core';
import { Contact, ContactStatistics, ContactFilter } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ContactsService {
  // State signals
  private contactsSignal = signal<Contact[]>(this.getSampleContacts());
  private selectedFilterSignal = signal<ContactFilter>('All');
  private searchQuerySignal = signal<string>('');
  private currentPageSignal = signal<number>(1);
  private pageSizeSignal = signal<number>(50);

  // Public readonly signals
  readonly contacts = this.contactsSignal.asReadonly();
  readonly selectedFilter = this.selectedFilterSignal.asReadonly();
  readonly searchQuery = this.searchQuerySignal.asReadonly();
  readonly currentPage = this.currentPageSignal.asReadonly();
  readonly pageSize = this.pageSizeSignal.asReadonly();

  // Computed signals
  readonly statistics = computed<ContactStatistics>(() => {
    const contacts = this.contactsSignal();
    return {
      total: contacts.length,
      pending: contacts.filter(c => c.status === 'Pending').length,
      sent: contacts.filter(c => c.status === 'Sent').length,
      delivered: contacts.filter(c => c.status === 'Delivered').length,
      failed: contacts.filter(c => c.status === 'Failed').length,
      issues: contacts.filter(c => c.status === 'NotValid').length,
      responded: contacts.filter(c => c.status === 'Responded').length,
      notInterested: contacts.filter(c => c.status === 'NotInterested').length
    };
  });

  readonly filteredContacts = computed<Contact[]>(() => {
    let contacts = this.contactsSignal();
    const filter = this.selectedFilterSignal();
    const search = this.searchQuerySignal().toLowerCase();

    // Apply filter
    if (filter !== 'All') {
      const statusMap: Record<ContactFilter, string> = {
        'All': '',
        'Pending': 'Pending',
        'Sent': 'Sent',
        'Delivered': 'Delivered',
        'Failed': 'Failed',
        'Issues': 'NotValid',
        'Respond': 'Responded',
        'NotInt': 'NotInterested'
      };
      contacts = contacts.filter(c => c.status === statusMap[filter]);
    }

    // Apply search
    if (search) {
      contacts = contacts.filter(c =>
        c.arabicName.toLowerCase().includes(search) ||
        c.englishName.toLowerCase().includes(search) ||
        c.number.includes(search)
      );
    }

    return contacts;
  });

  readonly paginatedContacts = computed<Contact[]>(() => {
    const contacts = this.filteredContacts();
    const page = this.currentPageSignal();
    const size = this.pageSizeSignal();
    const start = (page - 1) * size;
    return contacts.slice(start, start + size);
  });

  readonly totalPages = computed<number>(() => {
    return Math.ceil(this.filteredContacts().length / this.pageSizeSignal());
  });

  readonly selectedContacts = computed<Contact[]>(() => {
    return this.contactsSignal().filter(c => c.selected);
  });

  readonly selectedCount = computed<number>(() => {
    return this.selectedContacts().length;
  });

  // Actions
  setFilter(filter: ContactFilter): void {
    this.selectedFilterSignal.set(filter);
    this.currentPageSignal.set(1);
  }

  setSearch(query: string): void {
    this.searchQuerySignal.set(query);
    this.currentPageSignal.set(1);
  }

  setPage(page: number): void {
    this.currentPageSignal.set(page);
  }

  setPageSize(size: number): void {
    this.pageSizeSignal.set(size);
    this.currentPageSignal.set(1);
  }

  toggleSelect(contactId: number): void {
    this.contactsSignal.update(contacts =>
      contacts.map(c =>
        c.id === contactId ? { ...c, selected: !c.selected } : c
      )
    );
  }

  selectAll(selected: boolean): void {
    this.contactsSignal.update(contacts =>
      contacts.map(c => ({ ...c, selected }))
    );
  }

  updateContactStatus(contactId: number, status: Contact['status']): void {
    this.contactsSignal.update(contacts =>
      contacts.map(c =>
        c.id === contactId ? { ...c, status } : c
      )
    );
  }

  clearContacts(): void {
    this.contactsSignal.set([]);
  }

  importContacts(contacts: Contact[]): void {
    this.contactsSignal.update(existing => [...existing, ...contacts]);
  }

  // Sample data
  private getSampleContacts(): Contact[] {
    return [
      { id: 1, arabicName: 'بيسو', englishName: 'beso', number: '+201029851105', gender: 'M', status: 'Failed', selected: false },
      { id: 2, arabicName: 'باسل', englishName: 'basel', number: '+201158525144', gender: 'M', status: 'Delivered', selected: false },
      { id: 3, arabicName: '-', englishName: '-', number: '+20101506633', gender: 'U', status: 'NotValid', selected: false },
      { id: 4, arabicName: '-', englishName: 'moh', number: '+201001387926', gender: 'U', status: 'NotValid', selected: false },
      { id: 5, arabicName: 'سلوم', englishName: 'solom', number: '+201205784418', gender: 'M', status: 'Pending', selected: false },
      { id: 6, arabicName: 'اسلام', englishName: 'eslam', number: '+201044096529', gender: 'M', status: 'Pending', selected: false },
      { id: 7, arabicName: 'حسان', englishName: 'hassan', number: '+201278888493', gender: 'M', status: 'Pending', selected: false },
      { id: 8, arabicName: 'نور', englishName: 'nour', number: '+201060371603', gender: 'F', status: 'Pending', selected: false },
      { id: 9, arabicName: 'مارك', englishName: 'MARK', number: '+201949070707', gender: 'M', status: 'Pending', selected: false },
      { id: 10, arabicName: 'ريفي', englishName: 'riffy', number: '+201098862953', gender: 'F', status: 'Pending', selected: false },
      { id: 11, arabicName: 'مامة', englishName: 'mama', number: '+201143042773', gender: 'F', status: 'Pending', selected: false },
      { id: 12, arabicName: 'هبة', englishName: 'heba', number: '+201096222963', gender: 'M', status: 'Pending', selected: false },
      { id: 13, arabicName: 'هبه', englishName: 'hoba', number: '+201097804208', gender: 'M', status: 'Pending', selected: false },
      { id: 14, arabicName: 'كريم', englishName: 'el-kora', number: '+201124883857', gender: 'M', status: 'Pending', selected: false },
      { id: 15, arabicName: 'الخضر', englishName: 'al', number: '+201082165718', gender: 'M', status: 'Pending', selected: false },
      { id: 16, arabicName: 'حمود', englishName: 'hamod', number: '+201274679668', gender: 'M', status: 'Pending', selected: false },
      { id: 17, arabicName: 'خالد', englishName: 'khaled', number: '+966581117497', gender: 'M', status: 'Pending', selected: false },
      { id: 18, arabicName: 'يوسف', englishName: 'yousef', number: '+201555123456', gender: 'M', status: 'Pending', selected: false },
      { id: 19, arabicName: 'سارة', englishName: 'sara', number: '+201666234567', gender: 'F', status: 'Pending', selected: false },
      { id: 20, arabicName: 'محمد', englishName: 'mohamed', number: '+201777345678', gender: 'M', status: 'Pending', selected: false },
      { id: 21, arabicName: 'فاطمة', englishName: 'fatma', number: '+201888456789', gender: 'F', status: 'Pending', selected: false },
      { id: 22, arabicName: 'عمر', englishName: 'omar', number: '+201999567890', gender: 'M', status: 'Pending', selected: false },
      { id: 23, arabicName: 'ليلى', englishName: 'layla', number: '+201000678901', gender: 'F', status: 'Pending', selected: false },
    ];
  }
}
