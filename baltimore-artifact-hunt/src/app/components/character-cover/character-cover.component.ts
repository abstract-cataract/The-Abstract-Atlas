import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Character } from '../../models/game.models';

/** How the cover lands. Change COVER_ENTRANCE to try the others. */
export type CoverEntrance = 'slap' | 'spin' | 'paper' | 'coin'; // 11/19: added 'coin'
export const COVER_ENTRANCE: CoverEntrance = 'coin'; // 11/19: coin flip; was 'slap'

/**
 * Your Abstract Atlas logo for the cover masthead (900 x 300 PNG, transparent).
 * Put the file in public/images/ and set this to its path, e.g. 'images/abstract-atlas-logo.png'.
 * While it's null, the cover shows a text placeholder.
 */
export const COVER_LOGO_SRC: string | null = 'images/abstract-atlas-logo.png'; // 11/18 your logo; was: null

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
    return c.photo ?? c.coverArt;
  }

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
  private readonly onTilt = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return;
    if (!this.tiltBase) this.tiltBase = { beta: e.beta, gamma: e.gamma };
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    this.shift(clamp((e.gamma - this.tiltBase.gamma) / 25) / 2, clamp((e.beta - this.tiltBase.beta) / 25) / 2);
  };

  constructor(
    private host: ElementRef<HTMLElement>,
    @Inject(DOCUMENT) private doc: Document,
  ) {}

  ngOnInit() {
    // The field guide box is transformed, which would trap a full-screen overlay inside it, so the cover moves to <body>.
    this.doc.body.appendChild(this.host.nativeElement);
    // Comic lettering (Bangers). Loaded the first time a cover opens; the build can't inline it from index.html offline.
    if (!this.doc.getElementById('cc-bangers-font')) {
      const link = this.doc.createElement('link');
      link.id = 'cc-bangers-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Bangers&display=swap';
      this.doc.head.appendChild(link);
    }
    window.addEventListener('deviceorientation', this.onTilt);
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
    const decode = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        img.decode ? img.decode().then(() => resolve(), () => resolve()) : (img.onload = img.onerror = () => resolve());
      });
    await Promise.race([Promise.all(srcs.map(decode)), new Promise((r) => setTimeout(r, 1200))]);
    this.ready = true;
  }

  /** 11/21: warm the browser cache with a character's cover pictures (called when the People list opens). */
  static preload(c: Character) {
    for (const src of [c.coverBackground, c.coverFlag, c.coverArt]) {
      if (src) new Image().src = src;
    }
  }

  ngOnDestroy() {
    window.removeEventListener('deviceorientation', this.onTilt);
    this.host.nativeElement.remove();
  }

  /** The full story, split into paragraphs on blank lines. (11/19: the short story now shows above it, in quotes.) */
  get paragraphs(): string[] {
    const text = this.character.fullStory ?? '';
    // was: const text = this.character.fullStory ?? this.character.story ?? '';
    return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  }

  onMove(e: MouseEvent, cover: HTMLElement) {
    const r = cover.getBoundingClientRect();
    this.shift((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  }

  resetShift() {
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
