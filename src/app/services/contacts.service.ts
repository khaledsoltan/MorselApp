import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Contact, ContactFilter, StatisticsResponse, ApiContactStatistics, ImportContactsResponse, ImportOptions, UpdateContactRequest, ContactResponse, StatusChangeResponse, ContactsListResponse } from '../models';
import { AppConfig } from '../config';

// Local statistics interface for UI
export interface UIContactStatistics {
  total: number;
  pending: number;
  sending: number;
  sent: number;
  delivered: number;
  failed: number;
  issues: number;
  blocked: number;
  responded: number;
  notInterested: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContactsService {
  private http = inject(HttpClient);
  private readonly API_URL = AppConfig.api.baseUrl;

  // State signals
  private contactsSignal = signal<Contact[]>([]);
  private selectedFilterSignal = signal<ContactFilter>('All');
  private searchQuerySignal = signal<string>('');
  private currentPageSignal = signal<number>(1);
  private pageSizeSignal = signal<number>(50);
  private apiStatisticsSignal = signal<ApiContactStatistics | null>(null);
  private isLoadingSignal = signal<boolean>(false);
  private isImportingSignal = signal<boolean>(false);
  private totalContactsSignal = signal<number>(0);
  private totalPagesSignal = signal<number>(0);

  // Public readonly signals
  readonly contacts = this.contactsSignal.asReadonly();
  readonly selectedFilter = this.selectedFilterSignal.asReadonly();
  readonly searchQuery = this.searchQuerySignal.asReadonly();
  readonly currentPage = this.currentPageSignal.asReadonly();
  readonly pageSize = this.pageSizeSignal.asReadonly();
  readonly isLoading = this.isLoadingSignal.asReadonly();
  readonly isImporting = this.isImportingSignal.asReadonly();
  readonly totalContacts = this.totalContactsSignal.asReadonly();

  // Computed statistics from API or fallback to local
  readonly statistics = computed<UIContactStatistics>(() => {
    const apiStats = this.apiStatisticsSignal();

    if (apiStats) {
      return {
        total: apiStats.totalContacts,
        pending: apiStats.pendingCount,
        sending: apiStats.sendingCount,
        sent: apiStats.sentCount,
        delivered: apiStats.deliveredCount,
        failed: apiStats.failedCount,
        issues: apiStats.hasIssuesCount + apiStats.notValidCount,
        blocked: apiStats.blockedCount,
        responded: apiStats.respondedCount,
        notInterested: apiStats.notInterestedCount
      };
    }

    // Fallback to local calculation
    const contacts = this.contactsSignal();
    return {
      total: contacts.length,
      pending: contacts.filter(c => c.status === 'Pending').length,
      sending: 0,
      sent: contacts.filter(c => c.status === 'Sent').length,
      delivered: contacts.filter(c => c.status === 'Delivered').length,
      failed: contacts.filter(c => c.status === 'Failed').length,
      issues: contacts.filter(c => c.status === 'NotValid').length,
      blocked: 0,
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
        c.firstName.toLowerCase().includes(search) ||
        c.arabicName.toLowerCase().includes(search) ||
        c.englishName.toLowerCase().includes(search) ||
        c.number.includes(search)
      );
    }

    return contacts;
  });

  // For server-side pagination, contacts are already paginated from API
  readonly paginatedContacts = computed<Contact[]>(() => {
    return this.contactsSignal();
  });

  readonly totalPages = computed<number>(() => {
    return this.totalPagesSignal() || Math.ceil(this.totalContactsSignal() / this.pageSizeSignal()) || 1;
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
    this.fetchContacts();
  }

  setPageSize(size: number): void {
    this.pageSizeSignal.set(size);
    this.currentPageSignal.set(1);
    this.fetchContacts();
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

  // API Methods
  fetchStatistics(): void {
    this.isLoadingSignal.set(true);
    this.http.get<StatisticsResponse>(`${this.API_URL}${AppConfig.api.contacts.statistics}`)
      .subscribe({
        next: (response) => {
          this.apiStatisticsSignal.set(response.statistics);
          this.isLoadingSignal.set(false);
        },
        error: (error) => {
          console.error('Error fetching statistics:', error);
          this.isLoadingSignal.set(false);
        }
      });
  }

  refreshStatistics(): void {
    this.fetchStatistics();
  }

  // Fetch contacts from API with pagination
  fetchContacts(): void {
    const params = new HttpParams()
      .set('page', this.currentPageSignal().toString())
      .set('page_size', this.pageSizeSignal().toString());

    this.http.get<ContactsListResponse>(`${this.API_URL}${AppConfig.api.contacts.base}`, { params })
      .subscribe({
        next: (response) => {
          // Map API response fields to UI Contact model
          const contacts: Contact[] = response.contacts.map(c => ({
            id: c.id,
            firstName: c.first_name,
            arabicName: c.arabic_name,
            englishName: c.english_name,
            number: c.formatted_phone,
            gender: c.gender,
            status: c.status as Contact['status'],
            selected: false,
            issueDescription: c.issue_description,
            sendAttemptCount: c.send_attempt_count
          }));
          this.contactsSignal.set(contacts);
          this.totalContactsSignal.set(response.total);
          this.totalPagesSignal.set(response.total_pages);
        },
        error: (error) => {
          console.error('Error fetching contacts:', error);
        }
      });
  }

  importContactsFromFile(
    file: File,
    options: ImportOptions = { allowInternational: true, skipDuplicates: true }
  ): Observable<ImportContactsResponse> {
    this.isImportingSignal.set(true);

    const formData = new FormData();
    formData.append('file', file);

    const params = new HttpParams()
      .set('allowInternational', options.allowInternational.toString())
      .set('skipDuplicates', options.skipDuplicates.toString());

    return new Observable<ImportContactsResponse>(observer => {
      this.http.post<ImportContactsResponse>(
        `${this.API_URL}${AppConfig.api.contacts.import}`,
        formData,
        { params }
      ).subscribe({
        next: (response) => {
          this.isImportingSignal.set(false);
          this.fetchStatistics(); // Refresh statistics after import
          observer.next(response);
          observer.complete();
        },
        error: (error) => {
          this.isImportingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }

  // Update contact
  updateContact(contactId: number, data: UpdateContactRequest): Observable<ContactResponse> {
    return this.http.put<ContactResponse>(
      `${this.API_URL}${AppConfig.api.contacts.update}/${contactId}`,
      data
    ).pipe(
      tap(() => {
        // Update local state with mapped field names
        this.contactsSignal.update(contacts =>
          contacts.map(c =>
            c.id === contactId
              ? {
                  ...c,
                  firstName: data.first_name,
                  arabicName: data.arabic_name,
                  englishName: data.english_name,
                  number: data.formatted_phone,
                  gender: (data.gender || 'U') as 'M' | 'F' | 'U'
                }
              : c
          )
        );
        this.fetchStatistics();
      }),
      catchError(error => {
        console.error('Error updating contact:', error);
        return throwError(() => error);
      })
    );
  }

  // Delete contact
  deleteContact(contactId: number): Observable<ContactResponse> {
    return this.http.delete<ContactResponse>(
      `${this.API_URL}${AppConfig.api.contacts.delete}/${contactId}`
    ).pipe(
      tap(() => {
        // Remove from local state
        this.contactsSignal.update(contacts =>
          contacts.filter(c => c.id !== contactId)
        );
        this.fetchStatistics();
      }),
      catchError(error => {
        console.error('Error deleting contact:', error);
        return throwError(() => error);
      })
    );
  }

  // Mark contact as not interested
  markNotInterested(contactId: number): Observable<StatusChangeResponse> {
    return this.http.post<StatusChangeResponse>(
      `${this.API_URL}${AppConfig.api.contacts.notInterested}/${contactId}/not-interested`,
      {}
    ).pipe(
      tap(() => {
        this.contactsSignal.update(contacts =>
          contacts.map(c =>
            c.id === contactId ? { ...c, status: 'NotInterested' as const } : c
          )
        );
        this.fetchStatistics();
      }),
      catchError(error => {
        console.error('Error marking contact as not interested:', error);
        return throwError(() => error);
      })
    );
  }

  // Mark contact as responded
  markResponded(contactId: number): Observable<StatusChangeResponse> {
    return this.http.post<StatusChangeResponse>(
      `${this.API_URL}${AppConfig.api.contacts.responded}/${contactId}/responded`,
      {}
    ).pipe(
      tap(() => {
        this.contactsSignal.update(contacts =>
          contacts.map(c =>
            c.id === contactId ? { ...c, status: 'Responded' as const } : c
          )
        );
        this.fetchStatistics();
      }),
      catchError(error => {
        console.error('Error marking contact as responded:', error);
        return throwError(() => error);
      })
    );
  }

  // Resend to contact (reset to pending)
  resendContact(contactId: number): Observable<StatusChangeResponse> {
    return this.http.post<StatusChangeResponse>(
      `${this.API_URL}${AppConfig.api.contacts.resend}/${contactId}/resend`,
      {}
    ).pipe(
      tap(() => {
        this.contactsSignal.update(contacts =>
          contacts.map(c =>
            c.id === contactId ? { ...c, status: 'Pending' as const } : c
          )
        );
        this.fetchStatistics();
      }),
      catchError(error => {
        console.error('Error resending to contact:', error);
        return throwError(() => error);
      })
    );
  }

  // Sample data
  private getSampleContacts(): Contact[] {
    return [
      { id: 1, firstName: 'beso', arabicName: 'بيسو', englishName: 'beso', number: '+201029851105', gender: 'M', status: 'Failed', selected: false },
      { id: 2, firstName: 'basel', arabicName: 'باسل', englishName: 'basel', number: '+201158525144', gender: 'M', status: 'Delivered', selected: false },
      { id: 3, firstName: '-', arabicName: '-', englishName: '-', number: '+20101506633', gender: 'U', status: 'NotValid', selected: false },
      { id: 4, firstName: 'moh', arabicName: '-', englishName: 'moh', number: '+201001387926', gender: 'U', status: 'NotValid', selected: false },
      { id: 5, firstName: 'solom', arabicName: 'سلوم', englishName: 'solom', number: '+201205784418', gender: 'M', status: 'Pending', selected: false },
      { id: 6, firstName: 'eslam', arabicName: 'اسلام', englishName: 'eslam', number: '+201044096529', gender: 'M', status: 'Pending', selected: false },
      { id: 7, firstName: 'hassan', arabicName: 'حسان', englishName: 'hassan', number: '+201278888493', gender: 'M', status: 'Pending', selected: false },
      { id: 8, firstName: 'nour', arabicName: 'نور', englishName: 'nour', number: '+201060371603', gender: 'F', status: 'Pending', selected: false },
      { id: 9, firstName: 'MARK', arabicName: 'مارك', englishName: 'MARK', number: '+201949070707', gender: 'M', status: 'Pending', selected: false },
      { id: 10, firstName: 'riffy', arabicName: 'ريفي', englishName: 'riffy', number: '+201098862953', gender: 'F', status: 'Pending', selected: false },
      { id: 11, firstName: 'mama', arabicName: 'مامة', englishName: 'mama', number: '+201143042773', gender: 'F', status: 'Pending', selected: false },
      { id: 12, firstName: 'heba', arabicName: 'هبة', englishName: 'heba', number: '+201096222963', gender: 'M', status: 'Pending', selected: false },
      { id: 13, firstName: 'hoba', arabicName: 'هبه', englishName: 'hoba', number: '+201097804208', gender: 'M', status: 'Pending', selected: false },
      { id: 14, firstName: 'el-kora', arabicName: 'كريم', englishName: 'el-kora', number: '+201124883857', gender: 'M', status: 'Pending', selected: false },
      { id: 15, firstName: 'al', arabicName: 'الخضر', englishName: 'al', number: '+201082165718', gender: 'M', status: 'Pending', selected: false },
      { id: 16, firstName: 'hamod', arabicName: 'حمود', englishName: 'hamod', number: '+201274679668', gender: 'M', status: 'Pending', selected: false },
      { id: 17, firstName: 'khaled', arabicName: 'خالد', englishName: 'khaled', number: '+966581117497', gender: 'M', status: 'Pending', selected: false },
      { id: 18, firstName: 'yousef', arabicName: 'يوسف', englishName: 'yousef', number: '+201555123456', gender: 'M', status: 'Pending', selected: false },
      { id: 19, firstName: 'sara', arabicName: 'سارة', englishName: 'sara', number: '+201666234567', gender: 'F', status: 'Pending', selected: false },
      { id: 20, firstName: 'mohamed', arabicName: 'محمد', englishName: 'mohamed', number: '+201777345678', gender: 'M', status: 'Pending', selected: false },
      { id: 21, firstName: 'fatma', arabicName: 'فاطمة', englishName: 'fatma', number: '+201888456789', gender: 'F', status: 'Pending', selected: false },
      { id: 22, firstName: 'omar', arabicName: 'عمر', englishName: 'omar', number: '+201999567890', gender: 'M', status: 'Pending', selected: false },
      { id: 23, firstName: 'layla', arabicName: 'ليلى', englishName: 'layla', number: '+201000678901', gender: 'F', status: 'Pending', selected: false },
    ];
  }
}
