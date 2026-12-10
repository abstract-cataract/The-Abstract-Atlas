import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccountBarComponent } from './components/account-bar/account-bar.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { ChallengeBannerComponent } from './components/challenge-banner/challenge-banner.component';
import { CharacterCoverComponent, COVER_LOGO_SRC } from './components/character-cover/character-cover.component'; // 12/7
import { HOTSPOTS } from './data/game-data'; // 12/7
import { CharacterLinkComponent } from './components/character-link/character-link.component'; // 12/9

@Component({
  selector: 'app-root',
  standalone: true,
  // 12/9: + CharacterLinkComponent (covers opened from QR-code links)
  // was: imports: [RouterOutlet, AccountBarComponent, AuthModalComponent, ChallengeBannerComponent], // 11/20: + ChallengeBannerComponent
  imports: [RouterOutlet, AccountBarComponent, AuthModalComponent, ChallengeBannerComponent, CharacterLinkComponent],
  template: `<router-outlet></router-outlet>
    <app-account-bar></app-account-bar>
    <app-auth-modal></app-auth-modal>
    <app-challenge-banner></app-challenge-banner>
    <app-character-link></app-character-link>`, // 12/9: + app-character-link
})
// was: export class AppComponent {}
export class AppComponent {
  constructor() {
    // 12/7: start loading every character's cover pictures as soon as the site opens,
    // so their covers are already in the browser cache when someone taps them.
    // Waits until the page itself has loaded (and the browser is idle) so it doesn't slow the first screen.
    const warm = () => {
      if (COVER_LOGO_SRC) new Image().src = COVER_LOGO_SRC;
      HOTSPOTS.flatMap((h) => h.characters ?? [])
        .filter((c) => !c.comingSoon)
        .forEach((c) => CharacterCoverComponent.preload(c));
    };
    const whenIdle = () =>
      'requestIdleCallback' in window ? (window as any).requestIdleCallback(warm, { timeout: 3000 }) : setTimeout(warm, 500);
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
  }
}
