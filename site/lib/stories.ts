// Short editorial panels opened from room objects. Copy is provisional and written to avoid
// inventing facts: anything Kenneth has not supplied is framed as "coming" with a Guest List invite.

export type Story = {
  slug: string;
  kicker: string;
  title: string;
  body: string[];
  cta?: { label: string; href: string; external?: boolean };
  guestListInterest?: string;
};

export const STORIES: Story[] = [
  {
    slug: "welcome-letter",
    kicker: "A letter from Unkle",
    title: "Welcome home.",
    body: [
      "The food is the invitation.",
      "The community is the product.",
      "The healing is the outcome.",
      "Take your time. Every room in this house has something to show you, and the Market is always one step away.",
    ],
    cta: { label: "Join The Guest List", href: "/guest-list" },
  },
  {
    slug: "recipes",
    kicker: "From Unkle's Kitchen",
    title: "Recipes, coming to the table.",
    body: [
      "Recipes, techniques and the stories behind them will live here, each on its own page so you can save and share them.",
      "The first recipes arrive with the Morning Ritual. Guest List members hear first.",
    ],
    guestListInterest: "food",
  },
  {
    slug: "cookies",
    kicker: "Signature baked goods",
    title: "Sweet Potato Cornbread Cookies",
    body: [
      "First shared on the Christmas Cookie Tour, these cookies may become UNK'S first signature baked good.",
      "They are not for sale yet. We are getting the recipe, packaging and food safety right first. Join the Guest List to hear when they are ready.",
    ],
    guestListInterest: "products",
  },
  {
    slug: "prepared-meals",
    kicker: "Eat.",
    title: "Prepared meals",
    body: [
      "Weekly menus from Unkle's kitchen, for pickup or local delivery, are on the way.",
      "Ordering opens once our kitchen, service area and delivery windows are ready.",
    ],
    guestListInterest: "food",
  },
  {
    slug: "private-dining",
    kicker: "Catering and private dining",
    title: "Set the table for your guests.",
    body: [
      "Corporate catering, private dinners, culinary demonstrations, Chat & Chew experiences and holiday gatherings.",
      "Tell us about your occasion and we will come back with a proposal.",
    ],
    cta: { label: "Start an inquiry", href: "/catering" },
  },
  {
    slug: "gatherings",
    kicker: "At Unkle's",
    title: "Gatherings worth getting dressed for.",
    body: [
      "Dinners, tastings, workshops and cultural evenings, some public and some by invitation.",
      "Upcoming experiences are announced to the Guest List first.",
    ],
    guestListInterest: "events",
  },
  {
    slug: "art-of-gathering",
    kicker: "Play.",
    title: "The art of gathering.",
    body: [
      "A game left mid-move, a record still turning. The Social Club is where culture, conversation and good company come together.",
    ],
    cta: { label: "See what's happening", href: "/events" },
  },
  {
    slug: "wardrobe-preview",
    kicker: "A future collection",
    title: "The Wardrobe",
    body: [
      "Signature apparel, including the letterman jacket, is in development for a later season.",
      "It is not available yet. Join the Guest List for first word.",
    ],
    guestListInterest: "products",
  },
  {
    slug: "journal",
    kicker: "The Journal",
    title: "Stories from the house.",
    body: [
      "A Letter from Unkle, From Unkle's Kitchen, Building UNK'S, The Art of Living Well and At Unkle's. The Journal opens soon.",
    ],
    guestListInterest: "home",
  },
  {
    slug: "garden",
    kicker: "Heal.",
    title: "The garden.",
    body: ["Gardening, growing and the rhythms of the season, from Unkle's own beds. Stories coming soon."],
    guestListInterest: "wellness",
  },
  {
    slug: "living-well",
    kicker: "The Art of Living Well",
    title: "Rituals, rest and intention.",
    body: [
      "Everyday rituals for a well-lived life: the morning cup, the set table, the hour kept for yourself.",
    ],
    guestListInterest: "wellness",
  },
  {
    slug: "healthlink360",
    kicker: "A sister company",
    title: "HealthLink360",
    body: [
      "HealthLink360 is a separate health technology company founded by Kenneth R. Watson Jr.",
      "UNK'S does not collect or share any health information. Visiting HealthLink360 takes you to its own website.",
    ],
    cta: { label: "Visit HealthLink360", href: "https://healthlink360.ai", external: true },
  },
  {
    slug: "building-history",
    kicker: "Building UNK'S",
    title: "The building's history.",
    body: [
      "UNK'S owns a historic building in Baltimore that will become the physical flagship. Its history, original condition and discoveries will be documented here as the restoration begins.",
    ],
    cta: { label: "Follow the restoration", href: "/guest-list?interest=building" },
  },
  {
    slug: "before-after",
    kicker: "Building UNK'S",
    title: "Before and after.",
    body: [
      "Photographs of the building as acquired, during restoration and as the finished flagship will appear here. Concept renderings will always be labeled as concepts.",
    ],
    guestListInterest: "building",
  },
  {
    slug: "materials",
    kicker: "Building UNK'S",
    title: "Materials and craft.",
    body: ["Brick, wood, plaster and the people who work them. The craft behind the restoration, documented as it happens."],
    guestListInterest: "building",
  },
  {
    slug: "restoration-journal",
    kicker: "Building UNK'S",
    title: "The restoration journal.",
    body: ["Milestone by milestone, the journey toward opening the doors in person."],
    guestListInterest: "building",
  },
];

export function getStory(slug: string) {
  return STORIES.find((s) => s.slug === slug);
}
