import { Injectable } from '@angular/core';

export type FindingSeverity = 'critical' | 'warning' | 'info';

export interface ScanFinding {
  line: number;
  severity: FindingSeverity;
  title: string;
  match: string;
  fix: string;
  version: string; // e.g. "v17" or "v14 pattern"
}

/** Breaking change / deprecation introduced at a specific version */
interface BreakingRule {
  kind: 'breaking';
  introducedIn: number;   // fires when upgrading TO this version (introducedIn > from && introducedIn <= to)
  pattern: RegExp;
  severity: FindingSeverity;
  title: string;
  fix: string;
}

/** Legacy pattern that exists in old code and must be fixed when upgrading FROM a version */
interface LegacyRule {
  kind: 'legacy';
  presentIn: number;      // fires when fromVersion <= this (code written for this version or older)
  pattern: RegExp;
  severity: FindingSeverity;
  title: string;
  fix: string;
}

type ScanRule = BreakingRule | LegacyRule;

const RULES: ScanRule[] = [

  // ════════════════════════════════════════════════════════════════════════
  // LEGACY PATTERNS — old-style code that needs fixing when upgrading FROM
  // ════════════════════════════════════════════════════════════════════════

  // Present in v14 and below — flag when upgrading from v14
  {
    kind: 'legacy', presentIn: 14,
    pattern: /\.subscribe\s*\(/g,
    severity: 'warning',
    title: 'Unmanaged .subscribe() — add takeUntilDestroyed',
    fix: 'Pipe with `takeUntilDestroyed()` from @angular/core/rxjs-interop (v16+) to avoid memory leaks. Example: obs$.pipe(takeUntilDestroyed()).subscribe(...)',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /implements\s+OnInit|implements\s+OnDestroy|implements\s+OnChanges/g,
    severity: 'info',
    title: 'Class lifecycle hooks — still valid but consider signals',
    fix: 'Lifecycle hooks still work, but with signals (v16+) you can replace ngOnInit data-fetching with `toSignal()` and eliminate ngOnDestroy with `takeUntilDestroyed()`.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /export\s+class\s+\w+Component(?!\s*{[\s\S]{0,200}standalone)/g,
    severity: 'critical',
    title: 'Class-based component without standalone: true',
    fix: 'Add `standalone: true` to the @Component decorator and move imports array into the decorator (Angular 15+). Remove from NgModule declarations.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /@NgModule\s*\(/g,
    severity: 'critical',
    title: '@NgModule — migrate to standalone',
    fix: 'Migrate to standalone components. Run `ng generate @angular/core:standalone` migration schematic.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /platformBrowserDynamic\(\)/g,
    severity: 'critical',
    title: 'platformBrowserDynamic — use bootstrapApplication',
    fix: 'Replace with `bootstrapApplication(AppComponent, appConfig)` from @angular/platform-browser.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /constructor\s*\([^)]*(?:private|public|protected)\s+\w+\s*:\s*\w+/g,
    severity: 'warning',
    title: 'Constructor injection — prefer inject()',
    fix: 'Replace constructor injection with `private svc = inject(ServiceClass)`. Works in Angular 14+ and is required for zoneless.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /new EventEmitter/g,
    severity: 'warning',
    title: '@Output EventEmitter — prefer output()',
    fix: 'Replace `@Output() x = new EventEmitter<T>()` with `x = output<T>()` (Angular 17.3+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /@Input\(\)/g,
    severity: 'warning',
    title: '@Input() decorator — prefer input() signal',
    fix: 'Replace `@Input() x: T` with `x = input<T>()` or `x = input.required<T>()` (Angular 17.1+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /\*ngIf/g,
    severity: 'info',
    title: '*ngIf — prefer @if control flow',
    fix: 'Replace `*ngIf="x"` with `@if (x) { ... }` block syntax (Angular 17+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /\*ngFor/g,
    severity: 'info',
    title: '*ngFor — prefer @for control flow',
    fix: 'Replace `*ngFor="let x of list"` with `@for (x of list; track x.id) { ... }` (Angular 17+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /\[ngSwitch\]|\*ngSwitchCase/g,
    severity: 'info',
    title: 'ngSwitch — prefer @switch control flow',
    fix: 'Replace ngSwitch with `@switch (x) { @case (y) { ... } @default { ... } }` (Angular 17+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /BehaviorSubject|ReplaySubject/g,
    severity: 'info',
    title: 'RxJS Subject — consider signals',
    fix: 'Consider replacing with `signal()` + `computed()` for simpler reactive state (Angular 16+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /styleUrls\s*:/g,
    severity: 'info',
    title: 'styleUrls — prefer singular styleUrl',
    fix: 'Use `styleUrl: \'./comp.scss\'` (singular) when there is only one stylesheet (Angular 17+).',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /toPromise\(\)/g,
    severity: 'warning',
    title: 'toPromise() deprecated',
    fix: 'Use `firstValueFrom(obs$)` or `lastValueFrom(obs$)` from rxjs instead.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /HttpClientModule/g,
    severity: 'critical',
    title: 'HttpClientModule — use provideHttpClient()',
    fix: 'Use `provideHttpClient()` in appConfig providers instead of HttpClientModule.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /RouterModule\.forRoot/g,
    severity: 'critical',
    title: 'RouterModule.forRoot — use provideRouter()',
    fix: 'Use `provideRouter(routes)` in appConfig providers instead of RouterModule.forRoot.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /RouterModule\.forChild/g,
    severity: 'warning',
    title: 'RouterModule.forChild — use lazy routes array',
    fix: 'Use `loadChildren: () => import(\'./feature.routes\').then(m => m.ROUTES)` with a plain Routes array.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /entryComponents\s*:/g,
    severity: 'critical',
    title: 'entryComponents removed (v14)',
    fix: 'Remove the `entryComponents` array — Ivy does not need it.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /ComponentFactoryResolver/g,
    severity: 'critical',
    title: 'ComponentFactoryResolver removed (v15)',
    fix: 'Use `ViewContainerRef.createComponent(ComponentClass)` directly — no factory needed.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /ReflectiveInjector/g,
    severity: 'critical',
    title: 'ReflectiveInjector removed (v15)',
    fix: 'Use `Injector.create({ providers })` instead.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /TestBed\.get\(/g,
    severity: 'critical',
    title: 'TestBed.get() removed (v16)',
    fix: 'Replace with `TestBed.inject(Token)`.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /enableProdMode\(\)/g,
    severity: 'info',
    title: 'enableProdMode() no longer needed (v15)',
    fix: 'Remove `enableProdMode()` — production mode is automatic when building with `ng build`.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /CanActivate\b|CanDeactivate\b|CanLoad\b/g,
    severity: 'warning',
    title: 'Class-based guard interface deprecated (v15)',
    fix: 'Use functional equivalents: CanActivateFn, CanDeactivateFn, CanMatchFn.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /implements\s+Resolve\s*</g,
    severity: 'warning',
    title: 'Class-based Resolver deprecated (v15)',
    fix: 'Use functional resolver: `export const myResolver: ResolveFn<T> = (route, state) => ...`',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /ModuleWithProviders(?!<)/g,
    severity: 'critical',
    title: 'ModuleWithProviders missing generic (v14)',
    fix: 'Add the generic type: `ModuleWithProviders<YourModule>`.',
  },
  {
    kind: 'legacy', presentIn: 14,
    pattern: /APP_INITIALIZER/g,
    severity: 'warning',
    title: 'APP_INITIALIZER — prefer provideAppInitializer (v19)',
    fix: 'Replace with `provideAppInitializer(() => inject(MyService).init())` (Angular 19+).',
  },

  // Present in v15 and below
  {
    kind: 'legacy', presentIn: 15,
    pattern: /takeUntil\(this\.\w*[Dd]estroy/g,
    severity: 'warning',
    title: 'Manual takeUntil destroy — use takeUntilDestroyed (v16)',
    fix: 'Use `takeUntilDestroyed()` from @angular/core/rxjs-interop (Angular 16+).',
  },

  // Present in v17 and below
  {
    kind: 'legacy', presentIn: 17,
    pattern: /standalone\s*:\s*true/g,
    severity: 'info',
    title: 'standalone: true redundant (v19+)',
    fix: 'Components are standalone by default in v19+. You can remove `standalone: true` from the decorator.',
  },
  {
    kind: 'legacy', presentIn: 17,
    pattern: /ChangeDetectorRef/g,
    severity: 'warning',
    title: 'ChangeDetectorRef — consider signals + zoneless (v18)',
    fix: 'With zoneless change detection (v18+), prefer signals. If needed, use `inject(ChangeDetectorRef).markForCheck()`.',
  },

  // Present in v18 and below
  {
    kind: 'legacy', presentIn: 18,
    pattern: /provideExperimentalZonelessChangeDetection/g,
    severity: 'info',
    title: 'Experimental zoneless API renamed (v20)',
    fix: 'Replace `provideExperimentalZonelessChangeDetection()` with `provideZonelessChangeDetection()` — stable in v20.',
  },
  {
    kind: 'legacy', presentIn: 18,
    pattern: /withComponentInputBinding/g,
    severity: 'info',
    title: 'withComponentInputBinding — now default (v19)',
    fix: 'Router input binding is enabled by default in v19. You can remove `withComponentInputBinding()` from provideRouter.',
  },

  // ════════════════════════════════════════════════════════════════════════
  // BREAKING CHANGES — introduced at a specific version
  // ════════════════════════════════════════════════════════════════════════

  {
    kind: 'breaking', introducedIn: 22,
    pattern: /afterRender|afterNextRender/g,
    severity: 'critical',
    title: 'afterRender phase-based overload removed (v22)',
    fix: 'Use the options object form: `afterRender({ read: () => ... })` — the phase argument overload is removed in v22.',
  },
  {
    kind: 'breaking', introducedIn: 20,
    pattern: /provideExperimentalZonelessChangeDetection/g,
    severity: 'critical',
    title: 'provideExperimentalZonelessChangeDetection renamed (v20)',
    fix: 'Replace with `provideZonelessChangeDetection()` — the experimental API is removed in v20.',
  },
];

@Injectable({ providedIn: 'root' })
export class CodeScannerService {
  scan(code: string, fromVersion: number, toVersion: number): ScanFinding[] {
    const lines = code.split('\n');
    const findings: ScanFinding[] = [];

    const applicable = RULES.filter(r => {
      if (r.kind === 'legacy') {
        // Old pattern present in code written for fromVersion or older
        return r.presentIn >= fromVersion && toVersion > fromVersion;
      } else {
        // Breaking change introduced between from and to
        return r.introducedIn > fromVersion && r.introducedIn <= toVersion;
      }
    });

    for (const rule of applicable) {
      rule.pattern.lastIndex = 0;
      let m: RegExpExecArray | null;
      const seen = new Set<number>();

      while ((m = rule.pattern.exec(code)) !== null) {
        const lineNum = code.slice(0, m.index).split('\n').length;
        if (seen.has(lineNum)) continue;
        seen.add(lineNum);

        const versionLabel = rule.kind === 'legacy'
          ? `v${fromVersion} pattern`
          : `v${rule.introducedIn} breaking`;

        findings.push({
          line: lineNum,
          severity: rule.severity,
          title: rule.title,
          match: lines[lineNum - 1]?.trim().slice(0, 80) ?? m[0],
          fix: rule.fix,
          version: versionLabel,
        });
      }
    }

    const order: Record<FindingSeverity, number> = { critical: 0, warning: 1, info: 2 };
    return findings.sort((a, b) => order[a.severity] - order[b.severity] || a.line - b.line);
  }
}
