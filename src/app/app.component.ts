import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistService } from './checklist.service';
import { VersionFilterComponent } from './components/version-filter/version-filter.component';
import { ProgressBarComponent } from './components/progress-bar/progress-bar.component';
import { ChecklistSectionComponent } from './components/checklist-section/checklist-section.component';
import { CodeAnalyzerComponent } from './components/code-analyzer/code-analyzer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    VersionFilterComponent,
    ProgressBarComponent,
    ChecklistSectionComponent,
    CodeAnalyzerComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  svc = inject(ChecklistService);
  categories = this.svc.itemsByCategory;
  from = this.svc.fromVersion;
  to = this.svc.toVersion;
  activeTab = signal<'checklist' | 'analyzer'>('checklist');
}
