import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { CV, LAUNCHES, MORE, OWN, SITES, TOP } from './content';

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

  it('shows every project exactly once', () => {
    const ids = [...page.querySelectorAll('.top .site, .shelf .site')].map((s) => s.id);
    expect(ids).toEqual([...TOP, ...MORE].map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of [...SITES, ...LAUNCHES, ...OWN]) expect(page.querySelector(`#${s.id} a`)!.getAttribute('href')).toBe(s.url);
  });

  it('opens a project’s window from its card and from a link to it', async () => {
    const sheet = page.querySelector('dialog')!;
    sheet.showModal = () => sheet.setAttribute('open', '');
    page.querySelector<HTMLAnchorElement>('#naqaa a')!.click();
    await fixture.whenStable();
    expect(location.hash).toBe('#naqaa');
    expect(sheet.querySelector('h3')!.textContent).toBe('NAQAA');
    location.hash = '#sems';
    await new Promise((r) => setTimeout(r, 20));
    await fixture.whenStable();
    expect(sheet.querySelector('h3')!.textContent).toBe('SEMS');
    expect(sheet.querySelector('a')!.getAttribute('href')).toBe('https://sems.vercel.app/');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    let cancelled = true;
    const last = (e: Event) => { cancelled = e.defaultPrevented; e.preventDefault(); };
    addEventListener('click', last, { once: true });
    sheet.querySelector('a')!.dispatchEvent(click);
    expect(cancelled).toBe(false);
    history.replaceState(null, '', '/');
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
