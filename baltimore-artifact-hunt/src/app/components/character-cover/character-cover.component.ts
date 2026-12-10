import { CommonModule, DOCUMENT } from '@angular/common';
// 12/9: + NgZone, ViewChild (smooth tilt runs outside Angular and moves the layers directly)
// was: import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, NgZone, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Character } from '../../models/game.models';

/** How the cover lands. Change COVER_ENTRANCE to try the others. */
export type CoverEntrance = 'slap' | 'spin' | 'paper' | 'coin'; // 11/19: added 'coin'
export const COVER_ENTRANCE: CoverEntrance = 'coin'; // 11/19: coin flip; was 'slap'

/**
 * Your Abstract Atlas logo for the cover masthead (900 x 300 PNG, transparent).
 * Put the file in public/images/ and set this to its path, e.g. 'images/abstract-atlas-logo.png'.
 * While it's null, the cover shows a text placeholder.
 */
/**
 * 12/10: smaller copies of cover pictures for phones (800px wide instead of 1000px; a phone cover is about 320px wide).
 * Phones load the copy listed here; computers and anything not listed use the normal picture.
 * When you add a character, you can add their 800px copies here too (optional).
 */
export const PHONE_PICTURES: Record<string, string> = {
  'images/characters/jules-redrun-bg.webp': 'images/characters/jules-redrun-bg-800.webp',
  'images/characters/jules-redrun.webp': 'images/characters/jules-redrun-800.webp',
  'images/characters/jesus-saves-guy-1000.webp': 'images/characters/jesus-saves-guy-800.webp',
};

// 12/10: smaller webp copy (400px wide; it shows at about 115px). was: 'images/abstract-atlas-logo.png'
export const COVER_LOGO_SRC: string | null = 'images/abstract-atlas-logo.webp'; // 11/18 your logo; was: null

/**
 * A character's page, shown as a comic cover (11/11).
 * Two drawn layers make the cover art: coverBackground (the setting) and coverArt (the person, cut out).
 * The game adds the logo, name, city issue tag, location sticker, border and shine on top.
 * The person moves more than the background when you move the mouse over the cover, or tilt your phone.
 */
@Component({
  selector: 'app-character-cover',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-cover.component.html',
  styleUrl: './character-cover.component.css',
})
export class CharacterCoverComponent implements OnInit, OnDestroy {
  @Input({ required: true }) character!: Character;
  /** Shown on the sticker and the back link, e.g. "Uptown". */
  @Input() locationName = '';
  /** Shown on the issue tag, e.g. "Queen City". */
  @Input() cityName = '';
  /** Issue number on the tag (No. 1, No. 2...). */
  @Input() issue = 1;
  @Input() entrance: CoverEntrance = COVER_ENTRANCE;
  @Output() closed = new EventEmitter<void>();

  // 12/9: character links (QR codes on printed covers). All optional: a cover opened from a People list doesn't set them.
  /** Opened from a printed cover's QR code: shows the "You scanned a cover" badge. */
  @Input() scanned = false;
  /** Opened from a link: shows neighbors, others in the city and the Explore / Play buttons under the story. */
  @Input() linkMode = false;
  /** City name for the "Also in ..." heading, e.g. "Queen City". */
  @Input() cityLabel = '';
  /** Other people in the same place. */
  @Input() neighbors: { character: Character; placeName: string; citizen?: boolean }[] = []; // 12/9: + citizen
  /** People in the city's other places. */
  @Input() alsoInCity: { character: Character; placeName: string }[] = [];
  /** Link to the page where people buy a cover (Gumroad). The "Be in the Atlas" tile only shows once this is set. */
  @Input() buyLink: string | null = null;
  /** 12/10: the "Neighbors in <place>" section under the story. Off for now: only "Also in <city>" shows. */
  @Input() showNeighbors = false;
  /** A neighbor or someone else in the city was tapped: their id. */
  @Output() pick = new EventEmitter<string>();
  @Output() explore = new EventEmitter<void>();
  @Output() playAtlas = new EventEmitter<void>();

  /** 12/9: this character's link, for the Share button (and for making QR codes: add &from=qr). Hidden while null. */
  @Input() shareLink: string | null = null;
  shareCopied = false;

  async copyShareLink() {
    if (!this.shareLink) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: this.character.name + ' — Abstract Atlas', url: this.shareLink });
        return;
      }
      await navigator.clipboard.writeText(this.shareLink);
      this.shareCopied = true;
      setTimeout(() => (this.shareCopied = false), 2000);
    } catch {
      // they closed the share sheet, or the clipboard isn't allowed: nothing to do
    }
  }

  /** 12/9: keeps each tile's picture in place between redraws (no flicker). */
  byCard(_: number, card: { character: Character }) {
    return card.character.id;
  }
  /** 12/9: "Read the full story" was tapped. */
  storyOpen = false;
  /** 12/9: from a link, only the first paragraph until "Read the full story"; from the game, all of it. */
  get shownParagraphs(): string[] {
    const all = this.paragraphs;
    return this.linkMode && !this.storyOpen ? all.slice(0, 1) : all;
  }

  /** Picture for a person's small round tile: their photo, else their cover art. */
  tileImage(c: Character): string | undefined {
    return c.thumb ?? c.photo ?? c.coverArt; // 12/10: + thumb first (small file). was: return c.photo ?? c.coverArt;
  }

  /** 12/10: the sections under the story (neighbors, others, Share, Explore / Play) appear once the cover has landed,
   *  so the phone isn't loading and laying them out in the middle of the flip. */
  extrasReady = false;

  readonly logoSrc = COVER_LOGO_SRC;
  logoFailed = false;
  bgFailed = false;
  artFailed = false;
  flagFailed = false;
  bgShift = '0px 0px';
  artShift = '0px 0px';
  flagShift = '0px 0px';
  /** 12/7: holo card tilt for the whole cover (CSS rotate on .cc-cover). 'none' = flat. */
  coverTilt = 'none';
  /** 11/21: true once the cover's pictures are loaded and decoded; the landing animation waits for it. */
  ready = false;

  private tiltBase: { beta: number; gamma: number } | null = null;
  // was (12/7): every gyro reading moved the cover right away, through Angular, which jittered on iPhone:
  // private readonly onTilt = (e: DeviceOrientationEvent) => {
  //   if (e.beta == null || e.gamma == null) return;
  //   if (!this.tiltBase) this.tiltBase = { beta: e.beta, gamma: e.gamma };
  //   const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  //   this.shift(clamp((e.gamma - this.tiltBase.gamma) / 25) / 2, clamp((e.beta - this.tiltBase.beta) / 25) / 2);
  // };

  // ---- 12/9: smooth, calibrated tilt ----
  // Gyro readings (and mouse moves) only set a TARGET. A frame loop eases the cover toward it and moves the
  // layers directly, outside Angular, so there's no stepping, no jitter from tiny hand shakes, and no app-wide redraws.
  /** Degrees of phone tilt for a full swing (bigger = calmer). */
  private static readonly TILT_RANGE = 25;
  /** Small wobbles under this many degrees are ignored (hand tremor). */
  private static readonly DEAD_ZONE = 1.5;
  /** How quickly the cover follows (0-1 per frame at 60 fps). Lower = smoother. */
  private static readonly FOLLOW = 0.12;
  /** How quickly "straight ahead" slowly re-centers to the way you're holding the phone. */
  private static readonly RECENTER = 0.004;
  private target = { x: 0, y: 0 };
  private current = { x: 0, y: 0 };
  private applied = { x: NaN, y: NaN };
  private lastRaw: { beta: number; gamma: number } | null = null;
  /** The tilt starts once the landing animation is over (and re-centers then). */
  private tiltLive = false;
  private rafId = 0;
  private lastFrame = 0;
  private landingTimer: ReturnType<typeof setTimeout> | null = null;
  @ViewChild('cover') private coverRef?: ElementRef<HTMLElement>;
  @ViewChild('bgLayer') private bgRef?: ElementRef<HTMLElement>;
  @ViewChild('flagLayer') private flagRef?: ElementRef<HTMLElement>;
  @ViewChild('artLayer') private artRef?: ElementRef<HTMLElement>;

  private readonly onTilt = (e: DeviceOrientationEvent) => {
    if (!this.tiltLive || e.beta == null || e.gamma == null) return;
    // Skip glitchy readings: near upright, iOS can jump gamma by ~180° in one step.
    if (this.lastRaw && (Math.abs(e.gamma - this.lastRaw.gamma) > 45 || Math.abs(e.beta - this.lastRaw.beta) > 45)) {
      this.lastRaw = { beta: e.beta, gamma: e.gamma };
      return;
    }
    this.lastRaw = { beta: e.beta, gamma: e.gamma };
    if (!this.tiltBase) this.tiltBase = { beta: e.beta, gamma: e.gamma };
    // Slowly re-center, so a new way of holding the phone becomes the middle.
    this.tiltBase.beta += (e.beta - this.tiltBase.beta) * CharacterCoverComponent.RECENTER;
    this.tiltBase.gamma += (e.gamma - this.tiltBase.gamma) * CharacterCoverComponent.RECENTER;
    let dx = e.gamma - this.tiltBase.gamma;
    let dy = e.beta - this.tiltBase.beta;
    // Sideways phone: swap the axes so left/right still means left/right on screen.
    const angle = (screen.orientation?.angle ?? (window as any).orientation ?? 0) as number;
    if (angle === 90) [dx, dy] = [dy, -dx];
    else if (angle === -90 || angle === 270) [dx, dy] = [-dy, dx];
    else if (angle === 180) [dx, dy] = [-dx, -dy];
    const R = CharacterCoverComponent.TILT_RANGE;
    const D = CharacterCoverComponent.DEAD_ZONE;
    const soften = (v: number) => (Math.abs(v) < D ? 0 : v - Math.sign(v) * D);
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    this.target = { x: clamp(soften(dx) / R) / 2, y: clamp(soften(dy) / R) / 2 };
  };

  /** Starts the tilt after the landing animation, re-centered on how the phone is held right then. */
  private startTilt() {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.tiltBase = null;
    this.lastRaw = null;
    this.tiltLive = true;
    this.zone.runOutsideAngular(() => {
      const frame = (now: number) => {
        const dt = this.lastFrame ? Math.min(64, now - this.lastFrame) : 16;
        this.lastFrame = now;
        const k = 1 - Math.pow(1 - CharacterCoverComponent.FOLLOW, dt / 16.7); // same feel at 60 or 120 fps
        this.current.x += (this.target.x - this.current.x) * k;
        this.current.y += (this.target.y - this.current.y) * k;
        this.applyTilt(this.current.x, this.current.y);
        this.rafId = requestAnimationFrame(frame);
      };
      this.rafId = requestAnimationFrame(frame);
    });
  }

  /** Moves the layers and tilts the cover. Skips tiny changes so nothing shimmers when the phone is still. */
  private applyTilt(x: number, y: number) {
    if (Math.abs(x - this.applied.x) < 0.0015 && Math.abs(y - this.applied.y) < 0.0015) return;
    this.applied = { x, y };
    const set = (ref: ElementRef<HTMLElement> | undefined, value: string) => {
      if (ref) ref.nativeElement.style.translate = value;
    };
    // Same "Holo card" amounts as shift() below.
    set(this.bgRef, `${(x * -10).toFixed(2)}px ${(y * -10).toFixed(2)}px`);
    set(this.artRef, `${(x * 18).toFixed(2)}px ${(y * 12).toFixed(2)}px`);
    set(this.flagRef, `${(x * 6).toFixed(2)}px ${(y * 4).toFixed(2)}px`);
    const rx = y * -16;
    const ry = x * 16;
    const a = Math.hypot(rx, ry);
    if (this.coverRef) this.coverRef.nativeElement.style.rotate = a < 0.02 ? 'none' : `${(rx / a).toFixed(3)} ${(ry / a).toFixed(3)} 0 ${a.toFixed(2)}deg`;
  }

  constructor(
    private host: ElementRef<HTMLElement>,
    @Inject(DOCUMENT) private doc: Document,
    private zone: NgZone, // 12/9
  ) {}

  /** 12/10: how many covers are open (one can open from another for a moment). */
  private static openCount = 0;

  ngOnInit() {
    // The field guide box is transformed, which would trap a full-screen overlay inside it, so the cover moves to <body>.
    this.doc.body.appendChild(this.host.nativeElement);
    // 12/10: hide the game behind the cover while it's open (see styles.css), so the phone only draws the cover.
    CharacterCoverComponent.openCount++;
    this.doc.body.classList.add('cc-cover-open');
    // Comic lettering (Bangers). Loaded the first time a cover opens; the build can't inline it from index.html offline.
    // 12/10: now loaded when the site opens (warmFont); this just makes sure. Old inline version kept:
    // if (!this.doc.getElementById('cc-bangers-font')) { const link = ...; link.href = 'https://fonts.googleapis.com/css2?family=Bangers&display=swap'; ... }
    void CharacterCoverComponent.warmFont(this.doc);
    // 12/9: listen outside Angular, so gyro readings (60+ a second) don't redraw the whole app.
    // was: window.addEventListener('deviceorientation', this.onTilt);
    this.zone.runOutsideAngular(() => window.addEventListener('deviceorientation', this.onTilt));
    void this.loadPictures();
  }

  /**
   * 11/21: load and decode the pictures BEFORE the landing starts. Decoding big images in the middle of the
   * coin flip is what made it stutter on phones. Waits at most 1.2s, then plays anyway.
   */
  private async loadPictures() {
    const srcs = [this.character.coverBackground, this.character.coverFlag, this.character.coverArt, this.logoSrc].filter(
      (s): s is string => !!s,
    );
    // 12/10: reuse the pictures warmed up when the site opened (instant if they're done). was:
    // const decode = (src: string) => new Promise<void>((resolve) => { const img = new Image(); img.src = src; img.decode ? ... });
    const decode = (src: string) => CharacterCoverComponent.warmImage(CharacterCoverComponent.pic(src)!); // 12/10: + pic()
    await Promise.race([Promise.all([...srcs.map(decode), CharacterCoverComponent.warmFont(this.doc)]), new Promise((r) => setTimeout(r, 1200))]);
    this.ready = true;
    // 12/9: hold the cover still until it has landed (coin flip 3s, the others about 1s), then start the tilt.
    this.landingTimer = setTimeout(() => {
      this.extrasReady = true; // 12/10
      this.startTilt();
    }, this.entrance === 'coin' ? 3100 : 1100);
    // was: this.landingTimer = setTimeout(() => this.startTilt(), this.entrance === 'coin' ? 3100 : 1100);
  }

  /** 11/21: warm the browser cache with a character's cover pictures (called when the People list opens). */
  static preload(c: Character) {
    // 12/10: now fully downloads AND decodes them ahead of time (see warmImage). was: if (src) new Image().src = src;
    for (const src of [c.coverBackground, c.coverFlag, c.coverArt, c.thumb]) { // 12/10: + thumb
      if (src) void CharacterCoverComponent.warmImage(CharacterCoverComponent.pic(src)!); // 12/10: phone copy on phones
    }
  }

  /** 12/10: the picture to load on this screen: the phone copy on phones (if there is one), else the normal one. */
  static pic(src: string | undefined): string | undefined {
    if (!src || typeof window === 'undefined') return src;
    const phone = window.matchMedia?.('(max-width: 720px), (hover: none) and (max-height: 720px)').matches;
    return (phone && PHONE_PICTURES[src]) || src;
  }
  pic(src: string | undefined) {
    return CharacterCoverComponent.pic(src);
  }

  // ---- 12/10: get everything ready long before anyone taps a cover ----
  /** Pictures already downloaded and decoded, kept here so the phone keeps them ready (keyed by path). */
  private static warmed = new Map<string, Promise<void>>();
  /** Downloads and decodes a picture once; later calls reuse the same work. */
  static warmImage(src: string): Promise<void> {
    let p = CharacterCoverComponent.warmed.get(src);
    if (!p) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      p = (img.decode ? img.decode() : new Promise<void>((r) => (img.onload = () => r()))).catch(() => undefined).then(() => {
        (CharacterCoverComponent as any)._keep ??= [];
        (CharacterCoverComponent as any)._keep.push(img); // hold on to it so the decoded picture stays in memory
      });
      CharacterCoverComponent.warmed.set(src, p);
    }
    return p;
  }
  /** Adds the comic font (Bangers) and waits for it, so lettering doesn't pop in during the flip. */
  static warmFont(doc: Document): Promise<unknown> {
    if (!doc.getElementById('cc-bangers-font')) {
      const link = doc.createElement('link');
      link.id = 'cc-bangers-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Bangers&display=swap';
      doc.head.appendChild(link);
    }
    return (doc as any).fonts?.load?.('34px Bangers').catch(() => undefined) ?? Promise.resolve();
  }
  /** Called when the site opens: the font, the logo and every character's cover pictures, one after another. */
  static async warmUp(doc: Document, characters: Character[], logo: string | null) {
    await CharacterCoverComponent.warmFont(doc);
    if (logo) await CharacterCoverComponent.warmImage(logo);
    for (const c of characters) {
      // one character at a time, so the phone never decodes a pile of big pictures at once
      for (const src of [c.thumb, c.coverBackground, c.coverFlag, c.coverArt]) {
        if (src) await CharacterCoverComponent.warmImage(CharacterCoverComponent.pic(src)!); // 12/10: phone copy on phones
      }
    }
  }

  ngOnDestroy() {
    window.removeEventListener('deviceorientation', this.onTilt);
    cancelAnimationFrame(this.rafId); // 12/9
    if (this.landingTimer) clearTimeout(this.landingTimer); // 12/9
    this.host.nativeElement.remove();
    // 12/10: show the game again once no cover is open
    CharacterCoverComponent.openCount = Math.max(0, CharacterCoverComponent.openCount - 1);
    if (!CharacterCoverComponent.openCount) this.doc.body.classList.remove('cc-cover-open');
  }

  /** The full story, split into paragraphs on blank lines. (11/19: the short story now shows above it, in quotes.) */
  get paragraphs(): string[] {
    const text = this.character.fullStory ?? '';
    // was: const text = this.character.fullStory ?? this.character.story ?? '';
    return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  }

  onMove(e: MouseEvent, cover: HTMLElement) {
    // 12/9: set the target; the frame loop eases toward it. was: this.shift((e.clientX - r.left) / r.width - 0.5, ...)
    if (!this.tiltLive) return;
    const r = cover.getBoundingClientRect();
    this.target = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
  }

  resetShift() {
    this.target = { x: 0, y: 0 }; // 12/9: ease back to flat (the frame loop does the moving)
    this.bgShift = '0px 0px';
    this.artShift = '0px 0px';
    this.flagShift = '0px 0px';
    this.coverTilt = 'none'; // 12/7: holo card tilt back to flat
  }

  /** x, y from -0.5 to 0.5. The person moves the opposite way from the background, and further. */
  private shift(x: number, y: number) {
    // 12/7: "Holo card" settings picked in the parallax tuner, for every cover.
    // was: this.bgShift = `${(x * -6).toFixed(1)}px ${(y * -6).toFixed(1)}px`;
    // was: this.artShift = `${(x * 14).toFixed(1)}px ${(y * 10).toFixed(1)}px`;
    this.bgShift = `${(x * -10).toFixed(1)}px ${(y * -10).toFixed(1)}px`;
    this.artShift = `${(x * 18).toFixed(1)}px ${(y * 12).toFixed(1)}px`;
    this.flagShift = `${(x * 6).toFixed(1)}px ${(y * 4).toFixed(1)}px`; // in between the two
    // 12/7: tilt the whole cover like a holo card: rotateY(x * 16deg) and rotateX(y * -16deg).
    // Done with the CSS `rotate` property (one axis + angle) so it doesn't fight the landing animation's `transform`.
    const ry = x * 16;
    const rx = y * -16;
    const angle = Math.hypot(rx, ry);
    this.coverTilt = angle < 0.01 ? 'none' : `${(rx / angle).toFixed(3)} ${(ry / angle).toFixed(3)} 0 ${angle.toFixed(2)}deg`;
  }

  @HostListener('document:keydown.escape')
  close() {
    this.closed.emit();
  }
}
