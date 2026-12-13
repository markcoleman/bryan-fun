import { galleryHeight } from "./promenade-layout.js";
import {
  special,
  gait,
  level,
  serve,
  quip,
  reaction,
  song,
  moods,
  stepMs,
  adult,
} from "./tipsy.js";
import { CHARACTERS } from "./content.js";
import {
  decks,
  updateFriend,
  inLobby,
  adjacentDeck,
  roomDepth,
  nearby,
  stops,
  journal,
  deckOf,
  walk,
  clamp,
  requests,
  verbs,
} from "./ship.js";

// Yaw and sideways displacement frame the landmark when arriving from a deck pin.
const arrivalViews = new Map([
  ["pool", [0.46, 24]],
  ["ride", [0.35, 50]],
  ["Starbucks", [1.04, 133]],
  ["Café Promenade", [0.35, 50]],
  ["Johnny Rockets", [0.29, 46]],
  ["Boardwalk Dog House", [0.22, 34]],
  ["Sugar Beach", [0.19, 27]],
  ["Ultimate Abyss", [0.53, 54]],
  ["Wonder Dunes", [0.22, 36]],
]);

export function setupShip(selected, storage, audio, motion) {
  const $ = (id) => document.getElementById(id);
  const dialog = $("ship"),
    canvas = $("ocean"),
    sheet = $("sheet");
  const held = new Set(),
    sessions = new Map();
  let world, key, last, until, game, drag, companion, render;
  function save() {
    const { location, visited, items, quests, best, evening } = world;
    const raw = JSON.stringify({
      location: location.id,
      visited,
      items,
      quests,
      best,
      evening,
      party: world.party,
    });
    sessions.set(key, raw);
    try {
      storage?.setItem(key, raw);
    } catch {}
  }
  function toast(msg) {
    $("notice").textContent = msg;
    until = world.time + 4;
  }
  function clear() {
    held.clear();
    drag = null;
  }
  function back() {
    game = null;
    sheet.hidden = true;
    clear();
    dialog
      .querySelectorAll("header,footer,#mood")
      .forEach((e) => (e.inert = false));
    canvas.focus({ preventScroll: true });
  }
  function button(text, fn, active = false) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    b.classList.toggle("current", active);
    sheet.append(b);
    return b;
  }
  function panel(title, body) {
    clear();
    game = null;
    sheet.hidden = false;
    sheet.replaceChildren();
    dialog
      .querySelectorAll("header,footer,#mood")
      .forEach((e) => (e.inert = true));
    button("✕ Back", back).focus();
    const h = document.createElement("h2"),
      p = document.createElement("p");
    h.textContent = title;
    p.textContent = body;
    sheet.append(h, p);
    sheet.scrollTop = 0;
  }
  function setLookout(view) {
    world.lookout = view;
    world.lookoutHeading = world.yaw;
    $("walkHere").hidden = !view;
    const label =
      view === "gallery"
        ? "Upper gallery"
        : view
          ? "Starbucks"
          : world.deck.title;
    $("zone").textContent = "D" + world.deck.number + " · " + label;
    if (!view) world.pitch = clamp(world.pitch, 0.06, 1.08);
  }
  $("walkHere").onclick = () => {
    setLookout(null);
    canvas.focus();
  };
  function arrive(stop) {
    back();
    $("notice").textContent = "";
    const deck = deckOf(stop);
    world.overview = false;
    $("overview").textContent = "Ship";
    dialog.classList.remove("orbit");
    world.action = 0;
    world.performing = null;
    world.sip = 0;
    const changedDeck = world.deck !== deck;
    world.deck = deck;
    world.location = stop;
    world.yaw = (stop.facing === 1 ? 0 : Math.PI) - 0.08;
    world.pitch = 0.32;
    Object.assign(world.player, {
      openDoor: null,
      upstairs: false,
      elevation: 0,
      x: stop.x,
      y: 77,
      heading: world.yaw + Math.PI,
      moving: false,
    });
    const view = arrivalViews.get(stop.name) ?? arrivalViews.get(stop.type);
    if (view) {
      world.yaw -= view[0];
      world.player.x -= stop.facing * view[1];
      if (stop.name === "Starbucks") world.pitch = 0.13;
      world.player.heading = world.yaw + Math.PI;
    }
    if (
      ["Ultimate Abyss exit", "Central Park", "AquaTheater"].includes(stop.name)
    ) {
      world.yaw = -Math.PI / 2;
      world.pitch = 0.22;
      world.player.x -= 157;
      world.player.heading = Math.PI / 2;
    }
    if (changedDeck)
      world.people = CHARACTERS.filter(
        (p) => !p.deckOnly && p.id !== world.player.id,
      )
        .slice(0, 2)
        .map((p, i) => ({
          ...p,
          x:
            p.id === companion
              ? stop.x - 100
              : i
                ? deck.stops.at(-1).x - 92
                : 92,
          y: i ? 87 : 67,
          heading: i ? -2.4 : 0.74,
          stride: 0,
        }));
    setLookout(stop.name === "Starbucks" ? "street" : null);
    save();
    audio.play("port");
  }
  function finish(msg, action = 0) {
    back();
    if (!world.visited.includes(world.location.id))
      world.visited.push(world.location.id);
    world.action = action;
    if (action && world.lookout) setLookout(null);
    save();
    audio.play("snack");
    toast(msg);
  }
  function land(deck) {
    arrive(deck.stops[0]);
    world.yaw = -Math.PI / 2;
    Object.assign(world.player, { x: -265, heading: Math.PI / 2 });
    toast("Deck " + deck.number + " · Walk forward to explore");
  }
  function map(elevator = false) {
    panel(
      elevator ? "Elevator" : "Decks",
      "Choose a deck to arrive at its forward lobby.",
    );
    if (!elevator) button("View current deck plan", () => diagram(world.deck));
    for (const deck of [...decks].reverse()) {
      button(
        "Deck " + deck.number + " · " + deck.title,
        () => land(deck),
        deck === world.deck,
      );
    }
  }
  function lobby() {
    panel(
      "Forward lobby · Deck " + world.deck.number,
      "Take the stairs one level or choose a deck in the elevator.",
    );
    button("Elevator", () => map(true));
    for (const direction of [1, -1]) {
      const deck = adjacentDeck(world.deck, direction);
      if (deck)
        button(
          "Stairs " +
            (direction > 0 ? "up" : "down") +
            " · Deck " +
            deck.number +
            " · " +
            deck.title,
          () => land(deck),
        );
    }
  }
  function diagram(deck) {
    panel(
      "Deck " + deck.number,
      "2021 plan · Tap the diagram to travel to the nearest game stop. Gold marks your current stop.",
    );
    button("← Decks", () => map());
    const map = document.createElement("div");
    map.className = "plan";
    const image = new Image();
    image.alt = deck.title + " deck plan, bow at top";
    image.onload = () => {
      for (const s of deck.stops) {
        const pin = document.createElement("button");
        pin.style.left = (100 * s.left) / image.naturalWidth + "%";
        pin.style.top = (100 * s.top) / image.naturalHeight + "%";
        pin.title = s.name;
        pin.setAttribute("aria-label", s.side + " " + s.name);
        pin.classList.toggle("here", s === world.location);
        pin.onclick = () => arrive(s);
        map.append(pin);
      }
    };
    image.src = "assets/plans/" + deck.number + ".png";
    image.onclick = (e) => {
      const x = (e.offsetX * image.naturalWidth) / image.width,
        y = (e.offsetY * image.naturalHeight) / image.height;
      const distance = (s) => Math.hypot(s.left - x, s.top - y);
      arrive(deck.stops.reduce((a, b) => (distance(a) < distance(b) ? a : b)));
    };
    map.append(image);
    sheet.append(map);
  }
  function mood() {
    return level(world.party, Date.now());
  }
  function perform(karaoke) {
    const { player, party } = world;
    const n = mood();
    if (n) party.memory = karaoke ? "song" : "dance";
    world.sip = 0;
    world.performing = karaoke ? "song" : "dance";
    const line = karaoke
      ? song(player.id, n)
      : player.id === "barbra"
        ? "The handbag hustle!"
        : "The shortcut shuffle!";
    if (karaoke) finish(line, 6);
    else {
      back();
      world.action = 5;
      save();
      toast(line);
    }
    audio.play("boost");
  }
  function partyMenu() {
    const n = mood(),
      { player, party } = world;
    const seconds = Math.ceil(
      (party.until - Date.now() - (n - 1) * stepMs) / 1000,
    );
    panel(
      "Tipsy Mode",
      n
        ? moods[n] +
            " · " +
            n +
            "/4 · Drops one level in " +
            seconds +
            "s. Rest in a cabin to feel steady immediately."
        : "Choose a bar special to fill one segment. At 2/4 you start to weave. Each segment wears off after a minute.",
    );
    const bar = world.location;
    if (special(player.id, bar.name) && n < 4 && !inLobby(player))
      offerSpecial(bar);
    if (n) button("Dance with the crew", () => perform(false));
    button("Spotlight Karaoke · Deck 5", () =>
      arrive(stops.find((s) => s.name === "Spotlight Karaoke")),
    );
    button("The Lime & Coconut · Deck 15", () =>
      arrive(stops.find((s) => s.name === "The Lime & Coconut")),
    );
    if (n) {
      button("Find a cabin", () =>
        arrive(
          stops.find(
            (s) => s.type === "room" && s.number === world.deck.number,
          ) ?? stops.find((s) => s.type === "room"),
        ),
      );
      button("End Tipsy Mode now", () => {
        party.until = 0;
        world.action = 0;
        back();
        save();
        toast(player.name + " feels steady again.");
      });
    }
  }
  $("mood").onclick = partyMenu;
  function book() {
    panel(
      world.player.name + "’s log",
      world.visited.length +
        " of " +
        stops.length +
        " explored · Arcade best " +
        world.best +
        "/5 · Bag: " +
        (world.items.join(", ") || "empty"),
    );
    if (adult(world.player.id))
      button("Tipsy Mode · " + moods[mood()], partyMenu);
    for (const p of world.people) {
      const [item, place] = requests[p.id];
      button(
        world.quests.includes(p.id)
          ? "✓ " + p.name + " · Delivered"
          : p.name + " wants " + item + " → " + place,
        () =>
          world.items.includes(item) || world.quests.includes(p.id)
            ? chat(p)
            : arrive(stops.find((s) => s.name === place)),
      );
    }
    for (const item of world.items) {
      const source = stops.find((s) => s.options.includes(item));
      if (source.type === "shop") continue;
      button((source.type === "bar" ? "Drink " : "Eat ") + item, () => {
        world.items.splice(world.items.indexOf(item), 1);
        save();
        back();
        audio.play("snack");
        toast(world.player.name + " enjoyed " + item + "!");
      });
    }
    button("How to explore", () =>
      panel(
        "All aboard",
        "Walk with arrows, WASD, the pad. Drag to look around or turn with Q and R. E uses a venue, T talks to a friend, M opens decks. Walk to the forward lobby for the elevator and stairs. Use E to open cabin doors, then walk inside.  Try the Rising Tide Bar on 5 or 8, or slide from 16 to 6. Rest in a cabin to change the time of day.",
      ),
    );
    button("Return to boarding", () => dialog.close());
  }
  $("talk").textContent = "Friends";
  $("talk").onclick = () => {
    panel(
      "Friends",
      "Choose a friend to chat or invite one to walk with you. They’ll wait outside your room.",
    );
    for (const person of world.people)
      button(
        person.name + (person.id === companion ? " · Walking together" : ""),
        () => chat(person),
      );
  };
  function chat(p) {
    const [item, place, line] = requests[p.id],
      done = world.quests.includes(p.id);
    panel(
      p.name + " says…",
      world.player.name +
        "! " +
        reaction(p.id, world.player.id, mood(), world.party.memory) +
        " " +
        (done ? "You’re a lifesaver. Race you to the next stop?" : line),
    );
    const img = new Image();
    img.src = "assets/cartoon/" + p.id + "-portrait.webp";
    img.alt = "";
    sheet.querySelector("p").before(img);
    if (!done) {
      if (world.items.includes(item))
        button("Give " + item, () => {
          world.items.splice(world.items.indexOf(item), 1);
          world.quests.push(p.id);
          save();
          back();
          audio.play("boost");
          toast(
            p.name +
              ": Best cruise ever! " +
              (world.quests.length === 2
                ? "Both friends happy!"
                : "Thanks, " + world.player.name + "!"),
          );
        });
      else
        button("Take me to " + place, () =>
          arrive(stops.find((s) => s.name === place)),
        );
    }
    button(companion === p.id ? "Split up" : "Explore together", () => {
      companion = companion === p.id ? null : p.id;
      back();
      toast(p.name + (companion ? " joined you!" : " is exploring solo."));
    });
  }
  function memory(s) {
    panel(s.name, "Find the matching pairs. Flip two cards at a time.");
    const board = document.createElement("div");
    board.className = "pairs";
    sheet.append(board);
    const icons = ["★", "☀", "♫", "⚓", "★", "☀", "♫", "⚓"];
    for (let i = icons.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [icons[i], icons[j]] = [icons[j], icons[i]];
    }
    let flipped = [],
      matches = 0,
      turns = 0;
    icons.forEach((icon, i) => {
      const card = document.createElement("button");
      card.textContent = "?";
      card.setAttribute("aria-label", "Card " + (i + 1));
      board.append(card);
      card.onclick = () => {
        if (flipped.length === 2 || flipped.includes(card)) return;
        card.textContent = icon;
        card.setAttribute("aria-label", icon);
        flipped.push(card);
        if (flipped.length < 2) return;
        turns++;
        if (flipped[0].textContent === icon) {
          for (const c of flipped) {
            c.disabled = true;
            c.className = "current";
          }
          flipped = [];
          matches++;
          audio.play("snack");
          if (matches === 4)
            finish("All four pairs in " + turns + " turns!", 2);
        } else {
          audio.play("hit");
          setTimeout(() => {
            for (const c of flipped) {
              c.textContent = "?";
              c.setAttribute(
                "aria-label",
                "Card " + ([...board.children].indexOf(c) + 1),
              );
            }
            flipped = [];
          }, 640);
        }
      };
    });
  }
  function challenge(s) {
    panel(
      s.options[0] || "Pool sprint",
      "Hit the mint zone five times. Each hit speeds up the marker.",
    );
    const track = document.createElement("div"),
      marker = document.createElement("i");
    track.className = "track";
    track.append(marker);
    sheet.append(track);
    const hit = button("Go!   0 / 5", () => {
      if (!game) return;
      audio.play(Math.abs(game.x - 0.5) <= 0.11 ? "snack" : "hit");
      if (Math.abs(game.x - 0.5) <= 0.11) game.score++;
      game.tries++;
      hit.textContent =
        "Go!   " +
        game.score +
        " hits · " +
        (5 - game.tries) +
        " attempts left";
      if (game.tries === 5) {
        const score = game.score;
        world.best = Math.max(world.best, score);
        finish(s.name + " · " + score + "/5 · Best " + world.best + "/5", 1);
      }
    });
    game = { score: 0, tries: 0, phase: 0, x: 0, marker };
    hit.focus();
  }
  function offerSpecial(s) {
    const { player, party } = world,
      drink = special(player.id, s.name);
    if (!drink) return;
    if (mood() === 4) {
      button("Last call · Take a break", partyMenu);
      return;
    }
    button(
      "Drink " + drink + " now · Alcohol",
      () => {
        if (!serve(party, player.id, s.name, Date.now())) return;
        world.performing = null;
        world.sip = 1.65;
        finish(player.name + " · " + quip(player.id, mood()));
      },
      true,
    );
  }
  function use() {
    if (inLobby(world.player)) return lobby();
    const s = world.location,
      { name, type, options } = s;
    if (world.player.upstairs) return arrive(s);
    if (type === "room") {
      const p = world.player,
        depth = roomDepth(s, p);
      if (
        (depth < 1.83 && Math.abs(p.x - s.x) > 50) ||
        Math.abs(p.x - s.x) > 125 ||
        depth < -2.1
      )
        return toast("Walk to the door of " + name);
      if (Math.abs(depth - 1.83) < 0.48)
        return toast("Step clear of the doorway");
      const toggle = () => {
        p.openDoor = p.openDoor === s.id ? null : s.id;
        audio.play("port");
        back();
      };
      if (depth < 1.83) return toggle();
      panel(name, "Close the door for privacy or rest here.");
      button(p.openDoor === s.id ? "Close door" : "Open door", toggle);
    }
    if (type === "game") {
      panel(name, "Pick a cabinet. Match the cards or test your timing.");
      if (name === "Spotlight Karaoke")
        button("Sing a solo", () => perform(true));
      button("Memory reef", () => memory(s));
      button(options[0] + " · Timing", () => challenge(s));
      return;
    }
    if (type === "sport") return challenge(s);
    if (type !== "room")
      panel(name, "Deck " + s.number + " · " + world.deck.title);
    if (["food", "bar", "shop"].includes(type)) {
      const crew = ["Mia", "Theo", "Ana"][(s.x / 430) % 3];
      sheet.querySelector("p").textContent =
        crew +
        " · “" +
        world.player.name +
        ", " +
        (world.visited.includes(s.id)
          ? "back for seconds?"
          : "welcome aboard! What can I get you?") +
        "”";
      for (const item of options)
        button((type === "shop" ? "Collect " : "Order ") + item, () => {
          if (!world.items.includes(item)) world.items.push(item);
          finish(item + " added to your bag");
        });
      if (name === "Starbucks" && !world.lookout)
        button("Look around Starbucks", () => arrive(s));
      if (name === "Starbucks")
        button("View from the upper gallery", () => {
          back();
          world.yaw = -0.64;
          world.pitch = 0.51;
          Object.assign(world.player, {
            x: s.x - 7.5 * 20,
            y: 77 + 7.4 * 10,
            elevation: galleryHeight,
            upstairs: true,
            heading: world.yaw + Math.PI,
          });
          $("notice").textContent = "";
          setLookout("gallery");
        });
      if (type === "bar") {
        sheet.querySelector("p").textContent += " Bag drinks are alcohol-free.";
        offerSpecial(s);
      }
    } else if (type === "pool") {
      button("Dive in", () => {
        world.player.y = 77 - 50 * s.facing;
        world.player.x = s.x;
        finish("Swim with the direction pad · ↓ to climb out", 0.7);
      });
      button("Race the clock", () => challenge(s));
    } else if (type === "lift" || type === "slide") {
      if (type === "lift") offerSpecial(s);
      const dest = stops.find((o) =>
        type === "lift"
          ? o.type === "lift" && o !== s
          : o.name === "Ultimate Abyss exit",
      );
      button("Ride to deck " + dest.number, () => {
        finish("");
        arrive(dest);
        toast("Arrived · " + deckOf(dest).title);
      });
    } else if (type === "room" || type === "spa") {
      button(
        world.evening ? "Sleep until morning" : "Rest until sunset",
        () => {
          world.party.until = 0;

          world.action = 0;
          world.performing = null;
          world.evening = !world.evening;
          finish(
            world.evening
              ? "Golden hour on deck"
              : "Good morning, " +
                  world.player.name +
                  "! " +
                  reaction(
                    world.people[0].id,
                    world.player.id,
                    0,
                    world.party.memory,
                  ),
          );
        },
      );
    } else
      button(options[0] || "Hop on the carousel", () => {
        finish("Showtime with " + world.player.name + "!", 4);
        audio.play("boost");
      });
  }
  let animation, lastWidth, lastHeight;
  function frame(now) {
    if (!dialog.open) return;
    const dt = clamp((now - last) / 1000, 0, 0.12);
    last = now;
    const { player: p, deck } = world;
    const n = mood();
    if (n !== world.tipsy) {
      if (world.tipsy > n && sheet.hidden)
        toast(
          n
            ? "Feeling " + moods[n].toLowerCase() + " now."
            : "Steady on your feet again!",
        );
      world.tipsy = n;
      $("mood").hidden = !adult(p.id);
      $("mood").textContent = (n ? moods[n] : "Tipsy Mode") + " · " + n + "/4";
      $("mood").style.setProperty("--level", 25 * n + "%");
    }
    if (game) {
      game.phase += dt * (3.8 + game.score * 0.65);
      game.x = (1 - Math.cos(game.phase)) / 2;
      game.marker.style.left = game.x * 100 + "%";
    }
    if (sheet.hidden) {
      world.time += dt;
      if (world.time > until) $("notice").textContent = "";
    }
    if (sheet.hidden && world.overview) {
      world.orbit +=
        (Number(held.has("turnLeft")) - held.has("turnRight")) * dt * 2;
    } else if (sheet.hidden) {
      world.sip = Math.max(0, world.sip - dt);
      if (!world.action) world.performing = null;
      world.action = Math.max(0, world.action - dt);
      let dx = Number(held.has("right")) - held.has("left"),
        dy = Number(held.has("down")) - held.has("up");
      if (world.lookout && (dx || dy)) setLookout(null);
      world.yaw +=
        (Number(held.has("turnLeft")) - held.has("turnRight")) * dt * 2.35;
      const { yaw } = world;
      const { turn, pace } = gait(motion() ? n : 0, world.time);
      const direction = yaw + turn;
      const vx = pace * (dx * Math.cos(direction) + dy * Math.sin(direction)),
        vz = pace * (dy * Math.cos(direction) - dx * Math.sin(direction));
      for (let left = dt; left > 0; left -= 1 / 120)
        walk(p, deck, vx, vz, Math.min(left, 1 / 120));
      if (p.moving) p.heading = Math.atan2(vx, vz);
      const stop = nearby(deck, p.x, p.y, yaw);
      if (stop !== world.location) {
        world.location = stop;
        save();
      }
      for (const person of world.people)
        updateFriend(person, p, person.id === companion, dt);
      if (p.openDoor !== stop.id) p.openDoor = null;
      const text = p.upstairs
        ? "Visit downstairs · " + stop.name
        : inLobby(p)
          ? "Elevator & stairs"
          : stop.type === "room" && roomDepth(stop, p) < 1.83
            ? (p.openDoor === stop.id ? "Close" : "Open") + " · " + stop.name
            : verbs[stop.type] +
              " · " +
              stop.name +
              (deck.sections[stop.x / 430].length > 1 ? " · " + stop.side : "");
      if ($("use").textContent !== text) $("use").textContent = text;
    }
    if (
      sheet.hidden ||
      canvas.clientWidth !== lastWidth ||
      canvas.clientHeight !== lastHeight
    )
      render(
        motion()
          ? world
          : {
              ...world,
              time: 0,
              action: 0,
              tipsy: 0,
              sip: 0,
              performing: null,
            },
      );
    lastWidth = canvas.clientWidth;
    lastHeight = canvas.clientHeight;
    animation = requestAnimationFrame(frame);
  }
  canvas.tabIndex = -1;
  canvas.onpointerdown = (e) => {
    if (!sheet.hidden) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    if (world.overview) {
      world.orbit -= (e.clientX - drag.x) * 0.008;
      world.tilt = clamp(world.tilt + (e.clientY - drag.y) * 0.005, 0.12, 1.52);
      drag.x = e.clientX;
      drag.y = e.clientY;
      return;
    }
    world.yaw -= (e.clientX - drag.x) * 0.008;
    world.pitch = clamp(
      world.pitch + (e.clientY - drag.y) * 0.005,
      world.lookout ? -1.45 : 0.06,
      world.lookout ? 1.45 : 1.08,
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  for (const b of $("pad").children) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      held.add(b.dataset.dir);
    };
    b.onlostpointercapture = () => held.delete(b.dataset.dir);
  }
  const directions = {
    ArrowRight: "right",
    ArrowLeft: "left",
    ArrowUp: "up",
    ArrowDown: "down",
    KeyA: "left",
    KeyW: "up",
    KeyS: "down",
    KeyD: "right",
    KeyQ: "turnLeft",
    KeyR: "turnRight",
  };
  dialog.onkeydown = (e) => {
    if (!sheet.hidden) return;
    const dir = directions[e.code];
    if (dir) {
      e.preventDefault();
      held.add(dir);
    } else if (!e.repeat && !world.overview)
      ({ KeyE: use, KeyM: () => map(), KeyT: () => $("talk").click() })[
        e.code
      ]?.();
  };
  dialog.onkeyup = (e) => held.delete(directions[e.code]);
  dialog.oncancel = (e) => {
    if (!sheet.hidden) {
      e.preventDefault();
      back();
    }
  };
  window.addEventListener("blur", clear);
  $("overview").onclick = () => {
    clear();
    if (world.lookout) setLookout(null);
    world.overview = !world.overview;
    world.orbit = -0.59;
    world.tilt = 0.29;
    dialog.classList.toggle("orbit", world.overview);
    $("overview").textContent = world.overview ? "Walk" : "Ship";
    toast(world.overview ? "Drag to orbit · Walk to return" : "Back on deck");
  };
  $("guide").onclick = () => map();
  $("book").onclick = book;
  $("use").onclick = use;
  $("leave").onclick = () => dialog.close();
  $("explore").disabled = false;
  $("explore").onclick = async () => {
    audio.unlock();
    const char = selected();
    key = "bbcd:ship:v1:" + char.id;
    let raw = sessions.get(key);
    try {
      raw ??= storage?.getItem(key);
    } catch {}
    world = {
      ...journal(raw, char.id, Date.now()),
      player: { ...char, face: 1, stride: 0 },
      time: 0,
      action: 0,
    };
    companion = null;
    const launch = $("explore");
    if (!render) {
      const label = launch.textContent;
      launch.disabled = true;
      launch.textContent = "Boarding the ship…";
      try {
        const { createShip } = await import("./ship-art.js");
        render = await createShip(canvas);
      } catch (error) {
        console.error(error);
        alert(
          "The 3D ship could not load. Check the connection and WebGL support, then try again.",
        );
        return;
      } finally {
        launch.disabled = false;
        launch.textContent = label;
      }
    }
    dialog.showModal();
    arrive(world.location);
    toast("Drag to look · WASD to walk · E to interact");
    last = performance.now();
    cancelAnimationFrame(animation);
    frame(last);
  };
}
