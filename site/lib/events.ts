// Events. Private details (address, time) come from server-only environment variables
// or the database and are never sent to the browser before an approved RSVP.

export type EventInfo = {
  slug: string;
  name: string;
  kicker: string;
  dateLabel: string;
  /** The event leaves the public pages after this moment. */
  endsAt: string;
  visibility: "public" | "private";
  summary: string;
  capacity: number;
  plusOnesAllowed: boolean;
};

export const EVENTS: EventInfo[] = [
  {
    slug: "midnight-at-unkles",
    name: "Midnight at Unkle's",
    kicker: "A private preview",
    dateLabel: "New Year's Eve, December 31, 2026",
    endsAt: "2027-01-01T06:00:00-05:00",
    visibility: "private",
    summary:
      "An intimate evening introducing the UNK'S lifestyle and the Morning Ritual collection. By invitation only.",
    capacity: 30,
    plusOnesAllowed: true,
  },
];

export function getEvent(slug: string) {
  return EVENTS.find((e) => e.slug === slug);
}

/** Events still ahead of us. Pages that use this refresh hourly, so past events drop off by themselves. */
export function upcomingEvents(now = Date.now()) {
  return EVENTS.filter((e) => Date.parse(e.endsAt) > now);
}

/** Server-only. */
export function privateEventDetails(slug: string) {
  if (slug !== "midnight-at-unkles") return null;
  return {
    address: process.env.NYE_ADDRESS || "Address to be shared by Unkle directly",
    time: process.env.NYE_TIME || "Time to be confirmed",
  };
}
