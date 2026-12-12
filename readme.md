# Bryan’s Bonkers Cruise Dash

A polished browser runner about being very late for the buffet. Original adult-sitcom cartoon characters and cruise destinations, two simple actions, and enough luggage to ruin everyone's day.

## Play

Choose **3D Deck** above the game for an over-the-shoulder run with animated 3D characters, port-specific lighting and the original panoramic artwork. **Classic** keeps the original Canvas view and is the default. The browser remembers your selection. All four departures share the same physics, records and challenges across views.

- **Jump:** Space, ↑, W, click/tap the game, or the Jump button. Hold for height, release for a shorter hop.
- **Duck:** ↓, S, Shift, or tap Duck. Duck automatically lasts a moment.
- **Pause:** P, Escape, or the pause button. Switching apps or rotating the screen pauses automatically.
- Jump luggage and buffet carts; duck seagulls. Later double baggage needs a well-timed held jump.
- Collect espresso martinis for a three-second protected speed boost. Choose Barbra to select her Morning Beer signature power instead; both give the same speed and protection.
- Collect donuts for streak multipliers. Clear obstacles and travel through five ports. At 1,250 m, complete the voyage and keep sailing.

Play as Bryan, Barbra, or Kyle. Dr. M joins the crew in 3D Deck. All four runners have the same abilities.

| Departure       | Loop                                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| Endless dash    | One life. Instant same-route retries; fresh routes from boarding.                  |
| Daily departure | Shared UTC daily seed and a saved daily personal best.                             |
| Pass & play     | 2–6 friends on the same device, same course, turn handoff, scoreboard and rematch. |
| Easy breezy     | Slower pace, three lives, separate practice record.                                |

Earn six passport stamps, chase personal bests, or share a result as a seeded friend challenge. Progress saves locally without accounts. Challenge targets are honor-system scores, not a global leaderboard.

## Develop

Requires Node 20.9+ (CI uses 22).

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:8080`. Use `PORT=8081 npm run dev` if needed. ES modules require serving over HTTP; opening the HTML as a `file:` URL is unsupported.

```sh
npm run validate      # syntax, asset/DOM contracts, tests, production build
npm run format:check  # formatting
npm run format        # format sources
npm run preview       # serve dist after a build
npm run art:prepare   # export approved PNG masters to runtime WebP
```

The 3D view loads a local Three.js bundle on demand and falls back to Classic without WebGL 2. Both servers use esbuild to bundle the module locally. No fonts or scripts come from a CDN. Prettier handles formatting; Sharp exports approved art masters with `npm run art:prepare`. Neither ships to players.

Development art inspector: open `/tools/art-review.html` to inspect poses, props, all five scrolling destinations, phone framing, and Espresso Rush. It does not ship in the production bundle.

## Delivery

`npm run build` creates an allowlisted `dist/` bundle, including the 3D modules and deck plans. Publish **dist**, not the repository root. The GitHub Pages workflow builds and validates before publishing. Relative paths support a repository subdirectory.

The same game runs in desktop, mobile, and tablet browsers. Production builds include home-screen install metadata and a content-versioned offline cache. Offline play requires one successful online load. Development stays uncached. Native store apps and cloud synchronization are not included; the previous Expo profile-sync demo and disconnected account prototype have been removed.

## Structure and iteration

- [AGENTS.md](AGENTS.md): agent instructions, module boundaries, invariants, commands.
- [Design review](docs/game-design-review.md): findings, changes, reasons, and remaining design uncertainty.
- [Art direction](docs/art-direction.md): sitcom style, production assets, source prompts and import contract.
- [Playtesting](docs/playtest.md): browser/device and human-fun checklist.
- `src/content.js`: characters, hazards, ports, stamps and tuning.
- `src/engine.js`: deterministic simulation; `src/game.js`: UI/input/run lifecycle.
- `src/deck.js`, `src/models.js` and `src/heads.js` render the Three.js chase camera, ship, crew and props.
- `src/renderer.js`: sprites, scenery and effects; `src/animation.js`: pose and parallax geometry; `src/audio.js`: synthesized sounds.
- `src/profile.js`: validated saves and legacy record preservation.
- `assets/cartoon/`: active compressed art; `source/`: original generated masters, excluded from deployment.
- `assets/images/`: earlier user artwork, preserved but excluded from the runtime and production bundle.

New scoring uses `bbcd:sketch:v1`; earlier `bbcd:profile:v2` data remains untouched. The old best is shown separately because the scoring systems are not comparable. Corrupt or unavailable storage falls back to an in-memory session.

The `buffet-2` ruleset adds Espresso Rush and full-size crouch clearance. Existing preferences and stamps survive; old scores are preserved as the previous-edition best, and competitive records start separately.

## Explore the ship

Select a character at boarding, then press **Explore in 3D**. Walk with the arrows, WASD, or the on-screen pad. Drag the scene to look around or use Q and R to turn. **E** interacts, **T** talks and **M** opens deck travel. Use **Friends** to chat. Only a friend invited with **Explore together** follows you along the corridor. They wait outside rooms until you return. Choose **Split up** to walk alone. Use **Log** to find friends’ requests or eat and drink what you collect. Rest in a cabin to switch between morning and sunset. The Rising Tide Bar links decks 5 and 8. The Ultimate Abyss connects deck 16 to the Boardwalk.

Exploration progress is saved separately per character under `bbcd:ship:v1:<character>`. The 3D world uses all 15 deck diagrams from the supplied 2021 HappyGayTravel / CruiseDeckPlans PDF. Choose a deck under **Decks** to arrive in its forward lobby. Walk ahead to explore, or use **Elevator & stairs** at the lobby to change levels. The elevator serves every deck. Stairs move one level at a time, directly between 12 and 14 where the numbering skips 13. **View current deck plan** opens the diagram with optional activity shortcuts. Approach a cabin door, press **E** or tap **Open**, then walk through. Inside you can close the door or rest. Numbered suites have a balcony beyond the sitting area, straight ahead. **Ship** switches to a draggable exterior model. **Walk** returns to your location.

The model compresses distances into walkable sections. Some rooms represent groups of cabins, and some attractions use shared models. The exterior, interiors, menus, activities, access, and day/night lighting are artistic interpretations. The Rising Tide connection on deck 8 is a game stop inferred from the moving bar, which the PDF labels on deck 5. The diagrams predate the ship’s launch and may differ from current sailings. Do not use the game for navigation.

### Tipsy Mode

In 3D, select Barbra or Kyle and open **Log → Tipsy Mode → The Lime & Coconut**. Choose the alcoholic special to drink it immediately. Ordinary bag drinks are alcohol-free. Bryan has no alcohol options.

The meter starts at 0/4. At 2/4 your steps become uneven and the camera rocks gently as you walk. The badge shows Relaxed, Tipsy, Wobbly or Last call. Each special adds one minute to the cartoon timer. Time passes even while away. At stage four the bar pauses service. Tap the badge to dance, jump to Spotlight Karaoke on deck 5, find a cabin or end the effect. Resting clears the effect. Friends remember the last tipsy performance or stumble. Reduced motion disables the sway and steering effects. The timer is a game mechanic and does not model real intoxication.
