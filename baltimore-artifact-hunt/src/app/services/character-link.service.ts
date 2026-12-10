import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Character, Hotspot } from '../models/game.models';
import { GameDataService } from './game-data.service';

/** A character opened from a link (12/9). */
export interface LinkedCharacter {
  character: Character;
  hotspot: Hotspot;
  /** e.g. "University City" (the sticker and the "Neighbors in ..." heading). */
  placeName: string;
  /** e.g. "Queen City". */
  cityName: string;
  cityId: string;
  /** What the issue tag says above the number: the character's issueLabel, else the city name. */
  issueLabel: string;
  issue: number;
  /** True when the link came from a printed cover's QR code (?from=qr). Shows the "You scanned a cover" badge. */
  scanned: boolean;
}

/** Another character shown under the story: a neighbor in the same place, or someone elsewhere in the city. */
export interface CharacterLinkCard {
  character: Character;
  placeName: string;
  /** 12/9: a Citizen (bought a cover) rather than one of the story characters. */
  citizen?: boolean;
}

/**
 * 12/9: character links, for the QR codes on printed covers.
 * A link looks like  https://.../The-Abstract-Atlas/?person=jules-redrun&from=qr
 * Opening it shows that character's comic cover right away (the same cover screen as tapping them in a People list),
 * with their neighbors and other people in the city under the story.
 * Only links with  &from=qr  show the "You scanned a cover" badge; people browsing the game never see it.
 * Works on GitHub Pages because it's a ?query on the home page, like the challenge links (no new page needed).
 */
@Injectable({ providedIn: 'root' })
export class CharacterLinkService {
  readonly open = signal<LinkedCharacter | null>(null);
  /** Set by "Explore <place>": the city scene opens this hotspot's field guide when it loads. */
  private exploreHotspotId: string | null = null;

  constructor(private gameData: GameDataService, private router: Router) {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('person');
    if (!id || !/^[\w-]{1,64}$/.test(id)) return;
    const scanned = params.get('from') === 'qr';
    // Tidy the address bar so a refresh doesn't keep re-opening the cover.
    params.delete('person');
    params.delete('from');
    const rest = params.toString();
    try {
      window.history.replaceState(window.history.state, '', window.location.pathname + (rest ? '?' + rest : '') + window.location.hash);
    } catch {
      // ignore
    }
    this.openById(id, scanned);
  }

  /** Every hotspot that has people, in game order. */
  private hotspotsWithPeople(): Hotspot[] {
    return this.gameData
      .getLocations()
      .flatMap((l) => this.gameData.getHotspotsForLocation(l.id))
      .filter((h) => h.characters?.length || h.citizens?.length); // 12/9: + citizens; was: .filter((h) => h.characters?.length);
  }

  /** 12/9: everyone in a place: story characters first, then Citizens. */
  private people(h: Hotspot): Character[] {
    return [...(h.characters ?? []), ...(h.citizens ?? [])];
  }

  /** 12/9: the same details for a character opened in the game (from a People list), so its cover can show the same sections. */
  describe(hotspot: Hotspot, character: Character): LinkedCharacter {
    const index = this.people(hotspot).findIndex((c) => c.id === character.id); // 12/9: citizens count after the characters
    // was: const index = (hotspot.characters ?? []).findIndex((c) => c.id === character.id);
    const location = this.gameData.getLocation(hotspot.locationId);
    const cityId = location?.cityId ?? '';
    const cityName = this.gameData.getCity(cityId)?.name ?? '';
    return {
      character,
      hotspot,
      placeName: location?.name ?? hotspot.name,
      cityName,
      cityId,
      issueLabel: character.issueLabel ?? cityName,
      issue: character.issue ?? index + 1,
      scanned: false,
    };
  }

  openById(id: string, scanned = false) {
    for (const hotspot of this.hotspotsWithPeople()) {
      // 12/9: Citizens too. was: const index = hotspot.characters!.findIndex((c) => c.id === id); ... hotspot.characters![index]
      const everyone = this.people(hotspot);
      const index = everyone.findIndex((c) => c.id === id);
      if (index < 0) continue;
      const character = everyone[index];
      if (character.comingSoon) return; // their cover isn't ready yet
      const location = this.gameData.getLocation(hotspot.locationId);
      const cityId = location?.cityId ?? '';
      const cityName = this.gameData.getCity(cityId)?.name ?? '';
      this.open.set({
        character,
        hotspot,
        placeName: location?.name ?? hotspot.name,
        cityName,
        cityId,
        issueLabel: character.issueLabel ?? cityName,
        issue: character.issue ?? index + 1,
        scanned,
      });
      return;
    }
  }

  /** Other people in the same place (not the one showing, not "coming soon"). */
  neighbors(o: LinkedCharacter): CharacterLinkCard[] {
    // 12/9: + Citizens, with cached results so the pictures don't reload (flicker) on every redraw
    const key = o.hotspot.id + '|' + o.character.id;
    const hit = this.neighborCache.get(key);
    if (hit) return hit;
    const citizens = new Set((o.hotspot.citizens ?? []).map((c) => c.id));
    const list = this.people(o.hotspot)
      .filter((c) => c.id !== o.character.id && !c.comingSoon)
      .map((c) => ({ character: c, placeName: o.placeName, citizen: citizens.has(c.id) }));
    this.neighborCache.set(key, list);
    return list;
    // was: return (o.hotspot.characters ?? []).filter((c) => c.id !== o.character.id && !c.comingSoon).map((c) => ({ character: c, placeName: o.placeName }));
  }
  private neighborCache = new Map<string, CharacterLinkCard[]>();
  private alsoCache = new Map<string, CharacterLinkCard[]>();

  /** People in the city's other places. */
  alsoInCity(o: LinkedCharacter): CharacterLinkCard[] {
    // 12/9: cached (see neighbors). Story characters only, so it stays short.
    const hit = this.alsoCache.get(o.hotspot.id);
    if (hit) return hit;
    const list = this.hotspotsWithPeople()
      .filter((h) => h.id !== o.hotspot.id && this.gameData.getLocation(h.locationId)?.cityId === o.cityId)
      .flatMap((h) =>
        (h.characters ?? [])
          .filter((c) => !c.comingSoon)
          .map((c) => ({ character: c, placeName: this.gameData.getLocation(h.locationId)?.name ?? h.name })),
      );
    this.alsoCache.set(o.hotspot.id, list);
    return list;
  }

  close() {
    this.open.set(null);
  }

  /** "Explore <place>": go to the city map and open that place's field guide. */
  explore() {
    const o = this.open();
    if (!o) return;
    this.exploreHotspotId = o.hotspot.id;
    this.close();
    void this.router.navigate(['/city', o.cityId]);
  }

  /** "Play the Abstract Atlas": the home map (both cities and the achievements). */
  playAtlas() {
    this.close();
    void this.router.navigate(['/']);
  }

  /** The city scene calls this once it's loaded: the hotspot to open, if "Explore" brought them here. Used once. */
  takeExploreHotspot(): string | null {
    const id = this.exploreHotspotId;
    this.exploreHotspotId = null;
    return id;
  }

  /** The link to put in a QR code for a character, e.g. linkFor('jules-redrun'). */
  static linkFor(characterId: string, fromQr = true): string {
    // Uses the address the game is open at: github.io when live, localhost:4200 with ng serve.
    return new URL('./?person=' + encodeURIComponent(characterId) + (fromQr ? '&from=qr' : ''), document.baseURI).href;
  }
}
