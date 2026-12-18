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
  target: string; // product slug, story slug, event slug, room slug or href
};

export type Scene = {
  slug: "arrival" | "welcome" | "eat" | "play" | "heal" | "building";
  path: string;
  name: string;
  pillar?: "Eat." | "Play." | "Heal.";
  tagline: string;
  description: string;
  /** Horizontal point (percent) a phone screen starts centred on. */
  focusX?: number;
  /** Image layers, back to front, with how far each drifts for parallax (px). */
  layers?: { src: string; drift: number }[];
  /** A single photograph in place of layered art: its pixel size and which height (percent) to keep in view. */
  photo?: { src: string; width: number; height: number; focusY: number };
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
    description:
      "A historic Baltimore storefront in late-afternoon light: painted brick above a walnut shopfront, brass lamps, and the UNK'S sign over the door.",
    photo: { src: "/rooms/arrival-photo.webp", width: 1024, height: 1024, focusY: 72 },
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
    description:
      "The entry hall: a walnut table with seasonal flowers and a letter from Unkle. Doorways lead to the Kitchen, the Retreat, the Social Club and the Market.",
    focusX: 50,
    hotspots: [
      { id: "welcome-letter", x: 53.4, y: 61.6, label: "A letter from Unkle", kind: "story", target: "welcome-letter" },
      { id: "door-eat", x: 23.7, y: 50.5, label: "Eat. The Kitchen", kind: "room", target: "eat" },
      { id: "door-heal", x: 40.5, y: 50.5, label: "Heal. The Retreat", kind: "room", target: "heal" },
      { id: "door-play", x: 59.5, y: 50.5, label: "Play. The Social Club", kind: "room", target: "play" },
      { id: "door-market", x: 76.3, y: 50.5, label: "The Market", kind: "link", target: "/market" },
      { id: "plans", x: 50.0, y: 37.5, label: "Building UNK'S", kind: "room", target: "building" },
    ],
  },
  {
    slug: "eat",
    path: "/house/eat",
    name: "The Kitchen & Dining Room",
    pillar: "Eat.",
    tagline: "The art of nourishment.",
    description:
      "A working kitchen with open shelves, the Morning Ritual tins within reach, an apron on the hook, and a dining table set for guests.",
    focusX: 28,
    hotspots: [
      { id: "signature-coffee", x: 23.1, y: 58.7, label: "UNK'S Signature Coffee", kind: "product", target: "signature-coffee" },
      { id: "signature-hibiscus-tea", x: 28.0, y: 58.7, label: "UNK'S Signature Hibiscus Tea", kind: "product", target: "signature-hibiscus-tea" },
      { id: "signature-apron", x: 49.6, y: 49.4, label: "The Signature Apron", kind: "product", target: "signature-apron" },
      { id: "recipe-book", x: 11.9, y: 58.6, label: "From Unkle's Kitchen", kind: "story", target: "recipes" },
      { id: "cookie-tin", x: 45.2, y: 55.2, label: "Sweet Potato Cornbread Cookies", kind: "story", target: "cookies" },
      { id: "menu-board", x: 59.9, y: 34.0, label: "Prepared meals", kind: "story", target: "prepared-meals" },
      { id: "dining-table", x: 77.6, y: 60.5, label: "Private dining and catering", kind: "story", target: "private-dining" },
    ],
  },
  {
    slug: "play",
    path: "/house/play",
    name: "The Social Club",
    pillar: "Play.",
    tagline: "The art of gathering.",
    description:
      "A walnut-paneled parlor: a record player, a chess game in progress, shelves of books, a coat stand, and an invitation on the side table.",
    focusX: 50,
    hotspots: [
      { id: "record-player", x: 22.5, y: 56.1, label: "At Unkle's: gatherings", kind: "story", target: "gatherings" },
      { id: "invitation", x: 31.7, y: 61.5, label: "An invitation", kind: "event", target: "midnight-at-unkles" },
      { id: "chessboard", x: 53.4, y: 72.1, label: "The art of gathering", kind: "story", target: "art-of-gathering" },
      { id: "jacket", x: 74.2, y: 51.1, label: "The Wardrobe", kind: "story", target: "wardrobe-preview" },
      { id: "bookshelf", x: 79.6, y: 43.2, label: "The Journal", kind: "story", target: "journal" },
    ],
  },
  {
    slug: "heal",
    path: "/house/heal",
    name: "The Retreat",
    pillar: "Heal.",
    tagline: "The art of living well.",
    description:
      "A quiet sunroom: a tall window onto the garden, a tea service on a low table, a reading chair, and plants in the light.",
    focusX: 55,
    hotspots: [
      { id: "garden-window", x: 33.3, y: 43.8, label: "The garden", kind: "story", target: "garden" },
      { id: "tea-service", x: 63.8, y: 71.2, label: "Hibiscus tea service", kind: "product", target: "signature-hibiscus-tea" },
      { id: "reading-chair", x: 78.6, y: 59.9, label: "The Art of Living Well", kind: "story", target: "living-well" },
      { id: "healthlink", x: 65.2, y: 36.6, label: "HealthLink360", kind: "story", target: "healthlink360" },
    ],
  },
  {
    slug: "building",
    path: "/house/building",
    name: "Building UNK'S",
    tagline: "The house, as it becomes itself.",
    description:
      "The restoration studio: plans on the drafting table, photographs pinned to the wall, material samples and the restoration journal.",
    focusX: 45,
    hotspots: [
      { id: "plans-table", x: 27.4, y: 58.1, label: "The building's history", kind: "story", target: "building-history" },
      { id: "photo-wall", x: 63.0, y: 39.0, label: "Before and after", kind: "story", target: "before-after" },
      { id: "materials", x: 90.2, y: 65.1, label: "Materials and craft", kind: "story", target: "materials" },
      { id: "journal", x: 55.0, y: 65.5, label: "The restoration journal", kind: "story", target: "restoration-journal" },
    ],
  },
];

// Layered room art from the redesign (design/rooms.json): back, mid and front at 1600x900.
const DRIFT = { back: 0, mid: 10, front: 24 };
for (const sc of SCENES) {
  if (sc.photo) {
    sc.layers = [{ src: sc.photo.src, drift: 0 }];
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
