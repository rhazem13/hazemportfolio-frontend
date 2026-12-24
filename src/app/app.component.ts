import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, signal, viewChildren } from '@angular/core';
import { CV, EDUCATION, EMAIL, EXPERIENCE, LAUNCHES, LINKS, NEEDS, OWN, PROJECTS, SERVICES, SITES, SKILLS } from './content';
import type { StageName } from './world/scene';
import { World } from './world/world.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly world = inject(World);
  readonly email = EMAIL;
  readonly cv = CV;
  readonly links = LINKS;
  readonly own = OWN;
  readonly sites = [...SITES, ...LAUNCHES, ...OWN];
  readonly services = SERVICES;
  readonly projects = PROJECTS;
  readonly experience = EXPERIENCE;
  readonly skills = SKILLS;
  readonly education = EDUCATION;
  readonly needs = NEEDS;

  readonly wanted = signal<ReadonlySet<string>>(new Set());
  readonly copied = signal('');
  readonly pickedSite = computed(() => {
    const i = this.world.picked();
    return i === null ? null : (SITES[i] ?? null);
  });

  /** The brief written so far, as a ready-to-send email. */
  readonly mailto = computed(() => {
    const name = this.world.name().trim(), wanted = [...this.wanted()];
    const subject = name ? `A project for ${name}` : 'A new project';
    const lines = ['Hi Hazem,', '', name ? `This is about ${name}.` : 'This is about '];
    if (wanted.length) lines.push('', 'I am interested in:', ...wanted.map((w) => `- ${w}`));
    lines.push('', 'What I have in mind:', '');
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  });

  private readonly stages = viewChildren<ElementRef<HTMLElement>>('stage');
  private readonly clips = viewChildren<ElementRef<HTMLVideoElement>>('clip');
  private readonly paused = new Set<string>();

  constructor() {
    afterNextRender(() => {
      for (const s of this.stages()) this.world.attach(s.nativeElement, s.nativeElement.dataset['stage'] as StageName);
      this.watchClips();
    });
  }

  toggleNeed(need: string): void {
    this.wanted.update((set) => {
      const next = new Set(set);
      if (!next.delete(need)) next.add(need);
      return next;
    });
  }

  /** The clips run by themselves. Tapping one pauses it, or starts it for someone who turned motion off. */
  toggleClip(video: HTMLVideoElement): void {
    if (video.paused) {
      this.paused.delete(video.id);
      void video.play();
    } else {
      this.paused.add(video.id);
      video.pause();
    }
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(EMAIL);
      this.copied.set('Email address copied');
    } catch {
      this.copied.set('Your browser blocked copying. Select the address above instead.');
    }
  }

  /** Clips play only while on screen, and never on their own when motion is unwelcome. */
  private watchClips(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const video = target as HTMLVideoElement;
        if (!isIntersecting) video.pause();
        else if (!this.paused.has(video.id)) video.play().catch(() => undefined);
      }
    }, { threshold: 0.35 });
    for (const c of this.clips()) {
      c.nativeElement.muted = true;
      seen.observe(c.nativeElement);
    }
  }
}
