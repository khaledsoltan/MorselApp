import { Injectable, signal, computed } from '@angular/core';
import { Template, TemplateTab } from '../models';

@Injectable({
  providedIn: 'root'
})
export class TemplatesService {
  // State signals
  private templatesSignal = signal<Template[]>(this.getSampleTemplates());
  private activeTabSignal = signal<TemplateTab>('system');
  private searchQuerySignal = signal<string>('');

  // Public readonly signals
  readonly templates = this.templatesSignal.asReadonly();
  readonly activeTab = this.activeTabSignal.asReadonly();
  readonly searchQuery = this.searchQuerySignal.asReadonly();

  // Computed signals
  readonly filteredTemplates = computed<Template[]>(() => {
    const templates = this.templatesSignal();
    const tab = this.activeTabSignal();
    const search = this.searchQuerySignal().toLowerCase();

    let filtered = templates.filter(t => t.type === tab);

    if (search) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(search) ||
        t.content.toLowerCase().includes(search)
      );
    }

    return filtered;
  });

  readonly systemTemplatesCount = computed<number>(() => {
    return this.templatesSignal().filter(t => t.type === 'system').length;
  });

  readonly userTemplatesCount = computed<number>(() => {
    return this.templatesSignal().filter(t => t.type === 'user').length;
  });

  // Actions
  setActiveTab(tab: TemplateTab): void {
    this.activeTabSignal.set(tab);
  }

  setSearch(query: string): void {
    this.searchQuerySignal.set(query);
  }

  addTemplate(template: Omit<Template, 'id' | 'createdAt'>): void {
    const newTemplate: Template = {
      ...template,
      id: Date.now(),
      createdAt: new Date()
    };
    this.templatesSignal.update(templates => [...templates, newTemplate]);
  }

  deleteTemplate(id: number): void {
    this.templatesSignal.update(templates =>
      templates.filter(t => t.id !== id)
    );
  }

  getTemplateById(id: number): Template | undefined {
    return this.templatesSignal().find(t => t.id === id);
  }

  // Sample data
  private getSampleTemplates(): Template[] {
    return [
      {
        id: 1,
        title: 'lorem',
        content: 'What is Lorem Ipsum? Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem...',
        type: 'system',
        createdAt: new Date('2025-10-29'),
        icon: '👑'
      },
      {
        id: 2,
        title: 'رمضان كريم',
        content: 'السلام عليكم، نتمنى لكم رمضان كريم وكل عام وانتم بخير 🌙',
        type: 'system',
        createdAt: new Date('2025-03-15'),
        icon: '🌙'
      },
      {
        id: 3,
        title: 'عرض خاص',
        content: 'عرض خاص لفترة محدودة! خصم 50% على جميع المنتجات 🎉',
        type: 'system',
        createdAt: new Date('2025-01-10'),
        icon: '🎉'
      },
      {
        id: 4,
        title: 'رسالة ترحيب',
        content: 'مرحباً بك في خدماتنا! نحن سعداء بانضمامك إلينا ❤️',
        type: 'user',
        createdAt: new Date('2025-11-01'),
        icon: '❤️'
      },
      {
        id: 5,
        title: 'تذكير موعد',
        content: 'تذكير: لديك موعد قادم معنا. نتطلع لرؤيتك! 📅',
        type: 'user',
        createdAt: new Date('2025-11-15'),
        icon: '📅'
      },
      {
        id: 6,
        title: 'شكر وتقدير',
        content: 'شكراً لثقتكم بنا! نقدر تعاملكم معنا ونتمنى لكم يوماً سعيداً 🙏',
        type: 'user',
        createdAt: new Date('2025-11-20'),
        icon: '🙏'
      }
    ];
  }
}
