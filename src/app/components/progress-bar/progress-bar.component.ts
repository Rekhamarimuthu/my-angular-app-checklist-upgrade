import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistService } from '../../checklist.service';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress-bar.component.html',
  styles: []
})
export class ProgressBarComponent {
  private svc = inject(ChecklistService);

  progress = this.svc.totalProgress;
  total = computed(() => this.svc.filteredItems().length);
  done = computed(() => this.svc.filteredItems().filter(i => i.checked).length);
  critical = computed(() => this.svc.filteredItems().filter(i => i.severity === 'critical' && !i.checked).length);
}
