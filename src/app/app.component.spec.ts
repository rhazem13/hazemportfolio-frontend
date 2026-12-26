import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { CV, LAUNCHES, OWN, SITES } from './content';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let page: HTMLElement;

  beforeEach(async () => {
    // jsdom has neither of these, and no WebGL: this is the page as someone without 3D gets it.
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('IntersectionObserver', class { observe() {} });
    fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    page = fixture.nativeElement;
  });
  afterEach(() => vi.unstubAllGlobals());

  const type = async (selector: string, value: string) => {
    const box = page.querySelector<HTMLInputElement>(selector)!;
    box.value = value;
    box.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  it('points every in-page link at something that exists', () => {
    const links = [...page.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) expect(page.querySelector(link.getAttribute('href')!), link.textContent!).not.toBeNull();
  });

  it('keeps the CV and experience one click away in the top bar', () => {
    expect(page.querySelector(`header nav a[href="${CV}"][download]`)).not.toBeNull();
    expect(page.querySelector('header nav a[href="#experience"]')).not.toBeNull();
  });

  it('links a concept site only once it has a public address', async () => {
    const before = SITES[0].url;
    try {
      for (const url of ['', 'https://marsa.example/']) {
        SITES[0].url = url;
        const next = TestBed.createComponent(AppComponent);
        await next.whenStable();
        expect((next.nativeElement as HTMLElement).querySelector('#marsa a')?.getAttribute('href') ?? '').toBe(url);
      }
    } finally {
      SITES[0].url = before;
    }
  });

  it('shows my own projects after the shopfronts, each with its address and its code', () => {
    expect([...page.querySelectorAll('.site')].map((s) => s.id)).toEqual([...SITES.map((s) => s.id), 'bahr', 'suhail', 'mazboot', 'sems', 'daffa', 'naqaa', 'escanor', 'befriends', 'sikka', 'ra', 'road', 'cairo', 'shafaq']);
    for (const s of [...LAUNCHES, ...OWN]) expect([...page.querySelectorAll(`#${s.id} a`)].map((a) => a.getAttribute('href'))).toEqual([s.url, s.code].filter(Boolean));
  });

  it('tells the failover story in words when there is no 3D', async () => {
    const [a, b] = page.querySelectorAll<HTMLButtonElement>('[role="switch"]');
    a.click();
    await fixture.whenStable();
    expect(a.getAttribute('aria-checked')).toBe('false');
    expect(b.textContent).toContain('12 riding');
    expect(page.querySelector('.status')!.textContent).toContain('6 visitors moved to engine B');

    b.click();
    await fixture.whenStable();
    expect(page.querySelector('.status')!.textContent).toContain('everyone waits by the jar');

    a.click();
    await fixture.whenStable();
    expect(page.querySelector('.status')!.textContent).toContain('Engine A is back on');
  });

  it('writes the visitor’s brief into the email', async () => {
    await type('#brief-name', 'Koshary & Sons');
    [...page.querySelectorAll<HTMLLabelElement>('.chip')].find((c) => c.textContent!.trim() === 'Payments')!.querySelector('input')!.click();
    await fixture.whenStable();

    const link = new URL(page.querySelector<HTMLAnchorElement>('.brief .large')!.href);
    expect(link.pathname).toBe('h.ragab.dev@gmail.com');
    expect(link.searchParams.get('subject')).toBe('A project for Koshary & Sons');
    expect(link.searchParams.get('body')).toContain('- Payments');
    expect(link.searchParams.get('body')).not.toContain('- Mobile app');
  });

  it('introduces a software engineer', () => {
    expect(page.querySelector('h1')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('Hazem Ragab SOFTWARE ENGINEER');
  });
});
