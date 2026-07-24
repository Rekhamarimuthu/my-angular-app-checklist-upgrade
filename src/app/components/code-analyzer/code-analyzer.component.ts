import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CodeScannerService, ScanFinding, FindingSeverity } from '../../services/code-scanner.service';
import { ChecklistService } from '../../checklist.service';

@Component({
  selector: 'app-code-analyzer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './code-analyzer.component.html',
})
export class CodeAnalyzerComponent {
  private scanner = inject(CodeScannerService);
  private checklistSvc = inject(ChecklistService);

  readonly versions = [14, 15, 16, 17, 18, 19, 20, 21, 22];

  fromVersion  = signal(this.checklistSvc.fromVersion());
  toVersion    = signal(this.checklistSvc.toVersion());
  versionError = signal('');

  code          = signal('');
  findings      = signal<ScanFinding[]>([]);
  scanned       = signal(false);
  expandedIndex = signal<number | null>(null);

  counts = computed(() => {
    const f = this.findings();
    return {
      critical: f.filter(x => x.severity === 'critical').length,
      warning:  f.filter(x => x.severity === 'warning').length,
      info:     f.filter(x => x.severity === 'info').length,
    };
  });

  /** Findings grouped by their version label, legacy first then breaking */
  get versionGroups(): { label: string; items: (ScanFinding & { index: number })[] }[] {
    const all = this.findings().map((f, i) => ({ ...f, index: i }));
    const map = new Map<string, (ScanFinding & { index: number })[]>();
    for (const f of all) {
      if (!map.has(f.version)) map.set(f.version, []);
      map.get(f.version)!.push(f);
    }
    // Sort: legacy patterns first, then breaking changes by version number
    return Array.from(map.entries())
      .sort(([a], [b]) => {
        const aBreaking = a.includes('breaking');
        const bBreaking = b.includes('breaking');
        if (aBreaking !== bBreaking) return aBreaking ? 1 : -1;
        return a.localeCompare(b);
      })
      .map(([label, items]) => ({ label, items }));
  }

  applyVersions() {
    if (this.fromVersion() >= this.toVersion()) {
      this.versionError.set('"From" must be less than "To".');
      return;
    }
    this.versionError.set('');
    this.checklistSvc.setVersionFilter(this.fromVersion(), this.toVersion());
    if (this.scanned()) this.runScan();
  }

  scan() {
    if (this.fromVersion() >= this.toVersion()) {
      this.versionError.set('"From" must be less than "To".');
      return;
    }
    this.versionError.set('');
    this.runScan();
  }

  private runScan() {
    this.findings.set(this.scanner.scan(this.code(), this.fromVersion(), this.toVersion()));
    this.scanned.set(true);
    this.expandedIndex.set(null);
  }

  clear() {
    this.code.set('');
    this.findings.set([]);
    this.scanned.set(false);
    this.expandedIndex.set(null);
  }

  toggle(i: number) {
    this.expandedIndex.set(this.expandedIndex() === i ? null : i);
  }

  copyFix(fix: string, event: Event) {
    event.stopPropagation();
    navigator.clipboard.writeText(fix);
  }

  severityIcon(s: FindingSeverity) {
    return s === 'critical' ? '🔴' : s === 'warning' ? '🟠' : '🔵';
  }
}
