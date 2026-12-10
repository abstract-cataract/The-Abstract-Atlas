// ---------------------------------------------------------------------------
// Domain models for Baltimore Artifact Hunt.
// Mirrors the structure from the game bible:
//   Location (Inner Harbor, Federal Hill, Pigtown, ...)
//     -> Hotspots (restaurants, bars, convenience stores, ...)
//         -> Challenge (trivia questions and/or a mini-game)
//         -> Badge earned on completion
//   Players scan a QR code at a hotspot's poster to open its challenge here.
// ---------------------------------------------------------------------------

export interface TriviaQuestion {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  /** Seconds allowed to answer (15s per question since 11/11; was 10). */
  timeLimitSeconds: number;
  /** Optional picture shown above the question. Path under public/, e.g. 'images/trivia/ctc-station.jpg'. */
  image?: string;
  /** Optional line shown after any wrong answer, e.g. "Ok, well that's DEFINITELY not right." */
  wrongResponse?: string;
  /** Optional line shown after the right answer. */
  correctResponse?: string;
  /** Optional line per choice (same order as choices; null = use the lines above). Wins over the others. */
  choiceResponses?: (string | null)[];
  /** 11/21: choices that still count as right, but for half the points (shown yellow). */
  halfCredit?: number[];
  /** 11/21: where the picture came from (the small "i" on the picture). */
  imageCredit?: { text: string; url: string };
}

export interface Badge {
  id: string;
  name: string;
  /** Emoji or icon key used until real art is dropped in. */
  icon: string;
  description: string;
}

export interface HotspotStory {
  title: string;
  body: string;
  footer?: string;
}

/** A person from a location's lore: a picture and a short story about who they are. */
export interface Character {
  id: string;
  name: string;
  /** Image path under public/ (e.g. 'images/characters/jesus-saves-guy.jpg'). Omit until the photo is uploaded. */
  photo?: string;
  /**
   * 12/10: small round face picture (about 192x192 webp) for the People list and the Neighbors / Also in tiles.
   * Much lighter than the full cover art, so phones don't have to shrink a 2000px picture while the cover flips.
   */
  thumb?: string;
  /** Short story about who they are. */
  story: string;
  /** Comic cover page (11/11), all optional: */
  /** One or two lines shown in the box under the name. */
  bio?: string;
  /** The full story. Separate paragraphs with a blank line. Falls back to `story`. */
  fullStory?: string;
  /** Small line at the bottom, e.g. "Spotted near Trade & Tryon". */
  spotted?: string;
  /** Cover layer 1, the setting: path under public/, e.g. 'images/characters/jesus-saves-guy-bg.jpg' (2:3, 1200 x 1800). */
  coverBackground?: string;
  /** Cover layer 2, the person cut out: e.g. 'images/characters/jesus-saves-guy.png' (same size, transparent). */
  coverArt?: string;
  /** Optional cover layer 3 (11/18), e.g. a flag or prop on its own layer: 'images/characters/jules-redrun-flag.png' (same size, transparent). Sits behind the person. */
  coverFlag?: string;
  /** Issue number on the cover tag. Defaults to the character's place in the list (No. 1, No. 2...). */
  issue?: number;
  /** 12/7: what the cover's issue tag says above the number, e.g. 'Uptown'. Defaults to the city name (e.g. 'Queen City'). */
  issueLabel?: string;
  /** Listed with a "Coming soon" tag; their cover doesn't open yet (e.g. while their picture is being drawn). */
  comingSoon?: boolean;
  /**
   * 12/10: a Visitor: a Citizen from a city that isn't in the Atlas yet, e.g. 'Chicago'.
   * Put them in the `citizens` of the place they picked to visit; they show as "Visiting <place> · from Chicago".
   * When their city gets built, move them to its citizens and remove this line.
   */
  visitingFrom?: string;
}

export type ChallengeType = 'trivia' | 'mini-game';

export interface Hotspot {
  id: string;
  locationId: string;
  name: string;
  /** e.g. "restaurant" | "bar" | "convenience store" */
  category: string;
  founded?: string;
  knownFor?: string;
  guideBlurb: string;
  story: HotspotStory;
  challengeType: ChallengeType;
  triviaQuestions?: TriviaQuestion[];
  badge: Badge;
  /** People of this place (lore). Optional: the guide shows "coming soon" when empty. */
  characters?: Character[];
  /**
   * 12/9: Citizens of this place: people who bought a cover (no long story). Shown under the story characters
   * in the People list. Same fields as a character: { id, name, story: 'their quote', coverBackground, coverArt, photo? }.
   * Their issue number continues after the story characters unless `issue` is set.
   */
  citizens?: Character[];
  /** Hotspot ids that must be completed before this one unlocks. Empty = unlocked from the start. */
  unlockRequires: string[];
  /** Position of the beacon within the parallax scene, as % of scene width/height. */
  position: { xPct: number; yPct: number };
  /** Where this place's house sits in its CITY's scene (the city page shows every location's house). */
  cityPosition?: { xPct: number; yPct: number };
}

export interface CityLocation {
  id: string;
  name: string;
  tagline: string;
  /** Which city this location belongs to (see CITIES). */
  cityId?: string;
  /** 0-1 completion percentage, derived at runtime from hotspot progress. */
  hotspotIds: string[];
  /** Shown on the map as "Coming soon" and can't be opened by anyone (guests or accounts) yet. */
  comingSoon?: boolean;
}

export interface LeaderboardEntry {
  playerName: string;
  locationId: string;
  score: number;
  rank?: number;
}

export interface PlayerHotspotResult {
  hotspotId: string;
  completed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  /** Sum of per-question time-based points. */
  score: number;
  badgeEarned: boolean;
}

/** A city on the home page. Clicking it opens its parallax scene, with one house per location. */
export interface City {
  id: string;
  name: string;
  tagline: string;
  locationIds: string[];
  /** Shown on the home page as "Coming soon" and can't be opened yet. */
  comingSoon?: boolean;
}
