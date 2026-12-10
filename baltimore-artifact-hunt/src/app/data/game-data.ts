import { City, CityLocation, Hotspot } from '../models/game.models';

// ---------------------------------------------------------------------------
// Seed content, sourced from the "Abstract Cataract — Baltimore Artifact
// Hunt" game bible. Each location currently ships with ONE hotspot (the
// beacon that already existed in the original Inner Harbor prototype); add
// more hotspot objects to a location's array as real restaurant/bar/store
// partners come on board. Trivia questions below are PLACEHOLDER copy —
// swap in real history/art facts before this goes live.
// ---------------------------------------------------------------------------

// WHO CAN PLAY WHAT (MVP, 4 locations):
//   Charm City:  Ridgely's = guests,  Inner Harbor = unlocks at sign-up
//   Queen City:  Uptown = guests,     University = unlocks at sign-up
// 11/20 release: Ridgely's + University City open to guests; Uptown + Inner Harbor are coming soon.
//   Federal Hill and NoDa are commented out below (off the map for now).
// The server enforces this in server/src/content.ts (guestAccessible / comingSoon). Keep both in sync.
export const CITY_LOCATIONS: CityLocation[] = [
  // ---- Charm City (Baltimore) ----
  // Ridgely's replaced Pigtown and is the first open location (guests can play it), so it is listed first.
  {
    id: 'ridgelys',
    cityId: 'baltimore',
    name: "Ridgely's",
    tagline: 'Rowhouses in the shadow of Camden Yards',
    hotspotIds: ['ridgelys-beacon'],
    // comingSoon: true, // first release (11/17) was Queen City only; open again 11/20
  },
  {
    id: 'inner-harbor',
    cityId: 'baltimore',
    name: 'Inner Harbor',
    tagline: "Baltimore's historic waterfront heart",
    hotspotIds: ['inner-harbor-beacon'],
    comingSoon: true, // first release (11/17) is Queen City only
  },
  // Federal Hill is off the map for now (11/11). Uncomment to bring it back.
  // {
  //   id: 'federal-hill',
  //   cityId: 'baltimore',
  //   name: 'Federal Hill',
  //   tagline: 'Rowhouses, a hilltop park, and harbor views',
  //   hotspotIds: ['federal-hill-beacon'],
  //   comingSoon: true,
  // },
  // Pigtown was replaced by Ridgely's. Kept here for reference.
  // {
  //   id: 'pigtown',
  //   cityId: 'baltimore',
  //   name: 'Pigtown',
  //   tagline: "Baltimore's old railroad and stockyard district",
  //   hotspotIds: ['pigtown-beacon'],
  // },
  // ---- Charlotte ----
  {
    id: 'uptown',
    cityId: 'charlotte',
    name: 'Uptown',
    tagline: "Charlotte's skyline, the Queen City's core",
    hotspotIds: ['uptown-beacon'],
    // was: comingSoon: true, // 11/20 release: locked for now
    // 12/7: Uptown open, so the Jesus Saves Guy can be met
  },
  {
    id: 'university',
    cityId: 'charlotte',
    name: 'University City', // 11/20 release; was 'University'
    tagline: 'Where Education and Miseducation Collide',
    hotspotIds: ['university-beacon'],
  },
  // NoDa is off the map for now (11/11). Uncomment to bring it back.
  // {
  //   id: 'noda',
  //   cityId: 'charlotte',
  //   name: 'NoDa',
  //   tagline: "Charlotte's arts district, in an old mill village",
  //   hotspotIds: ['noda-beacon'],
  //   comingSoon: true,
  // },
];

/** Cities shown on the home page. Queen City (Charlotte) first, then Charm City (Baltimore). Ids stay the same. */
export const CITIES: City[] = [
  {
    id: 'charlotte',
    name: 'Queen City',
    tagline: 'Charlotte: Uptown and University City', // 11/20 release; was 'Charlotte: Uptown and University'
    locationIds: ['uptown', 'university'], // NoDa removed for now: 'noda'
  },
  {
    id: 'baltimore',
    name: 'Charm City',
    tagline: "Baltimore: Ridgely's and the Inner Harbor",
    // comingSoon: true, // first release (11/17) was Queen City only; Charm City open again 11/20
    locationIds: ['ridgelys', 'inner-harbor'], // Federal Hill removed for now: 'federal-hill'
  },
];

export const HOTSPOTS: Hotspot[] = [
  {
    id: 'inner-harbor-beacon',
    locationId: 'inner-harbor',
    name: 'Inner Harbor',
    category: 'landmark',
    founded: '1729',
    knownFor: 'Piers & Pavilions',
    // was: "Baltimore's Inner Harbor is the historic waterfront heart of the city — once a working port, now a lively promenade of piers, museums, and pavilions ringing the water."
    guideBlurb: "Baltimore's Inner Harbor is the historic waterfront heart of the city.",
    story: {
      title: 'Quiet Down Below',
      // was: 'PLACEHOLDER STORY COPY — replace with the official "Quiet Down Below" narrative from the game bible.'
      body: "As above, so below. What goes up, must come down. But what about something going down and never coming back up?",
      // was: '— a local Inner Harbor legend'
      footer: "-- Beware the Depths",
    },
    challengeType: 'trivia',
    triviaQuestions: [
      q("ih-1", "The ship docked at the Inner Harbor was the last all-sail warship the U.S. Navy built. What's its name?", ["USS Constellation", "USS Constitution", "USS Maryland", "Pride of Baltimore"], 0, { image: "images/trivia/ih-1.svg" }),
      q("ih-2", "What's the name of the googly-eyed machine that eats trash where the Jones Falls meets the harbor?", ["Mr. Trash Wheel", "Captain Trash Can", "The Harbor Muncher", "Sir Scoops-a-Lot"], 0, { image: "images/trivia/ih-2.svg" }),
      // q("ih-3", "Besides the river's current, what powers Mr. Trash Wheel?", ["Solar panels", "A wind turbine", "A diesel engine", "A giant hamster"], 0, { image: "images/trivia/ih-3.svg" }), // 11/20: 5 questions per location
      // q("ih-4", "The World Trade Center on the harbor is the world's tallest building with how many equal sides?", ["5", "4", "6", "8"], 0, { image: "images/trivia/ih-4.svg" }), // 11/20: 5 questions per location
      q("ih-5", "Which giant red neon sign glows across the water at night?", ["Domino Sugars", "Natty Boh", "Old Bay", "Utz"], 0, { image: "images/trivia/ih-5.svg" }),
      // q("ih-6", "Which Inner Harbor building has a tropical rainforest on its roof?", ["The National Aquarium", "The Maryland Science Center", "Harborplace", "The Power Plant"], 0, { image: "images/trivia/ih-6.svg" }), // 11/20: 5 questions per location
      // q("ih-7", "The Harborplace pavilions first opened in what year?", ["1980", "1966", "1992", "2001"], 0, { image: "images/trivia/ih-7.svg" }), // 11/20: 5 questions per location
      q("ih-8", "The famous paddle boats on the harbor are shaped like what?", ["Dragons", "Ducks", "Swans", "Crabs"], 0, { image: "images/trivia/ih-8.svg" }),
      // q("ih-9", "In 1904, what disaster wiped out much of downtown near the old waterfront?", ["The Great Baltimore Fire", "A hurricane", "A flood", "An earthquake"], 0, { image: "images/trivia/ih-9.svg" }), // 11/20: 5 questions per location
      q("ih-10", "Baltimoreans put Old Bay on almost everything. What was it made for?", ["Steamed crabs", "Pizza", "French fries", "Popcorn"], 0, { image: "images/trivia/ih-10.svg", wrongResponse: "On THAT? Okay, maybe. But that's not what it was made for." }),
      // Before 11/12 (kept for reference):
      // q('ih-1', 'In what year was the Inner Harbor area founded?', ['1629', '1729', '1829', '1929'], 1),
      // q('ih-2', 'What once operated along the Inner Harbor before it became a promenade?', ['A working port', 'A railyard', 'A mining camp', 'A racetrack'], 0),
      // q('ih-3', 'Which of these is found ringing the Inner Harbor today?', ['Museums and pavilions', 'Vineyards', 'Ski lifts', 'Coal plants'], 0),
      // q('ih-4', 'The Inner Harbor is best described as:', ["A desert oasis", "Baltimore's historic waterfront", 'A mountain pass', 'An airport district'], 1),
      // q('ih-5', 'Local legend says sailors watch the water at dusk for:', ['A whale breach', 'An answering blink of light', 'A meteor shower', 'A foghorn choir'], 1),
    ],
    badge: {
      id: 'harbor-hero',
      name: 'Harbor Hero',
      icon: '🏆',
      description: 'Awarded for completing the Inner Harbor challenge.',
    },
    characters: [
      {
        id: 'lady-locness',
        // was: name: 'Lady Locness'
        name: 'Coming soon', // 11/20 release
        comingSoon: true,
        story: "The Harbor's Keeper",
      },
    ],
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 72, yPct: 56 }, // was 50: two houses per city, evenly spaced // 11/20: moved up to the middle of the screen and further apart so the names don't overlap on phones; was { xPct: 67, yPct: 78 }
  },
  {
    id: 'federal-hill-beacon',
    locationId: 'federal-hill',
    name: 'Federal Hill',
    category: 'landmark',
    knownFor: 'Hilltop Park & Harbor Views',
    guideBlurb:
      'Federal Hill Park sits atop a bluff overlooking the harbor, long used as a lookout point and now a favorite spot for skyline views.',
    story: {
      title: 'The Wonderful Park',
      body:
        'PLACEHOLDER STORY COPY — replace with the official "The Wonderful Park" narrative from the game bible.',
      footer: '— a local Federal Hill legend',
    },
    challengeType: 'trivia',
    triviaQuestions: [
      q('fh-1', 'Federal Hill Park is best known for offering:', ['Harbor skyline views', 'Ski slopes', 'Desert dunes', 'A working farm'], 0),
      q('fh-2', 'Federal Hill sits on top of a:', ['Bluff / hill', 'Bridge', 'Tunnel', 'Pier'], 0),
      q('fh-3', 'Historically, Federal Hill was used as a:', ['Lookout point', 'Landing strip', 'Coal mine', 'Racetrack'], 0),
      q('fh-4', 'The neighborhood around Federal Hill is known for its:', ['Rowhouses', 'Skyscrapers', 'Vineyards', 'Wind farms'], 0),
      q('fh-5', 'Federal Hill overlooks which body of water?', ['The harbor', 'The Chesapeake Bay bridge', 'A mountain lake', 'The Susquehanna'], 0),
    ],
    badge: {
      id: 'hilltop-adventurer',
      name: 'Hilltop Adventurer',
      icon: '⛰️',
      description: 'Awarded for completing the Federal Hill challenge.',
    },
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 80, yPct: 56 }, // 11/20: moved up to the middle of the screen; was yPct 78
  },
  {
    id: 'ridgelys-beacon',
    locationId: 'ridgelys',
    name: "Ridgely's",
    category: 'landmark',
    // was: 'Rowhouses beside Camden Yards'
    knownFor: "\"You mean Pigtown?\", Babe Ruth's Birthplace (Museum), Tiny Land Oasis",
    guideBlurb:
      "Ridgely's Delight is a small neighborhood of 19th-century rowhouses tucked between Oriole Park at Camden Yards and the University of Maryland, Baltimore. Babe Ruth was born here, on Emory Street.",
    story: {
      title: "A Ridgely's Story",
      body: "PLACEHOLDER STORY COPY — replace with the Ridgely's story.",
      // was: "— a local Ridgely's legend"
      footer: "— Sweet & Sour",
    },
    challengeType: 'trivia',
    triviaQuestions: [
      // 11/23: + wrongResponse
      q("rd-1", "Which baseball legend was born on Emory Street in Ridgely's Delight?", ["Babe Ruth", "Cal Ripken Jr.", "Jackie Robinson", "Lou Gehrig"], 0, { image: "images/trivia/rd-1.svg", wrongResponse: "Not quite." }),
      // q("rd-2", "Babe Ruth's father ran a saloon on Conway Street. What part of Camden Yards sits there now?", ["Left-center field", "Home plate", "The visitors' dugout", "The Eutaw Street warehouse"], 0, { image: "images/trivia/rd-2.svg" }), // 11/20: Ridgely's has 5 questions
      // q("rd-3", "Two stadiums sit a short walk from Ridgely's. Which teams play in them?", ["The Orioles and the Ravens", "The Orioles and the Colts", "The Nationals and the Ravens", "The Orioles and the Blast"], 0, { image: "images/trivia/rd-3.svg" }), // 11/20: Ridgely's has 5 questions
      // 11/21: replaces the "Maryland" question (kept below). Photo from Wikimedia Commons (CC BY-SA 3.0): both stadiums are on the left.
      // 11/23: + wrongResponse
      q("rd-11", "How far apart are the Orioles' stadium and the Ravens' stadium?", ["Right next door", "About a mile apart", "Across the harbor", "Opposite ends of the city"], 0, { image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Baltimore_Aerial.JPG/1024px-Baltimore_Aerial.JPG", imageCredit: { text: "Photo by Fletcher6, Wikimedia Commons, CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Baltimore_Aerial.JPG" }, wrongResponse: "Nope! If you stand close enough to either stadium, you can hear the birds in the other one. They're only about 3 blocks apart!" }),
      // was: q("rd-4", "How does a born-and-raised Baltimorean say 'Maryland'?", ["Merlin", "Mary-land", "Mare-uh-land", "Murr-land"], 0, { image: "images/trivia/rd-4.svg", wrongResponse: "Hon, nobody from Baltimore says it like that." }),
      // 11/23: + wrongResponse
      q("rd-5", "When a home run lands on Eutaw Street, what marks the spot?", ["A bronze plaque in the ground", "An orange painted O", "A brick with the batter's name", "Nothing. They keep the ball"], 0, { image: "images/trivia/rd-5.svg", wrongResponse: "Nah! Look down next time you're walking Eutaw." }),
      // 11/23: + wrongResponse
      q("rd-6", "Who is the only player to hit the B&O Warehouse on the fly?", ["Ken Griffey Jr.", "Cal Ripken Jr.", "Mark McGwire", "Chris Davis"], 0, { image: "images/trivia/rd-6.svg", wrongResponse: "Only one person has ever done it, and it wasn't them." }),
      // 11/23: + response lines; question was "...what do fans shout at \"Oh, say does that star-spangled...\"?"
      q("rd-7", "During the national anthem at a Baltimore Orioles game, what do fans yell at one part?", ["\"O!\"", "\"Birds!\"", "\"Hon!\"", "\"Play ball!\""], 0, { image: "images/trivia/rd-7.svg", correctResponse: "The most electric, spine-chilling sound in baseball!", wrongResponse: "\"O!\" - say does that star-spangled..." }),
      // q("rd-8", "Which former Oriole has a barbecue stand on Eutaw Street?", ["Boog Powell", "Brooks Robinson", "Jim Palmer", "Eddie Murray"], 0, { image: "images/trivia/rd-8.svg" }), // 11/20: Ridgely's has 5 questions
      // q("rd-9", "In 1792, part of the Ridgely's Delight land was renamed Fayetteville to honor which French hero?", ["The Marquis de Lafayette", "Napoleon", "Rochambeau", "Joan of Arc"], 0, { image: "images/trivia/rd-9.svg" }), // 11/20: Ridgely's has 5 questions
      // q("rd-10", "Which train station sits right by Ridgely's, behind the warehouse?", ["Camden Station", "Penn Station", "President Street Station", "Union Station"], 0, { image: "images/trivia/rd-10.svg" }), // 11/20: Ridgely's has 5 questions
      // Before 11/12 (kept for reference):
      // q('rd-1', "Which baseball legend was born on Emory Street in Ridgely's Delight?", ['Babe Ruth', 'Cal Ripken Jr.', 'Jackie Robinson', 'Lou Gehrig'], 0),
      // q('rd-2', "Babe Ruth's father ran a saloon on Conway Street. What part of Camden Yards sits there now?", ['Left-center field', 'Home plate', "The visitors' dugout", 'The Eutaw Street warehouse'], 0),
      // q('rd-3', "Two stadiums sit a short walk from Ridgely's. Which teams play in them?", ['The Orioles and the Ravens', 'The Orioles and the Colts', 'The Nationals and the Ravens', 'The Orioles and the Blast'], 0),
      // q('rd-4', "How does a born-and-raised Baltimorean say 'Maryland'?", ['Merlin', 'Mary-land', 'Mare-uh-land', 'Murr-land'], 0),
    ],
    badge: {
      id: 'delight-seeker',
      name: 'Delight Seeker',
      icon: '⚾',
      description: "Awarded for completing the Ridgely's challenge.",
    },
    characters: [
      {
        id: 'ray-vin',
        // was: name: 'Ray Vin'
        name: 'Coming soon', // 11/20 release
        comingSoon: true,
        story: 'someone who can trance you into a conversation',
      },
    ],
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 25, yPct: 56 }, // was 20: two houses per city, evenly spaced // 11/20: moved up to the middle of the screen and further apart so the names don't overlap on phones; was { xPct: 33, yPct: 78 }
  },
  // Pigtown was replaced by Ridgely's. Its hotspot below is no longer listed on the map (no location points to it).
  {
    id: 'pigtown-beacon',
    locationId: 'pigtown',
    name: 'Pigtown',
    category: 'landmark',
    knownFor: 'Railroad & Stockyard History',
    guideBlurb:
      "Pigtown takes its name from the 19th-century stockyards near the B&O Railroad, where livestock were driven through the streets to slaughterhouses.",
    story: {
      title: 'Not Your Farm',
      body:
        'PLACEHOLDER STORY COPY — replace with the official "Not Your Farm" narrative from the game bible.',
      footer: '— a local Pigtown legend',
    },
    challengeType: 'trivia',
    triviaQuestions: [
      q('pt-1', 'Pigtown got its name from nearby:', ['Stockyards', 'Vineyards', 'Shipyards', 'Coal yards'], 0),
      q('pt-2', 'Which railroad is historically tied to Pigtown?', ['B&O Railroad', 'Amtrak Acela', 'Union Pacific', 'Orient Express'], 0),
      q('pt-3', 'Livestock in old Pigtown were driven toward:', ['Slaughterhouses', 'The harbor docks', 'A racetrack', 'A church fair'], 0),
      q('pt-4', 'Pigtown is a neighborhood in which city?', ['Baltimore', 'Philadelphia', 'Richmond', 'Pittsburgh'], 0),
      q('pt-5', "Pigtown's history is most tied to which century?", ['19th century', '21st century', '17th century', '12th century'], 0),
    ],
    badge: {
      id: 'oink-patroller',
      name: 'Oink Patroller',
      icon: '🐖',
      description: 'Awarded for completing the Pigtown challenge.',
    },
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 80, yPct: 56 }, // 11/20: moved up to the middle of the screen; was yPct 78
  },

  // ---------------------------------------------------------------------------
  // CHARLOTTE. Story text and character bios are PLACEHOLDERS until the real copy is written.
  // Trivia is a first draft of well-known facts: fact-check before launch.
  // `cityPosition` is where the house sits in the city scene (x = 33 / 67 with two locations per city; was 20 / 50 / 80).
  // To add a person to a place: push { id, name, photo, story } into its `characters`.
  // ---------------------------------------------------------------------------
  {
    id: 'uptown-beacon',
    locationId: 'uptown',
    name: 'Uptown',
    category: 'landmark',
    // was: 'Skyline & the Trade/Tryon crossroads'
    knownFor: "Sports Hub, Limited Parking, \"I hope we don't get booted!\"",
    // was: "Uptown is Charlotte's downtown core, where the city's tallest towers rise around the crossing of Trade and Tryon streets."
    guideBlurb: "Uptown is Charlotte's downtown core, where roads go one-way and good and bad times are around every corner.",
    story: {
      title: 'The Queen at the Crossroads',
      // was: 'PLACEHOLDER STORY COPY — replace with the official Uptown story.'
      body: "Charlotte never calls it a night. Just because everything's closed doesn't mean nothing's open.",
      // was: '— a local Uptown legend'
      footer: "— a local of University City",
    },
    challengeType: 'trivia',
    triviaQuestions: [
      // q("up-1", "How many stops are on Charlotte's light rail, the LYNX Blue Line?", ["26", "18", "32", "41"], 0, { image: "images/trivia/up-1.svg" }), // 11/20: 5 questions per location
      q("up-2", "Which light rail stop drops you off in the heart of Uptown?", ["CTC/Arena", "Scaleybark", "Tom Hunter", "Old Pineville"], 0, { image: "images/trivia/up-2.svg" }),
      q("up-3", "Which Uptown bar has a downstairs dance room?", ["Retro", "The Rooftop", "Cellar Door", "The Library"], 0, { image: "images/trivia/up-3.svg" }),
      // q("up-4", "How many wards is Uptown split into?", ["4", "2", "6", "8"], 0, { image: "images/trivia/up-4.svg" }), // 11/20: 5 questions per location
      q("up-5", "What do you call someone from Charlotte?", ["A Charlottean", "A Charlottite", "A Queen Citizen", "A Charlotter"], 0, { image: "images/trivia/up-5.svg", wrongResponse: "Close, but a real local would know that one." }),
      // q("up-6", "Which British general called Charlotte \"a hornet's nest of rebellion\"?", ["Lord Cornwallis", "William Howe", "John Burgoyne", "Henry Clinton"], 0, { image: "images/trivia/up-6.svg" }), // 11/20: 5 questions per location
      q("up-7", "Locals call the corner of Trade and Tryon:", ["The Square", "The Crossroads", "The Plaza", "The Corner"], 0, { image: "images/trivia/up-7.svg" }),
      // q("up-8", "Charlotte is named after the wife of which British king?", ["George III", "Henry VIII", "Charles II", "William III"], 0, { image: "images/trivia/up-8.svg" }), // 11/20: 5 questions per location
      q("up-9", "Bronze statues of what animal guard the gates of the football stadium in Uptown?", ["Panthers", "Hornets", "Eagles", "Lions"], 0, { image: "images/trivia/up-9.svg" }),
      // q("up-10", "What sits on top of the tallest building in North Carolina, in Uptown?", ["A crown", "A dome", "A flagpole", "A glass pyramid"], 0, { image: "images/trivia/up-10.svg" }), // 11/20: 5 questions per location
      // Before 11/12 (kept for reference):
      // q('up-1', 'Charlotte is nicknamed the:', ['Queen City', 'Steel City', 'Motor City', 'Windy City'], 0),
      // q('up-2', 'Charlotte was named for the wife of which British king?', ['George III', 'Henry VIII', 'Louis XIV', 'Charles II'], 0),
      // q('up-3', "Charlotte's downtown core is commonly called:", ['Uptown', 'Midtown', 'Overtown', 'Crosstown'], 0),
      // q('up-4', 'The two main streets that cross at the center of Uptown are Trade Street and:', ['Tryon Street', 'Elm Street', 'Maple Street', 'Peachtree Street'], 0),
      // q('up-5', 'Charlotte is the county seat of which county?', ['Mecklenburg', 'Wake', 'Guilford', 'Durham'], 0),
      // q('up-6', 'Which British general called Charlotte "a hornet\'s nest of rebellion"?', ['Lord Cornwallis', 'William Howe', 'John Burgoyne', 'Henry Clinton'], 0),
      // q('up-7', 'Locals call the corner of Trade and Tryon:', ['The Square', 'The Crossroads', 'The Plaza', 'The Corner'], 0),
    ],
    badge: {
      id: 'queen-city-climber',
      // was: 'Queen City Climber'
      name: 'Panther Expert',
      icon: '🏙️',
      description: 'Awarded for completing the Uptown challenge.',
    },
    characters: [
      {
        id: 'jesus-saves-guy',
        // was: comingSoon: true, // until his picture is drawn
        // 12/7: his picture is drawn, so his cover opens like Jules's
        name: 'The "Jesus Saves!" Guy', // 12/7: back from 'Coming soon'
        // was: name: 'Coming soon', // 11/20 release
        // photo: 'images/characters/jesus-saves-guy.jpg', // <- uncomment once the picture is in public/images/characters/
        // was: 'PLACEHOLDER — a short story about who he is goes here.'
        story: 'Heard from afar, seen rarely',
        // fullStory: your full story (from the Google Doc) goes here; separate paragraphs with a blank line.
        // 12/7: his cover, Uptown No. 1, on the same Charlotte background as Jules
        coverBackground: 'images/characters/jules-redrun-bg.webp',
        // 12/10: 1000px wide copy (was 1354px), plenty for the cover on any screen. was: 'images/characters/jesus-saves-guy.webp'
        coverArt: 'images/characters/jesus-saves-guy-1000.webp',
        thumb: 'images/characters/jesus-saves-guy-thumb.webp', // 12/10: small face for round tiles
        issueLabel: 'Uptown',
        issue: 1,
      },
    ],
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 25, yPct: 56 }, // was 20: two houses per city, evenly spaced // 11/20: moved up to the middle of the screen and further apart so the names don't overlap on phones; was { xPct: 33, yPct: 78 }
  },
  {
    id: 'university-beacon',
    locationId: 'university',
    name: 'University City', // 11/20 release; was 'University'
    category: 'landmark',
    // was: 'Campus life & University City'
    knownFor: "GO NINERS!, Late-night Shenanigans, I don't think that sound was fireworks...",
    guideBlurb: 'Where education and miseducation collide.',
    // was (11/21): 'University City - where education and miseducation take notes next to each other in class, and a school for schools.  ',
    story: {
      // was: 'The Gold Rush Scholars'
      title: "Now You See Me, Now You See Me Again",
      body: 'Coming soon.',
      footer: '',
    },
    challengeType: 'trivia',
    triviaQuestions: [
      // 11/21: Prospector counts too, for half points (yellow). choiceResponses lines up with the choices.
      // 11/21: the "Clearly you've never made that walk." wrong-answer line was taken out.
      // 11/23: + wrongResponse
      q("un-1", "If you lived in Belk Hall, which building would be a nightmare to walk to?", ["Duke Centennial Hall", "Atkins Library", "The Student Union", "Prospector"], 0, { image: "images/trivia/un-1.svg", halfCredit: [3], choiceResponses: [null, null, null, "Ok, fine this one can count."], wrongResponse: "That's a stroll. Duke Centennial is a journey." }),
      // was: q("un-1", "If you lived in Belk Hall, which building would be a nightmare to walk to?", ["Duke Centennial Hall", "Atkins Library", "The Student Union", "Prospector"], 0, { image: "images/trivia/un-1.svg", wrongResponse: "Clearly you've never made that walk." }),
      // 11/23: + wrongResponse
      q("un-2", "What animal statue stands outside Woodward Hall?", ["An eagle", "A lion", "A horse", "A bear"], 0, { image: "images/trivia/un-2.svg", wrongResponse: "Walk past Woodward one more time." }),
      // 11/23: + wrongResponse
      q("un-3", "Which energy drink's trucks are usually rolling around UNC Charlotte's campus?", ["Red Bull", "Monster", "Celsius", "Bang"], 0, { image: "images/trivia/un-3.svg", wrongResponse: "Close, but they're blue and silver with a big ass can on the back." }),
      // 11/23: + wrongResponse
      q("un-4", "Which building did a deer once smash its way out of?", ["Woodward Hall", "Atkins Library", "Belk Hall", "The Student Union"], 0, { image: "images/trivia/un-4.svg", wrongResponse: "Not exactly. This deer had an interest in Computing and Informatics. It was there for some buck-end development." }),
      // q("un-5", "UNC Charlotte's athletic teams are called the:", ["49ers", "Tar Heels", "Wolfpack", "Blue Devils"], 0, { image: "images/trivia/un-5.svg" }), // 11/20: 5 questions per location
      // q("un-6", "The '49ers' name nods to which part of the region's history?", ["The gold rush", "The railroad boom", "The tobacco trade", "The shipbuilding era"], 0, { image: "images/trivia/un-6.svg" }), // 11/20: 5 questions per location
      // q("un-7", "UNC Charlotte began in 1946 as a college center for returning:", ["World War II veterans", "Bank employees", "Textile workers", "Race car drivers"], 0, { image: "images/trivia/un-7.svg" }), // 11/20: 5 questions per location
      // q("un-8", "Which light rail line was extended to UNC Charlotte in 2018?", ["The LYNX Blue Line", "The Red Line", "The Orange Line", "The Gold Line"], 0, { image: "images/trivia/un-8.svg" }), // 11/20: 5 questions per location
      // q("un-9", "The area around the campus, north of Uptown, is often called:", ["University City", "Old Town", "Harbor District", "The Heights"], 0, { image: "images/trivia/un-9.svg" }), // 11/20: 5 questions per location
      // 11/23: + wrongResponse
      q("un-10", "What's the name of UNC Charlotte's mascot?", ["Norm the Niner", "Rocky the Ram", "Sammy the Miner", "Goldie the Prospector"], 0, { image: "images/trivia/un-10.svg", wrongResponse: "Norm would not approve of this!" }),
      // Before 11/12 (kept for reference):
      // q('un-1', "UNC Charlotte's athletic teams are called the:", ['49ers', 'Tar Heels', 'Wolfpack', 'Blue Devils'], 0),
      // q('un-2', "The '49ers' name nods to which part of the region's history?", ['The gold rush', 'The railroad boom', 'The tobacco trade', 'The shipbuilding era'], 0),
      // q('un-3', 'UNC Charlotte began in 1946 as a college center for returning:', ['World War II veterans', 'Bank employees', 'Textile workers', 'Race car drivers'], 0),
      // q('un-4', 'The area around the campus, north of Uptown, is often called:', ['University City', 'Old Town', 'Harbor District', 'The Heights'], 0),
      // q('un-5', 'Which light rail line was extended to UNC Charlotte in 2018?', ['LYNX Blue Line', 'The Red Line', 'The Orange Line', 'The Gold Line'], 0),
    ],
    badge: {
      id: 'campus-scholar',
      // was: 'Campus Scholar'
      name: 'Scholarly Scholar',
      icon: '🎓',
      description: 'Awarded for completing the University City challenge.',
    },
    characters: [
      {
        id: 'jules-redrun',
        name: 'Jules Redrun',
        story: 'Everywhere and not',
        // 11/19: Jules's full story (blank lines = new paragraphs)
        // 11/19 new bio; the previous one is kept in the comment below
        // 11/23: Jules's story
        fullStory: `Everything seems normal.

You go about your day, foot by foot, car by bike, scooter by bus like everyone else.

You get your cookout trays and Chex and wings, but damnit…something doesn't feel right.

No sauces in the bags. (Well, that's actually pretty normal.) Jamming your foot into something you tried to avoid, losing your keys to the car when you're already late.

Inconvenience after inconvenience, happening to you, happening to others…
All the signs that he's around.

You've probably seen him, maybe talked to him without knowing so, or thought you heard his voice - from over here, there, everywhere… and not. Your barber, your bartender, your socks, your missing eye lash. He could be at your cook out, your friend's wedding, your dog's house. Hell, he's probably your Honda Civic outside right now, but he's out there somewhere, blending into your world right before your eyes. Jules Redrun, of just about everywhere, but a local of University City.

And he's always dressed for the occasion. Though, he could stand to switch up that tie every now and then.`,
        // was (11/23 earlier):         fullStory: `Everything seems normal.
        //
        // was (11/23 earlier): You go about your day, foot by foot like everyone else walking to and from classes.
        //
        // was (11/23 earlier): You get your cookout trays and Chex and wings, but damnit…something doesn't feel right.
        //
        // was (11/23 earlier): No sauces in the bags. (Well, that's actually pretty normal.) Jamming your foot into something you tried to avoid, losing your keys to the car when you're already late.
        //
        // was (11/23 earlier): Inconvenience after inconvenience, happening to you, happening to others…
        // was (11/23 earlier): All the signs that he's around.
        //
        // was (11/23 earlier): You've probably seen him, maybe talked to him without knowing so, or thought you heard his voice - from over here, there, everywhere… and not. Your barber, your bartender, your socks, your missing eye lash. He could be at your cook out, your friend's wedding, your dog's house. Hell, he's probably your Honda Civic outside right now, but he's out there somewhere, blending into your world right before your eyes. Jules Redrun, of just about everywhere, but a local of University City.
        //
        // was (11/23 earlier): Oh, and he's always dressed for the occasion. Though, he could stand to switch up that tie every now and then.`,
        // was (11/21):         fullStory: `Everything seems normal.
        //
        // was (11/21): You go about your day, foot by foot like everyone else walking to and from classes.
        //
        // was (11/21): You get your cookout trays and Chex and wings, but damnit…something doesn't feel right.
        //
        // was (11/21): No sauces in the bags. (Well, that's actually pretty normal.) Jamming your foot into something you tried to avoid, losing your keys to the car when you're already late.
        //
        // was (11/21): Inconvenience after inconvenience, happening to you, happening to others…
        // was (11/21): All the signs that he's around.
        //
        // was (11/21): Jules Redrun. You've probably seen him, maybe talked to him without knowing so, or thought you heard him speak - from here, there, everywhere… and not. Your barber, your bartender, your socks, your missing nail. He's at your cookout, tailgate, kickback. Hell, he's probably your Honda Civic outside right now, but he's out there somewhere, blending into your world right before your eyes.
        //
        // was (11/21): Oh, and he's always dressed for the occasion. Though, he could stand to switch up that tie every now and then.`,
        // was:         fullStory: `Everything may seem normal.
        //
        // was: You go about your day, foot by foot like everyone else.
        //
        // was: You get your cookout trays and Chex and wings, but damnit…something doesn't feel right.
        //
        // was: No sauces in the bags. (Well, that's actually pretty normal.) Jamming your foot into something you tried to avoid, losing the keys to your car when you're already late.
        //
        // was: Then it hits you, all the little inconveniences throughout the day only hit you. All the signs that he's around.
        //
        // was: Jules Redrun. You've probably seen him, maybe talked to him without knowing so, or thought you've heard him speak, because he's everywhere…and not. Your barber, your bartender, your socks, your missing nail. Hell, he's probably your Honda Civic outside right now, but he's out there somewhere, blending into your world right before your eyes.
        //
        // was: Oh, and he's always dressed for the occasion. He wears that tie like it gives him powers or something.`,
        // Cover layers (11/18). Same file names = just drop the full-size versions in public/images/characters/.
        // 11/21: smaller .webp copies (about half the size) so the cover opens faster on phones.
        // was: 'images/characters/jules-redrun-bg.jpg', '...-flag.png', '...redrun.png' (still in the folder)
        coverBackground: 'images/characters/jules-redrun-bg.webp',
        coverFlag: 'images/characters/jules-redrun-flag.webp',
        coverArt: 'images/characters/jules-redrun.webp',
        thumb: 'images/characters/jules-redrun-thumb.webp', // 12/10: small face for round tiles
      },
    ],
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 72, yPct: 56 }, // was 50: two houses per city, evenly spaced // 11/20: moved up to the middle of the screen and further apart so the names don't overlap on phones; was { xPct: 67, yPct: 78 }
  },
  {
    id: 'noda-beacon',
    locationId: 'noda',
    name: 'NoDa',
    category: 'landmark',
    knownFor: 'Galleries, music & mill-village history',
    guideBlurb: "NoDa, short for North Davidson, is Charlotte's arts district, built in and around an old textile mill village.",
    story: {
      title: 'Looms and Lights',
      body: 'PLACEHOLDER STORY COPY — replace with the official NoDa story.',
      footer: '— a local NoDa legend',
    },
    challengeType: 'trivia',
    triviaQuestions: [
      q('nd-1', 'NoDa is short for:', ['North Davidson', 'North Dallas', 'New Downtown', 'Northern Docks'], 0),
      q('nd-2', 'NoDa is best known as an:', ['Arts district', 'Airport district', 'Stockyard district', 'Financial district'], 0),
      q('nd-3', 'NoDa grew around a historic:', ['Textile mill village', 'Shipyard', 'Gold mine', 'Racetrack'], 0),
      q('nd-4', "Which crop's textile industry built the mill villages around Charlotte?", ['Cotton', 'Sugar cane', 'Rice', 'Wheat'], 0),
      q('nd-5', 'Today NoDa is popular for:', ['Galleries, breweries and live music', 'Ski slopes', 'Container ports', 'Coal plants'], 0),
    ],
    badge: {
      id: 'noda-artist',
      name: 'NoDa Artist',
      icon: '🎨',
      description: 'Awarded for completing the NoDa challenge.',
    },
    characters: [],
    unlockRequires: [],
    position: { xPct: 50, yPct: 78 },
    cityPosition: { xPct: 80, yPct: 56 }, // 11/20: moved up to the middle of the screen; was yPct 78
  },
];

// Optional 5th argument: { image, imageCredit, wrongResponse, correctResponse, choiceResponses, halfCredit }. Example:
//   q('up-8', 'Which stop drops you off here?', ['CTC', ...], 0, { image: 'images/trivia/ctc.jpg', wrongResponse: "Ok, well that's DEFINITELY not right." })
function q(id: string, prompt: string, choices: string[], correctIndex: number, extra: { image?: string; wrongResponse?: string; correctResponse?: string; choiceResponses?: (string | null)[]; halfCredit?: number[]; imageCredit?: { text: string; url: string } } = {}) {
  return { id, prompt, choices, correctIndex, timeLimitSeconds: 15, ...extra }; // was 10
}
