import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CharacterCoverComponent } from '../character-cover/character-cover.component';
import { CharacterLinkService, LinkedCharacter } from '../../services/character-link.service';

/**
 * 12/9: Where people buy a cover (your Gumroad product link). While it's null, the "Be in the Atlas" tile stays hidden.
 * e.g. 'https://yourname.gumroad.com/l/atlas-cover'
 */
export const BUY_COVER_URL: string | null = 'https://iveyroofin.gumroad.com/l/jointheatlas'; // 12/9 your Gumroad product; was: null

/**
 * 12/9: shows a character's comic cover when the game is opened from a character link (?person=jules-redrun).
 * It's the same cover screen as tapping someone in a People list, plus neighbors, others in the city
 * and Explore / Play buttons under the story. Lives in the app shell, so it works from the home page
 * whether or not that place is unlocked for this player.
 */
@Component({
  selector: 'app-character-link',
  standalone: true,
  imports: [CommonModule, CharacterCoverComponent],
  template: `
    <!-- One cover at a time: picking a neighbor swaps it, and the coin flip plays again. -->
    <ng-container *ngFor="let o of shown; trackBy: byId">
      <app-character-cover
        [character]="o.character"
        [locationName]="o.placeName"
        [cityName]="o.issueLabel"
        [issue]="o.issue"
        [scanned]="o.scanned"
        [linkMode]="true"
        [cityLabel]="o.cityName"
        [neighbors]="links.neighbors(o)"
        [alsoInCity]="links.alsoInCity(o)"
        [buyLink]="buyLink"
        [shareLink]="shareLinkFor(o.character.id)"
        (pick)="links.openById($event)"
        (explore)="links.explore()"
        (playAtlas)="links.playAtlas()"
        (closed)="links.close()"
      ></app-character-cover>
    </ng-container>
  `,
})
export class CharacterLinkComponent {
  readonly buyLink = BUY_COVER_URL;
  constructor(public links: CharacterLinkService) {}
  get shown(): LinkedCharacter[] {
    const o = this.links.open();
    return o ? [o] : [];
  }
  shareLinkFor(id: string): string {
    return CharacterLinkService.linkFor(id, false);
  }
  byId(_: number, o: LinkedCharacter) {
    return o.character.id;
  }
}
