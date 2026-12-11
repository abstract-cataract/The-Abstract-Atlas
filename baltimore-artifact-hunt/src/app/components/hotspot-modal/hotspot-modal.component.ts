import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Hotspot } from '../../models/game.models';
import { GameApiService } from '../../services/game-api.service';
import { GameDataService } from '../../services/game-data.service';
import { CharacterCoverComponent } from '../character-cover/character-cover.component';
import { ProgressService } from '../../services/progress.service';
import { TriviaChallengeComponent } from '../trivia-challenge/trivia-challenge.component';
import { TriviaOnlineComponent } from '../trivia-online/trivia-online.component';
import { ChallengeLinkService } from '../../services/challenge-link.service';
import { CharacterLinkCard, CharacterLinkService } from '../../services/character-link.service'; // 12/9
import { BUY_COVER_URL } from '../character-link/character-link.component'; // 12/9

export type ModalView = 'guide' | 'story' | 'challenge' | 'characters';

@Component({
  selector: 'app-hotspot-modal',
  standalone: true,
  imports: [CommonModule, TriviaChallengeComponent, TriviaOnlineComponent, CharacterCoverComponent],
  templateUrl: './hotspot-modal.component.html',
  styleUrl: './hotspot-modal.component.css',
})
export class HotspotModalComponent {
  @Input({ required: true }) hotspot!: Hotspot;
  @Input() active = false;
  /** Which view the modal opens on: the house that was clicked decides (trivia -> guide, story -> story, people -> characters). */
  @Input() startView: ModalView = 'guide';
  @Output() closed = new EventEmitter<void>();

  view: ModalView = 'guide';
  /** Which character's comic cover is open (index into hotspot.characters), or null. */
  coverIndex: number | null = null;

  constructor(
    public progress: ProgressService,
    public api: GameApiService,
    private gameData: GameDataService,
    private challengeLinks: ChallengeLinkService, // 11/20
    private characterLinks: CharacterLinkService, // 12/9
  ) {}

  // 12/9: the open cover shows the same Neighbors / Also in ... sections as a character link, plus a Share button.
  readonly buyLink = BUY_COVER_URL;
  private coverDetails() {
    // 12/9: a story character's cover or a Citizen's. was: only this.hotspot.characters?.[this.coverIndex]
    const c =
      this.coverIndex !== null
        ? this.hotspot.characters?.[this.coverIndex]
        : this.citizenCoverIndex !== null
          ? this.hotspot.citizens?.[this.citizenCoverIndex]
          : undefined;
    return c ? this.characterLinks.describe(this.hotspot, c) : null;
  }

  /** 12/9: which Citizen's cover is open (index into hotspot.citizens), or null. */
  citizenCoverIndex: number | null = null;
  openCitizenCover(index: number) {
    if (this.hotspot.citizens?.[index]?.comingSoon) return;
    this.coverIndex = null;
    this.citizenCoverIndex = index;
    const c = this.hotspot.citizens?.[index];
    if (c) this.characterLinks.showInAddressBar(c.id); // 12/11: their own link in the address bar
  }
  closeCitizenCover() {
    this.citizenCoverIndex = null;
    this.characterLinks.clearAddressBar(); // 12/11
  }
  /** A Citizen's issue number: after the story characters (No. 2, No. 3...), unless they have their own. */
  citizenIssue(index: number): number {
    return this.hotspot.citizens?.[index]?.issue ?? (this.hotspot.characters?.length ?? 0) + index + 1;
  }
  get coverNeighbors(): CharacterLinkCard[] {
    const d = this.coverDetails();
    return d ? this.characterLinks.neighbors(d) : [];
  }
  get coverAlsoInCity(): CharacterLinkCard[] {
    const d = this.coverDetails();
    return d ? this.characterLinks.alsoInCity(d) : [];
  }
  byPersonId(_: number, c: { id: string }) {
    return c.id;
  }
  coverShareLink(id: string): string {
    return CharacterLinkService.linkFor(id, false);
  }
  /** Tapped a neighbor (same place: swap the cover) or someone in another place (open their cover over everything). */
  pickPerson(id: string) {
    const i = (this.hotspot.characters ?? []).findIndex((c) => c.id === id);
    if (i >= 0) {
      this.coverIndex = null;
      this.citizenCoverIndex = null; // 12/9
      setTimeout(() => this.openCover(i)); // a fresh cover, so the coin flip plays again
      return;
    }
    // 12/9: a Citizen of this place
    const ci = (this.hotspot.citizens ?? []).findIndex((c) => c.id === id);
    if (ci >= 0) {
      this.coverIndex = null;
      this.citizenCoverIndex = null;
      setTimeout(() => this.openCitizenCover(ci));
      return;
    }
    this.coverIndex = null;
    this.citizenCoverIndex = null; // 12/9
    this.characterLinks.openById(id);
  }
  // was: constructor(public progress: ProgressService, public api: GameApiService, private gameData: GameDataService) {}

  /** 11/20: the friend's challenge this player accepted for this location, if any. */
  get rival() {
    const p = this.challengeLinks.pending();
    return p?.accepted && p.run.hotspotId === this.hotspot?.id ? p : null;
  }

  openCover(index: number) {
    if (this.hotspot.characters?.[index]?.comingSoon) return; // their cover isn't ready yet
    this.citizenCoverIndex = null; // 12/9
    this.coverIndex = index;
    const c = this.hotspot.characters?.[index];
    if (c) this.characterLinks.showInAddressBar(c.id); // 12/11: their own link in the address bar
  }
  closeCover() {
    this.coverIndex = null;
    this.characterLinks.clearAddressBar(); // 12/11
  }
  /** Location name for the cover sticker, e.g. "Uptown". */
  get coverLocationName(): string {
    return this.gameData.getLocation(this.hotspot.locationId)?.name ?? this.hotspot.name;
  }
  /** City name for the cover's issue tag, e.g. "Queen City". */
  get coverCityName(): string {
    const cityId = this.gameData.getLocation(this.hotspot.locationId)?.cityId;
    return (cityId && this.gameData.getCity(cityId)?.name) || '';
  }

  /** Seconds per trivia question, for the "Timed trivia" notice (every question uses the same limit). */
  get secondsPerQuestion(): number {
    return this.hotspot?.triviaQuestions?.[0]?.timeLimitSeconds ?? 10;
  }

  ngOnChanges() {
    // Reset every time a house is opened: to the view that house is for (the guide by default).
    if (this.active) this.view = this.startView;
    // 12/11: closing the place with a cover still open puts the address back too
    if (!this.active && (this.coverIndex !== null || this.citizenCoverIndex !== null)) this.characterLinks.clearAddressBar();
    if (!this.active) this.coverIndex = null;
    if (!this.active) this.citizenCoverIndex = null; // 12/9
    // 11/21: start downloading the character covers now, so they're ready by the time someone taps a person.
    if (this.active) this.hotspot?.characters?.filter((c) => !c.comingSoon).forEach((c) => CharacterCoverComponent.preload(c));
  }

  showGuide() {
    this.view = 'guide';
  }
  showStory() {
    this.view = 'story';
  }
  showCharacters() {
    // Always show the People list first; tapping a person there opens their comic cover (openCover).
    // (Tried 11/11: one character went straight to the cover. Kept for reference.)
    // if (this.hotspot.characters?.length === 1) {
    //   this.openCover(0);
    //   return;
    // }
    this.view = 'characters';
  }
  showChallenge() {
    this.view = 'challenge';
  }

  /** First letter(s) shown in place of a photo until one is uploaded. */
  initials(name: string): string {
    return name.replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }

  close() {
    this.closed.emit();
  }

  onChallengeFinished() {
    // Stay on the results screen inside the trivia component; user closes via modal close button.
  }
}
