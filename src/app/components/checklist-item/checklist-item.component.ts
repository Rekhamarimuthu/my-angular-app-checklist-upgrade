import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistItem } from '../../checklist.data';
import { IssueModalComponent } from '../issue-modal/issue-modal.component';

@Component({
  selector: 'app-checklist-item',
  standalone: true,
  imports: [CommonModule, IssueModalComponent],
  templateUrl: './checklist-item.component.html',
  styles: []
})
export class ChecklistItemComponent {
  item = input.required<ChecklistItem>();
  toggle = output<string>();

  showModal = signal(false);

  onToggle() {
    this.toggle.emit(this.item().id);
  }
}
