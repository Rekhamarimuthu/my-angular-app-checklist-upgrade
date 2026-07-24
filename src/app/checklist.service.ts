import { Injectable, signal, computed } from '@angular/core';
import { ChecklistItem, CHECKLIST_DATA } from './checklist.data';

@Injectable({ providedIn: 'root' })
export class ChecklistService {
  private _fromVersion = signal(17);
  private _toVersion = signal(20);
  private _items = signal<ChecklistItem[]>(
    JSON.parse(localStorage.getItem('checklist') || 'null') || CHECKLIST_DATA.map(i => ({ ...i }))
  );

  fromVersion = this._fromVersion.asReadonly();
  toVersion = this._toVersion.asReadonly();

  filteredItems = computed(() => {
    const from = this._fromVersion();
    const to = this._toVersion();
    return this._items().filter(item => item.fromVersion >= from && item.toVersion <= to);
  });

  itemsByCategory = computed(() => {
    const items = this.filteredItems();
    return {
      env: items.filter(i => i.category === 'env'),
      commands: items.filter(i => i.category === 'commands'),
      breaking: items.filter(i => i.category === 'breaking'),
      modernization: items.filter(i => i.category === 'modernization'),
      testing: items.filter(i => i.category === 'testing'),
    };
  });

  totalProgress = computed(() => {
    const items = this.filteredItems();
    if (!items.length) return 0;
    return Math.round((items.filter(i => i.checked).length / items.length) * 100);
  });

  setVersionFilter(from: number, to: number) {
    this._fromVersion.set(from);
    this._toVersion.set(to);
  }

  toggleItem(id: string) {
    this._items.update(items =>
      items.map(item => item.id === id ? { ...item, checked: !item.checked } : item)
    );
    this.persist();
  }

  resetAll() {
    this._items.set(CHECKLIST_DATA.map(i => ({ ...i, checked: false })));
    this.persist();
  }

  private persist() {
    localStorage.setItem('checklist', JSON.stringify(this._items()));
  }
}
