import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
// eslint-disable-next-line @typescript-eslint/no-var-requires
import Parallax from 'parallax-js';
import { City, CityLocation, Hotspot } from '../../models/game.models';
import { AuthUiService } from '../../services/auth-ui.service';
import { GameApiService } from '../../services/game-api.service';
import { GameDataService } from '../../services/game-data.service';
import { ProgressService } from '../../services/progress.service';
import { HotspotModalComponent, ModalView } from '../hotspot-modal/hotspot-modal.component';

/**
 * NOT USED right now: the scene went back to one house per location (11/11). Kept so event houses are easy to turn back on.
 * A house in the scene (11/11): houses are things to do, not places. Each location gets a Trivia house and a
 * Story house, plus a People house once it has a character. All use the same house icon for now.
 */
/**
 * 11/22: once tilt is allowed it stays allowed while the game is open (iPhone remembers the permission until
 * the page reloads), so the "Enable tilt" button shouldn't come back every time you go Home and back.
 */
let tiltGranted = false;

export interface SceneHouse {
  /** Unique per house: '<hotspot id>-trivia' etc. The element id is 'beacon-' + this. */
  id: string;
  hotspot: Hotspot;
  kind: 'trivia' | 'story' | 'people';
  label: string;
  /** Which view of the modal this house opens. */
  view: ModalView;
  /** Spot in the scene, in % of the screen. */
  pos: { xPct: number; yPct: number };
}
import { LeaderboardComponent } from '../leaderboard/leaderboard.component';
import { LeaderboardOnlineComponent } from '../leaderboard-online/leaderboard-online.component';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { QueenNightSceneComponent } from '../queen-night-scene/queen-night-scene.component';
import { ChallengeLinkService } from '../../services/challenge-link.service';
import { CharacterLinkService } from '../../services/character-link.service'; // 12/9

@Component({
  selector: 'app-location-scene',
  standalone: true,
  imports: [CommonModule, RouterLink, HotspotModalComponent, ProgressBarComponent, LeaderboardComponent, LeaderboardOnlineComponent, QueenNightSceneComponent],
  templateUrl: './location-scene.component.html',
  styleUrl: './location-scene.component.css',
})
export class LocationSceneComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('sceneEl') sceneEl!: ElementRef<HTMLElement>;
  @ViewChild('zoomWrapEl') zoomWrapEl!: ElementRef<HTMLElement>;

  location?: CityLocation;
  /** Set on /city/:cityId. The scene then shows one house per location in that city. */
  city?: City;
  /** Locations of the open city, for the leaderboard's location picker. */
  cityLocations: CityLocation[] = [];
  /** Which location's leaderboard is showing (city scene only). */
  leaderboardLocationId = '';
  /** Phones/tablets: no bird cursor; tilt the device to move the scene instead. */
  isTouch = false;
  /** iOS only: tilt needs a one-time permission tap. */
  needsTiltPermission = false;
  tiltEnabled = false;
  tiltDenied = false;
  hotspots: Hotspot[] = [];
  /** The houses drawn in the scene (see SceneHouse). Built from the hotspots. */
  houses: SceneHouse[] = [];
  /** The view the modal opens on, set by the house that was clicked. */
  activeView: ModalView = 'guide';
  activeHotspot: Hotspot | null = null;
  modalActive = false;
  hintVisible = true;
  leaderboardVisible = false;

  private parallaxInstance: any = null;
  /** 11/19: true while a modal (location, characters, leaderboard) is open, so the map behind it holds still. */
  private parallaxPaused = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameData: GameDataService,
    public progress: ProgressService,
    public api: GameApiService,
    private authUi: AuthUiService,
    private challengeLinks: ChallengeLinkService, // 11/20
    private characterLinks: CharacterLinkService, // 12/9
  ) {}

  ngOnInit() {
    this.isTouch = typeof window !== 'undefined' && window.matchMedia?.('(hover: none) and (pointer: coarse)').matches === true;
    this.needsTiltPermission =
      this.isTouch && typeof (window as any).DeviceOrientationEvent?.requestPermission === 'function';
    this.tiltEnabled = tiltGranted; // 11/22: already allowed earlier in this visit: no button
    if (this.needsTiltPermission && !tiltGranted) this.watchForTilt();

    // City scene (/city/:cityId): a synthetic "location" stands in for the city so the heading works,
    // and the houses are every hotspot of the city's locations.
    const cityId = this.route.snapshot.paramMap.get('cityId');
    if (cityId) {
      this.city = this.gameData.getCity(cityId);
      if (!this.city) {
        this.router.navigate(['/']);
        return;
      }
      this.cityLocations = this.gameData.getLocationsForCity(cityId);
      this.leaderboardLocationId = this.cityLocations[0]?.id ?? '';
      this.location = { id: this.city.id, name: this.city.name, tagline: this.city.tagline, hotspotIds: [] };
      this.hotspots = this.gameData.getHotspotsForCity(cityId);
      this.houses = this.buildHouses();
      return;
    }

    const locationId = this.route.snapshot.paramMap.get('locationId') ?? '';
    this.location = this.gameData.getLocation(locationId);
    this.hotspots = this.gameData.getHotspotsForLocation(locationId);
    this.houses = this.buildHouses();

    if (!this.location) {
      this.router.navigate(['/']);
    }

    // Coming-soon locations can't be opened by anyone yet; a direct link goes back to the map.
    if (this.location?.comingSoon) {
      this.router.navigate(['/']);
      return;
    }

    // Online mode: guests can only open Ridgely's and Uptown. If someone lands here directly
    // (e.g. a QR code or a typed URL), send them back and offer sign-up.
    if (this.api.enabled && this.location) {
      const name = this.location.name;
      void this.api.whenReady().then(() => {
        if (this.api.isLocked(locationId)) {
          this.router.navigate(['/']);
          this.authUi.show('signup', `Sign up to unlock ${name}.`);
        }
      });
    }
  }

  ngAfterViewInit() {
    this.openAcceptedChallenge(); // 11/20
    this.openExploredFromLink(); // 12/9
    if (!this.sceneEl) return;
    this.startParallax();
  }

  /**
   * Starts the parallax. On a phone, parallax-js follows the gyroscope; calibrating makes "the way you're
   * holding it now" the middle, so tilting from there moves the scene. Android works right away.
   * iOS needs enableTilt() first (a user tap), and the instance is rebuilt after permission is given.
   */
  private startParallax() {
    this.parallaxInstance?.destroy?.();
    this.parallaxInstance = new (Parallax as any)(this.sceneEl.nativeElement, {
      relativeInput: false,
      hoverOnly: false,
      calibrateX: this.isTouch,
      calibrateY: this.isTouch,
      invertX: true,
      invertY: true,
      limitX: 60,
      limitY: 40,
      // Find layers anywhere in the scene (the Queen City night scene's layers sit inside their own component).
      selector: '.layer',
    });
    // 12/9: smoother on phones (the gyro is noisy, so follow it more gently); mouse stays as before.
    // was: this.parallaxInstance.friction(0.12, 0.12);
    this.parallaxInstance.friction(this.isTouch ? 0.06 : 0.12, this.isTouch ? 0.06 : 0.12);
    this.parallaxInstance.scalar(9.0, 6.0);
    if (this.parallaxPaused) this.parallaxInstance.disable?.(); // rebuilt while a modal is open: stay paused
  }

  /** 11/19: freeze the map's parallax while a modal is open; it picks back up when you're back on the map. */
  private pauseParallax() {
    this.parallaxPaused = true;
    this.parallaxInstance?.disable?.();
  }

  private resumeParallax() {
    this.parallaxPaused = false;
    this.parallaxInstance?.enable?.();
  }

  /** 11/22: if tilt readings are already arriving (permission still on from before), hide the button. */
  private watchForTilt() {
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta === null && e.gamma === null) return;
      window.removeEventListener('deviceorientation', onTilt);
      tiltGranted = true;
      this.tiltEnabled = true;
    };
    window.addEventListener('deviceorientation', onTilt);
    setTimeout(() => window.removeEventListener('deviceorientation', onTilt), 3000);
  }

  /** "Enable tilt" button (iOS 13+ asks permission for motion sensors, and only from a tap). */
  async enableTilt() {
    this.tiltDenied = false;
    try {
      const requests = [(window as any).DeviceOrientationEvent, (window as any).DeviceMotionEvent]
        .filter((E) => typeof E?.requestPermission === 'function')
        .map((E) => E.requestPermission() as Promise<string>);
      const answers = await Promise.all(requests);
      if (answers.some((a) => a !== 'granted')) throw new Error('denied');
    } catch {
      this.tiltDenied = true;
      return;
    }
    this.tiltEnabled = true;
    tiltGranted = true; // 11/22: remember for the rest of the visit
    try {
      this.startParallax(); // rebuild so it starts listening now that events will arrive
    } catch (e) {
      console.error('parallax restart failed', e); // 11/22: not a permission problem, so don't show "blocked"
    }
  }

  ngOnDestroy() {
    this.parallaxInstance?.destroy?.();
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (this.isTouch) return; // no bird cursor on phones
    const player = document.getElementById('player');
    if (player) player.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }

  isUnlocked(hotspot: Hotspot): boolean {
    // Also locked when the server says this location needs an account (guests: Ridgely's and Uptown only).
    if (this.isComingSoon(hotspot)) return false;
    return this.progress.isHotspotUnlocked(hotspot.id) && !this.api.isLocked(hotspot.locationId);
  }

  /** Coming-soon houses show on the map but can't be opened by anyone yet. */
  isComingSoon(hotspot: Hotspot): boolean {
    return this.gameData.isComingSoon(hotspot.locationId);
  }

  /** Which painted scene to show: Queen City (and its locations) use the night scene; everything else the original layers. */
  get sceneTheme(): 'queen-night' | 'default' {
    const cityId = this.city?.id ?? this.location?.cityId;
    return cityId === 'charlotte' ? 'queen-night' : 'default';
  }

  /** House position: in the city scene every location's house has its own spot. */
  housePosition(hotspot: Hotspot) {
    return this.city ? hotspot.cityPosition ?? hotspot.position : hotspot.position;
  }

  /** Heading progress: whole-city average in the city scene, otherwise the location's own. */
  headingProgressPct(): number {
    if (!this.location) return 0;
    return this.city ? this.progress.getCityProgressPct(this.city.id) : this.progress.getLocationProgressPct(this.location.id);
  }

  /** Which location the leaderboard panel shows. */
  get boardLocationId(): string {
    return this.city ? this.leaderboardLocationId : this.location?.id ?? '';
  }

  isCompleted(hotspot: Hotspot): boolean {
    return this.progress.isHotspotCompleted(hotspot.id);
  }

  /** One house per thing to do at each location, spread evenly across the scene in two staggered rows. */
  private buildHouses(): SceneHouse[] {
    const list: Omit<SceneHouse, 'pos'>[] = [];
    for (const h of this.hotspots) {
      list.push({ id: `${h.id}-trivia`, hotspot: h, kind: 'trivia', label: 'Trivia', view: 'guide' });
      list.push({ id: `${h.id}-story`, hotspot: h, kind: 'story', label: 'Story', view: 'story' });
      if (h.characters?.length) list.push({ id: `${h.id}-people`, hotspot: h, kind: 'people', label: 'People', view: 'characters' });
    }
    const n = list.length;
    return list.map((house, i) => ({
      ...house,
      pos: { xPct: n === 1 ? 50 : 12 + (76 * i) / (n - 1), yPct: i % 2 === 0 ? 80 : 68 },
    }));
  }

  /** Only a trivia house shows a check mark: it's the one you complete. */
  isHouseCompleted(house: SceneHouse): boolean {
    return house.kind === 'trivia' && this.isCompleted(house.hotspot);
  }

  openHouse(house: SceneHouse) {
    this.activeView = house.view;
    this.openHotspot(house.hotspot, house.id);
  }

  /** beaconId: which house element to zoom into (defaults to the old one-house-per-location id). */
  openHotspot(hotspot: Hotspot, beaconId: string = hotspot.id) {
    if (this.isComingSoon(hotspot)) return; // nothing to open yet, for guests or accounts
    if (this.api.isLocked(hotspot.locationId)) {
      const loc = this.gameData.getLocation(hotspot.locationId);
      this.authUi.show('signup', `Sign up to unlock ${loc?.name ?? hotspot.name}.`);
      return;
    }
    if (!this.isUnlocked(hotspot)) return;

    this.pauseParallax(); // 11/19: hold the map still while this location's modal is open
    const beaconEl = document.getElementById('beacon-' + beaconId);
    const zoomWrap = this.zoomWrapEl?.nativeElement;
    if (beaconEl && zoomWrap) {
      const rect = beaconEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      zoomWrap.style.transformOrigin = `${cx}px ${cy}px`;
      zoomWrap.style.transform = `scale(2.4) translate(${(vw / 2 - cx) / 2.4}px, ${(vh / 2 - cy) / 2.4}px)`;
      zoomWrap.classList.add('zoomed');
      this.hintVisible = false;

      setTimeout(() => {
        this.activeHotspot = hotspot;
        this.modalActive = true;
      }, 550);
    } else {
      this.activeHotspot = hotspot;
      this.modalActive = true;
    }
  }

  /** 12/9: arrived here from "Explore <place>" on a character link's cover: open that place's field guide. */
  private openExploredFromLink() {
    const id = this.characterLinks.takeExploreHotspot();
    if (!id) return;
    const hotspot = this.hotspots.find((h) => h.id === id);
    if (!hotspot) return;
    const open = () => setTimeout(() => {
      this.activeView = 'guide';
      this.openHotspot(hotspot); // still respects locks: a locked place offers sign-up instead
    }, 700);
    if (this.api.enabled) void this.api.whenReady().then(open);
    else open();
  }

  /** 11/20: arrived here by accepting a friend's challenge link: open that location's trivia right away. */
  private openAcceptedChallenge() {
    const p = this.challengeLinks.pending();
    if (!p?.accepted) return;
    const hotspot = this.hotspots.find((h) => h.id === p.run.hotspotId);
    if (!hotspot) return;
    void this.api.whenReady().then(() =>
      setTimeout(() => {
        this.activeView = 'guide'; // 11/20: land on the field guide with Start Challenge; was 'challenge'
        this.openHotspot(hotspot);
      }, 700),
    );
  }

  toggleLeaderboard() {
    this.leaderboardVisible = !this.leaderboardVisible;
    // 11/19: the leaderboard is a modal too
    if (this.leaderboardVisible) this.pauseParallax();
    else if (!this.activeHotspot) this.resumeParallax();
  }

  closeModal() {
    this.modalActive = false;
    setTimeout(() => {
      const zoomWrap = this.zoomWrapEl?.nativeElement;
      if (zoomWrap) {
        zoomWrap.classList.remove('zoomed');
        zoomWrap.style.transform = 'scale(1) translate(0,0)';
      }
      this.hintVisible = true;
      this.activeHotspot = null;
      if (!this.leaderboardVisible) this.resumeParallax(); // 11/19: back on the map, parallax resumes
    }, 150);
  }
}
