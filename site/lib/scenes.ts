// Rooms of the virtual flagship. Hotspot x/y are percentages of the 1600x900 scene art,
// so the same data works on every screen size. In production these rows live in the
// `scenes` and `hotspots` tables and are edited from the admin.

export type HotspotKind = "product" | "story" | "event" | "room" | "link";

export type Hotspot = {
  id: string; // also the ?item= value for deep links
  x: number;
  y: number;
  label: string;
  kind: HotspotKind;
  /** How much of the photograph's width a close-up shows, in percent (default 34). */
  crop?: number;
  target: string; // product slug, story slug, event slug, room slug or href
};

export type Scene = {
  slug: "arrival" | "welcome" | "eat" | "play" | "heal" | "building";
  path: string;
  name: string;
  pillar?: "Eat." | "Play." | "Heal.";
  tagline: string;
  /** What the photograph shows (used as its alt text). */
  description: string;
  /** What we say to the visitor. */
  invitation: string;
  /** Horizontal point (percent) a phone screen starts centred on. */
  focusX?: number;
  /** Image layers, back to front, with how far each drifts for parallax (px). */
  layers?: { src: string; drift: number }[];
  /** A single photograph in place of layered art: base path (sizes are appended), pixel size of the
   *  largest file, the widths available, and which height (percent) to keep in view. */
  photo?: { base: string; widths: [number, number]; width: number; height: number; focusY: number };
  /** Words set over the photograph (the art itself carries no lettering). */
  signs?: { x: number; y: number; text: string }[];
  /** Label shown on the art: illustrations and concept renderings are always marked as such. */
  artLabel?: string;
  hotspots: Hotspot[];
};

export const SCENES: Scene[] = [
  {
    slug: "arrival",
    path: "/",
    name: "The Arrival",
    tagline: "The Art of Living Well",
    invitation: "Eat. Play. Heal. A Baltimore lifestyle house by The Rich Unkle.",
    description:
      "A historic Baltimore storefront in late-afternoon light: painted brick above a walnut shopfront, brass lamps, and the UNK'S sign over the door.",
    photo: { base: "/rooms/arrival-photo", widths: [1400, 2400], width: 2400, height: 2400, focusY: 72 },
    artLabel: "Concept rendering",
    focusX: 50,
    hotspots: [
      { id: "front-door", x: 49.6, y: 74.5, label: "Come on in", kind: "room", target: "welcome" },
      { id: "shop-window", x: 30.2, y: 72, label: "The Morning Ritual, in the window", kind: "link", target: "/market" },
      { id: "restoration-window", x: 69.4, y: 72, label: "Building UNK'S", kind: "room", target: "building" },
    ],
  },
  {
    slug: "welcome",
    path: "/house",
    name: "The Welcome Hall",
    tagline: "We've been expecting you.",
    invitation: "Every room in the house opens off this one. Take your time, look around, and mind the roses.",
    description:
      "The entry hall: four arched doorways, a walnut pedestal table with white and deep red roses and a sealed letter, a framed floor plan, a brass chandelier over a black and white marble floor.",
    focusX: 50,
    photo: { base: "/rooms/welcome-photo", widths: [1600, 2560], width: 2560, height: 1435, focusY: 50 },
    artLabel: "Concept rendering",
    signs: [
      { x: 20.2, y: 11.4, text: "Eat." },
      { x: 34.6, y: 11.4, text: "Heal." },
      { x: 65.6, y: 11.4, text: "Play." },
      { x: 80.2, y: 11.4, text: "The Market" },
    ],
    hotspots: [
      { id: "welcome-letter", crop: 40, x: 54.7, y: 63.4, label: "A letter from Unkle", kind: "story", target: "welcome-letter" },
      { id: "door-eat", x: 20.2, y: 52, label: "Eat. The Kitchen", kind: "room", target: "eat" },
      { id: "door-heal", x: 34.6, y: 52, label: "Heal. The Retreat", kind: "room", target: "heal" },
      { id: "door-play", x: 65.6, y: 52, label: "Play. The Social Club", kind: "room", target: "play" },
      { id: "door-market", x: 80.2, y: 52, label: "The Market", kind: "link", target: "/market" },
      { id: "plans", x: 50, y: 31, label: "Building UNK'S", kind: "room", target: "building" },
    ],
  },
  {
    slug: "eat",
    path: "/house/eat",
    name: "The Kitchen & Dining Room",
    pillar: "Eat.",
    tagline: "The art of nourishment.",
    invitation: "Something is always on the stove. Pull up to the island, pour yourself a cup, and see what Unkle is making.",
    description:
      "A working kitchen with hunter green cabinets and a marble island holding the Morning Ritual tins, an apron on the wall, and a long dining table set with candles.",
    focusX: 35,
    photo: { base: "/rooms/eat-photo", widths: [1600, 2560], width: 2560, height: 1435, focusY: 50 },
    artLabel: "Concept rendering",
    hotspots: [
      { id: "signature-coffee", x: 22.5, y: 71.5, label: "UNK'S Signature Coffee", kind: "product", target: "signature-coffee" },
      { id: "signature-hibiscus-tea", x: 30.3, y: 68.5, label: "UNK'S Signature Hibiscus Tea", kind: "product", target: "signature-hibiscus-tea" },
      { id: "signature-apron", x: 55.8, y: 55.4, label: "The Signature Apron", kind: "product", target: "signature-apron" },
      { id: "recipe-book", crop: 30, x: 41.5, y: 84.5, label: "From Unkle's Kitchen", kind: "story", target: "recipes" },
      { id: "cookie-tin", crop: 22, x: 44.6, y: 68.6, label: "Sweet Potato Cornbread Cookies", kind: "story", target: "cookies" },
      { id: "menu-board", crop: 26, x: 56.5, y: 41.5, label: "Prepared meals", kind: "story", target: "prepared-meals" },
      { id: "dining-table", crop: 38, x: 83.5, y: 69.3, label: "Private dining and catering", kind: "story", target: "private-dining" },
    ],
  },
  {
    slug: "play",
    path: "/house/play",
    name: "The Social Club",
    pillar: "Play.",
    tagline: "The art of gathering.",
    invitation: "Records, chess, and a room full of people worth knowing. Come for the evening. Stay for one more song.",
    description:
      "A walnut-paneled parlor: a record player, an invitation on a side table, a chess game in progress, a green velvet sofa, a letterman jacket on a brass stand, and shelves of books.",
    focusX: 45,
    photo: { base: "/rooms/play-photo", widths: [1600, 2560], width: 2560, height: 1435, focusY: 50 },
    artLabel: "Concept rendering",
    hotspots: [
      { id: "record-player", crop: 60, x: 10.1, y: 70, label: "At Unkle's: gatherings", kind: "story", target: "gatherings" },
      { id: "invitation", crop: 26, x: 30, y: 62.3, label: "An invitation", kind: "event", target: "midnight-at-unkles" },
      { id: "chessboard", crop: 36, x: 50.9, y: 85.2, label: "The art of gathering", kind: "story", target: "art-of-gathering" },
      { id: "jacket", crop: 30, x: 73, y: 47, label: "The Wardrobe", kind: "story", target: "wardrobe-preview" },
      { id: "bookshelf", crop: 28, x: 88.5, y: 20.8, label: "The Journal", kind: "story", target: "journal" },
    ],
  },
  {
    slug: "heal",
    path: "/house/heal",
    name: "The Retreat",
    pillar: "Heal.",
    tagline: "The art of living well.",
    invitation: "A quiet chair, a pot of hibiscus tea, and nowhere else to be. This is the room for slowing down.",
    description:
      "A quiet sunroom: a tall window onto a walled garden, a teapot and two cups of hibiscus tea, a linen reading chair, plants and a botanical print.",
    focusX: 50,
    photo: { base: "/rooms/heal-photo", widths: [1600, 2560], width: 2560, height: 1435, focusY: 50 },
    artLabel: "Concept rendering",
    hotspots: [
      { id: "garden-window", crop: 56, x: 35.7, y: 48.5, label: "The garden", kind: "story", target: "garden" },
      { id: "tea-service", x: 49.3, y: 86.6, label: "Hibiscus tea service", kind: "product", target: "signature-hibiscus-tea" },
      { id: "reading-chair", crop: 38, x: 75.7, y: 79.6, label: "The Art of Living Well", kind: "story", target: "living-well" },
      { id: "healthlink", crop: 26, x: 69, y: 44, label: "HealthLink360", kind: "story", target: "healthlink360" },
    ],
  },
  {
    slug: "building",
    path: "/house/building",
    name: "Building UNK'S",
    tagline: "The house, as it becomes itself.",
    invitation: "The flagship is a real historic building in Baltimore. Follow it here, from old brick to open doors.",
    description:
      "The restoration studio: original brick under old plaster, plans on the drafting table, before-and-after photographs on the wall, an open journal and a crate of reclaimed brick.",
    focusX: 45,
    photo: { base: "/rooms/building-photo", widths: [1600, 2560], width: 2560, height: 1435, focusY: 50 },
    artLabel: "Concept rendering",
    hotspots: [
      { id: "plans-table", x: 14.8, y: 52.6, label: "The building's history", kind: "story", target: "building-history" },
      { id: "photo-wall", crop: 40, x: 67.5, y: 35.3, label: "Before and after", kind: "story", target: "before-after" },
      { id: "materials", x: 85.4, y: 70.6, label: "Materials and craft", kind: "story", target: "materials" },
      { id: "journal", x: 55.5, y: 61, label: "The restoration journal", kind: "story", target: "restoration-journal" },
    ],
  },
];

// Layered room art from the redesign (design/rooms.json): back, mid and front at 1600x900.
const DRIFT = { back: 0, mid: 10, front: 24 };
for (const sc of SCENES) {
  if (sc.photo) {
    sc.layers = [{ src: `${sc.photo.base}-${sc.photo.widths[0]}.webp`, drift: 8 }];
    continue;
  }
  sc.layers = (["back", "mid", "front"] as const).map((l) => ({ src: `/rooms/${sc.slug}-${l}.webp`, drift: DRIFT[l] }));
}

export function getScene(slug: string) {
  return SCENES.find((s) => s.slug === slug);
}

export function sceneHref(slug: string) {
  return getScene(slug)?.path ?? "/house";
}
