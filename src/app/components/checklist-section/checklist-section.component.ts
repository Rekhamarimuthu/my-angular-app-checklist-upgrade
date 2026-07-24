import { Component, input, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistItem } from '../../checklist.data';
import { ChecklistItemComponent } from '../checklist-item/checklist-item.component';
import { ChecklistService } from '../../checklist.service';

@Component({
  selector: 'app-checklist-section',
  standalone: true,
  imports: [CommonModule, ChecklistItemComponent],
  templateUrl: './checklist-section.component.html',
  styles: []
})
export class ChecklistSectionComponent {
  stepNumber = input.required<number>();
  title = input.required<string>();
  icon = input.required<string>();
  items = input.required<ChecklistItem[]>();

  private svc = inject(ChecklistService);

  doneCount = computed(() => this.items().filter(i => i.checked).length);
  totalCount = computed(() => this.items().length);
  allDone = computed(() => this.doneCount() === this.totalCount() && this.totalCount() > 0);

  toggle(id: string) {
    this.svc.toggleItem(id);
  }
}
