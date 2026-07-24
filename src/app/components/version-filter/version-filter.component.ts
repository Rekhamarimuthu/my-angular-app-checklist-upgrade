import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChecklistService } from '../../checklist.service';

@Component({
  selector: 'app-version-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './version-filter.component.html',
  styles: []
})
export class VersionFilterComponent {
  private svc = inject(ChecklistService);

  versions = [14, 15, 16, 17, 18, 19, 20];
  fromVersion = signal(17);
  toVersion = signal(20);
  error = signal('');

  apply() {
    const from = this.fromVersion();
    const to = this.toVersion();
    if (from >= to) {
      this.error.set('"From" version must be less than "To" version.');
      return;
    }
    this.error.set('');
    this.svc.setVersionFilter(from, to);
  }

  reset() {
    this.fromVersion.set(17);
    this.toVersion.set(20);
    this.error.set('');
    this.svc.setVersionFilter(17, 20);
    this.svc.resetAll();
  }
}
