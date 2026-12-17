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
  hotspots: Hotspot[];
};

export const SCENES: Scene[] = [
  {
    slug: "arrival",
    path: "/",
    name: "The Arrival",
    tagline: "Come on in.",
    description:
      "A restored Baltimore storefront at dusk: warm light in the windows, the UNK'S sign over the door, and the door already open.",
    focusX: 66,
    hotspots: [
      { id: "front-door", x: 66.25, y: 66, label: "Come on in", kind: "room", target: "welcome" },
      { id: "shop-window", x: 47.75, y: 60, label: "The Morning Ritual, in the window", kind: "link", target: "/market" },
      { id: "restoration-window", x: 84.75, y: 60, label: "Building UNK'S", kind: "room", target: "building" },
    ],
  },
  {
    slug: "welcome",
    path: "/house",
    name: "The Welcome Hall",
    tagline: "We've been expecting you.",
    description:
      "The entry hall: a walnut table with seasonal flowers and a letter from Unkle. Doorways lead to the Kitchen, the Retreat, the Social Club and the Market.",
    hotspots: [
      { id: "welcome-letter", x: 50, y: 64, label: "A letter from Unkle", kind: "story", target: "welcome-letter" },
      { id: "door-eat", x: 14.5, y: 52, label: "Eat. The Kitchen", kind: "room", target: "eat" },
      { id: "door-heal", x: 35, y: 52, label: "Heal. The Retreat", kind: "room", target: "heal" },
      { id: "door-play", x: 65, y: 52, label: "Play. The Social Club", kind: "room", target: "play" },
      { id: "door-market", x: 85.5, y: 52, label: "The Market", kind: "link", target: "/market" },
      { id: "plans", x: 50, y: 27, label: "Building UNK'S", kind: "room", target: "building" },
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
      { id: "signature-coffee", x: 20.5, y: 40, label: "UNK'S Signature Coffee", kind: "product", target: "signature-coffee" },
      { id: "signature-hibiscus-tea", x: 27, y: 40, label: "UNK'S Signature Hibiscus Tea", kind: "product", target: "signature-hibiscus-tea" },
      { id: "signature-apron", x: 41, y: 50, label: "The Signature Apron", kind: "product", target: "signature-apron" },
      { id: "recipe-book", x: 15.5, y: 62.5, label: "From Unkle's Kitchen", kind: "story", target: "recipes" },
      { id: "cookie-tin", x: 29.5, y: 62, label: "Sweet Potato Cornbread Cookies", kind: "story", target: "cookies" },
      { id: "menu-board", x: 73, y: 30, label: "Prepared meals", kind: "story", target: "prepared-meals" },
      { id: "dining-table", x: 73, y: 72, label: "Private dining and catering", kind: "story", target: "private-dining" },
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
    hotspots: [
      { id: "record-player", x: 18.5, y: 60, label: "At Unkle's: gatherings", kind: "story", target: "gatherings" },
      { id: "invitation", x: 36, y: 64, label: "An invitation", kind: "event", target: "midnight-at-unkles" },
      { id: "chessboard", x: 50, y: 74, label: "The art of gathering", kind: "story", target: "art-of-gathering" },
      { id: "jacket", x: 66, y: 50, label: "The Wardrobe", kind: "story", target: "wardrobe-preview" },
      { id: "bookshelf", x: 84, y: 44, label: "The Journal", kind: "story", target: "journal" },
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
    hotspots: [
      { id: "garden-window", x: 25, y: 40, label: "The garden", kind: "story", target: "garden" },
      { id: "tea-service", x: 56, y: 71, label: "Hibiscus tea service", kind: "product", target: "signature-hibiscus-tea" },
      { id: "reading-chair", x: 78, y: 60, label: "The Art of Living Well", kind: "story", target: "living-well" },
      { id: "healthlink", x: 71.5, y: 31, label: "HealthLink360", kind: "story", target: "healthlink360" },
    ],
  },
  {
    slug: "building",
    path: "/house/building",
    name: "Building UNK'S",
    tagline: "The house, as it becomes itself.",
    description:
      "The restoration studio: plans on the drafting table, photographs pinned to the wall, material samples and the restoration journal.",
    hotspots: [
      { id: "plans-table", x: 30, y: 63, label: "The building's history", kind: "story", target: "building-history" },
      { id: "photo-wall", x: 68, y: 34, label: "Before and after", kind: "story", target: "before-after" },
      { id: "materials", x: 85, y: 68, label: "Materials and craft", kind: "story", target: "materials" },
      { id: "journal", x: 53, y: 72, label: "The restoration journal", kind: "story", target: "restoration-journal" },
    ],
  },
];

export function getScene(slug: string) {
  return SCENES.find((s) => s.slug === slug);
}

export function sceneHref(slug: string) {
  return getScene(slug)?.path ?? "/house";
}
