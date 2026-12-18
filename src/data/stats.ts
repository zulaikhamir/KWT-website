import { ALL_EVENTS, isEventPast } from "./events";

/**
 * KWT community statistics — single source of truth.
 * Update these values here; Impact and OurStory both consume this array.
 */
export interface StatItem {
  value: string;
  label: string;
  /** One short clause giving the number context — shown beneath the label in the Impact section. */
  context: string;
  /** Icon key resolved to a component by StatsSection. Omit for no icon. */
  icon?: "members" | "sessions" | "countries";
}

export const MEMBER_COUNT = "175+";

const pastEvents = ALL_EVENTS.filter((event) => isEventPast(event.dateISO));
const workshops = pastEvents.filter((event) => event.category.includes("Workshop")).length;

export const KWT_STATS: StatItem[] = [
  { value: MEMBER_COUNT, label: "Members",   context: "and growing",           icon: "members"   },
  {
    value: String(pastEvents.length),
    label: "Events",
    context: workshops === 1 ? "including 1 workshop" : `including ${workshops} workshops`,
    icon: "sessions",
  },
  { value: "6+",   label: "Countries", context: "across the world",      icon: "countries" },
];