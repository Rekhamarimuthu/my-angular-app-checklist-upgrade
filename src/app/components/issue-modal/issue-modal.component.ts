import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistItem } from '../../checklist.data';

@Component({
  selector: 'app-issue-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './issue-modal.component.html',
  styles: []
})
export class IssueModalComponent {
  item = input.required<ChecklistItem>();
  close = output<void>();

  copied = false;

  copyFix() {
    navigator.clipboard.writeText(this.item().fix).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    });
  }
}
