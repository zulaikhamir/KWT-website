import { isEventPast } from "./events";
import { MEETUP, MEETUP_LINKS } from "./meetup";
import { MEMBER_COUNT } from "./stats";

/** Kind of update — drives the pill label and its icon in the banner. */
export type AnnouncementTag =
  | "New"
  | "Event"
  | "Recap"
  | "Milestone"
  | "Opportunity";

export interface Announcement {
  /** Stable, URL-safe key. Used as the React key — keep unique. */
  id: string;
  /** Date the announcement was posted (YYYY-MM-DD), used for ordering. */
  dateISO: string;
  /** Last day to show a time-sensitive announcement, inclusive. */
  expiresOn?: string;
  tag: AnnouncementTag;
  /** One line. Truncates in the banner — keep it under ~60 characters. */
  title: string;
  /**
   * One short sentence under the title. Clamped to two lines in the banner —
   * anything longer belongs on the page the CTA points to.
   */
  body?: string;
  /** Optional call to action. Internal paths route in-app; http(s) opens a new tab. */
  cta?: {
    label: string;
    href: string;
  };
  /** Set to false to hide without deleting. Defaults to published. */
  published?: boolean;
}

/** How many announcements the banner rotates through. */
export const MAX_VISIBLE_ANNOUNCEMENTS = 4;

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "kwt-meetup-jan-2027",
    dateISO: "2026-12-18",
    expiresOn: MEETUP.date,
    tag: "Event",
    title: `${MEETUP.name} in ${MEETUP.region}`,
    body: `${MEETUP.dateLong}. Join us in person for kahwa, talks and a panel. ${MEETUP.capacity} spots.`,
    cta: {
      label: "Request a spot",
      href: MEETUP_LINKS.register,
    },
  },

  {
    id: "community-milestone-dec-2026",
    dateISO: "2026-12-18",
    tag: "Milestone",
    title: `KWT has grown to ${MEMBER_COUNT} members`,
    body: "Join Kashmiri women across 6+ countries who are learning and working in tech.",
    cta: {
      label: "Get involved",
      href: "/get-involved",
    },
  },

  {
    id: "when-drones-meet-ai-recap",
    dateISO: "2026-11-28",
    tag: "Recap",
    title: "When Drones Meet AI",
    body: "On 28 November, Rutba Majeed showed us how drone hardware and AI work together.",
    cta: {
      label: "View session",
      href: "/events/2026-11-28-when-drones-meet-ai",
    },
  },
];
/**
 * Published announcements, newest first, capped at MAX_VISIBLE_ANNOUNCEMENTS.
 */
export function getLatestAnnouncements(
  limit = MAX_VISIBLE_ANNOUNCEMENTS,
): Announcement[] {
  return ANNOUNCEMENTS
    .filter((item) => item.published !== false && (!item.expiresOn || !isEventPast(item.expiresOn)))
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
    .slice(0, limit);
}
