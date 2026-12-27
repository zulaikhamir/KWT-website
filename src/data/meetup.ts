/**
 * KWT in-person meetup — single source of truth for the /meetup page.
 * Edit the details, links, plan and FAQ here; the components only render it.
 */

import heroDalWinter from "@/assets/meetup/hero-dal-winter.webp";
// From archive/public/techmeetup_asset: the houseboat, plus cut-outs (backgrounds removed) of the tea and fawns.
import kahwaGlass from "@/assets/meetup/kahwa-glass.webp";
import noonChaiCup from "@/assets/meetup/noon-chai-cup.webp";
import laptop from "@/assets/meetup/laptop.webp";
import mic from "@/assets/meetup/mic.webp";
import speakerMic from "@/assets/meetup/speaker-mic.webp";
import panel from "@/assets/meetup/panel.webp";
import networking from "@/assets/meetup/networking.webp";
import houseboat from "@/assets/meetup/houseboat.webp";
import fawnLily from "@/assets/meetup/fawn-lily.webp";
import chinarLeaf from "@/assets/meetup/chinar-leaf.webp";
// "Get involved": cut-out of pour.jpg (background, and with it the watermark, removed).
import teaPour from "@/assets/meetup/tea-pour.webp";

export const MEETUP = {
  name: "KWT Meetup",
  date: "2027-01-23",
  dateLong: "Saturday, 23 January 2027",
  dateShort: "23 Jan 2027",
  dateDots: "23.01.27",
  weekday: "Saturday",
  dayOrdinal: "23rd",
  region: "Kashmir",
  /** Set to the venue name once confirmed; null shows "Venue to be announced". */
  venue: null as string | null,
  capacity: "40–50",
} as const;

const CONTACT_EMAIL = "kashmiriwomenintech@gmail.com";

function mailto(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

/** Registration is on Luma; speakers and sponsors apply through Tally. */
export const MEETUP_LINKS = {
  register: "https://luma.com/qo4vsod4",
  speak: "https://tally.so/r/5X2zAd",
  sponsor: "https://tally.so/r/5X2a2b",
  volunteer: mailto("Volunteering at the KWT Meetup"),
  contact: `mailto:${CONTACT_EMAIL}`,
  contactEmail: CONTACT_EMAIL,
} as const;

export const MEETUP_IMAGES = {
  heroDalWinter,
  kahwaGlass,
  noonChaiCup,
  laptop,
  mic,
  speakerMic,
  panel,
  networking,
  houseboat,
  fawnLily,
  chinarLeaf,
  teaPour,
} as const;

/** Words for the scrolling ribbon between sections. */
export const RIBBON = ["kahwa", "code", "noon chai", "founders", "research", "snow outside", "warm inside", "good company"];

export const WHO_FOR = ["Women & girls in STEM", "Students", "Engineers", "Researchers", "Founders", "Partners", "Sponsors"];

export interface PlanItem {
  title: string;
  note: string;
  /** Kashmiri hospitality moments get the rose treatment. */
  warm?: boolean;
}

export const PLAN: PlanItem[] = [
  { title: "Coffee, kahwa & check-in", note: "Grab a cup, find your name tag.", warm: true },
  { title: "Opening", note: "A quick hello from KWT and the plan for the day." },
  { title: "Speakers", note: "Three to five short talks from women building in tech." },
  { title: "Panel & Q&A", note: "Your questions, answered honestly." },
  { title: "Networking", note: "Meet the people you came for." },
  { title: "Noon chai & open floor", note: "Pink tea and unhurried conversation.", warm: true },
  { title: "Closing", note: "What's next for KWT and for you." },
];

export const GET_INVOLVED = [
  { title: "Speak", line: "Share what you're building or learning.", href: MEETUP_LINKS.speak },
  { title: "Partner or sponsor", line: "Help make the day happen — the venue, the chai, the details.", href: MEETUP_LINKS.sponsor },
  { title: "Volunteer", line: "Lend a hand on the day.", href: MEETUP_LINKS.volunteer },
];

export const MEETUP_FAQ = [
  { q: "Who can come?", a: "Women and girls in STEM from Kashmir or with roots here — students very much included. Partners and sponsors are welcome to reach out." },
  { q: "Where is it?", a: "In Kashmir. We'll share the venue with everyone who signs up as soon as it's confirmed." },
  { q: "How do I get a spot?", a: `There are ${MEETUP.capacity} spots. Register on Luma to save yours.` },
  { q: "Does it cost anything?", a: "Not a thing. Just bring yourself. It's the people who show up that make the room warm." },
] as const;

export interface MediaCredit {
  what: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

/** Required by the Creative Commons licences of the photos used. */
export const MEDIA_CREDITS: MediaCredit[] = [
  {
    what: "Dal Lake, Hazratbal (winter)",
    author: "Suhail Skindar Sofi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Dal_Lake_Hazratbal_Srinagar.jpg",
  },
];
