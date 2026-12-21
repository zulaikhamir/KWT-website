import type { EventCardData } from "@/components/shared/EventCard";

import welcomeSessionImage from "@/assets/images/events/welcome-session.webp";
import researchPublicationImage from "@/assets/images/events/research-publication.webp";
import aiCareerQaImage from "@/assets/images/events/ai-career-community-qa.webp";
import professionalNetworkingImage from "@/assets/images/events/professional-communication-networking.webp";
import resumeReviewImage from "@/assets/images/events/resume-review.webp";
import dronesAiImage from "@/assets/images/events/when-drones-meet-ai.webp";
import { MEETUP, MEETUP_IMAGES, MEETUP_LINKS } from "./meetup";

export function isEventPast(dateISO: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDate = new Date(dateISO + "T00:00:00");

  return eventDate < today;
}

/**
 * Look up a single event by its slug.
 */
export function findEventBySlug(slug: string): EventCardData | undefined {
  return ALL_EVENTS.find((event) => event.slug === slug);
}

/**
 * Single source of truth for all KWT events.
 *
 * UpcomingEvents and PastEvents derive their lists from this array at runtime
 * using isEventPast(). No manual splitting needed.
 */

export const ALL_EVENTS: EventCardData[] = [
  {
    // KWT In-Person Meetup
    slug: "kwt-meetup-2027",
    dateShort: MEETUP.dateBadge,
    dateISO: MEETUP.date,
    time: MEETUP.time,
    category: "In-Person Meetup",
    title: MEETUP.name,
    description:
      "Join us for our first in-person meetup in Kashmir, with kahwa, short talks and a panel discussion.",
    note: "Free to attend. Host approval required.",
    format: "In-Person",
    location: `${MEETUP.city}, ${MEETUP.region}`,
    image: MEETUP_IMAGES.heroDalWinter,
    imageFit: "cover",
    aboutLabel: "About the meetup",
    href: "/meetup",
    registrationUrl: MEETUP_LINKS.register,
  },

  {
    // Event 01
    slug: "2026-08-02-kwt-inaugural-welcome-session",
    dateShort: "AUG 02",
    dateISO: "2026-08-02",
    category: "Community Session",
    title: "KWT Inaugural & Welcome Session",
    description:
      "KWT's first community session introduced the community, its mission, and what members can expect. The session also featured a guest talk on getting started with research.",
    format: "Virtual",
    image: welcomeSessionImage,
    aboutLabel: "About this session",
    people: [
      {
        name: "Zulaikha Ashiq",
        role: "KWT Founder & Host",
        linkedin: "https://www.linkedin.com/in/zulaikhaashiq/",
      },
    ],
    href: "/events/2026-08-02-kwt-inaugural-welcome-session",
  },

  {
    // Event 02
    slug: "2026-08-02-from-concept-to-research-publication",
    dateShort: "AUG 02",
    dateISO: "2026-08-02",
    category: "Research Session",
    title: "From Concept to Research Publication",
    description:
      "A practical introduction to research, from finding a question and developing an idea to writing, publishing, and getting started with research opportunities.",
    format: "Virtual",
    image: researchPublicationImage,
    aboutLabel: "About this session",
    people: [
      {
        name: "Areeba Nisar",
        role: "Guest Speaker",
        linkedin: "https://www.linkedin.com/in/areeba-nisar-2908b225b/",
      },
    ],
    href: "/events/2026-08-02-from-concept-to-research-publication",
  },

  {
    // Event 03
    slug: "2026-08-09-ai-career-community-qa",
    dateShort: "AUG 09",
    dateISO: "2026-08-09",
    category: "Community Q&A",
    title: "AI Career & Community Q&A",
    description:
      "An interactive Q&A on AI careers, getting started in tech, building proof of work, and finding internships and research opportunities.",
    format: "Virtual",
    image: aiCareerQaImage,
    aboutLabel: "About this Q&A",
    people: [
      {
        name: "Uzma Hamid",
        role: "Speaker",
        linkedin: "https://www.linkedin.com/in/uzmah/",
      },
    ],
    href: "/events/2026-08-09-ai-career-community-qa",
  },

  {
    // Event 04
    slug: "2026-08-23-introduce-yourself-network-and-ask-better",
    dateShort: "AUG 23",
    dateISO: "2026-08-23",
    category: "Community Workshop",
    title: "Introduce Yourself, Network & Ask Better",
    description:
      "A practical workshop on introducing yourself, talking about your work, networking, approaching people on LinkedIn, asking for mentorship or advice, and starting professional conversations.",
    format: "Virtual",
    image: professionalNetworkingImage,
    aboutLabel: "About this workshop",
    people: [
      {
        name: "Zulaikha Ashiq",
        role: "Workshop Facilitator",
        linkedin: "https://www.linkedin.com/in/zulaikhaashiq/",
      },
      {
        name: "Uzma Hamid",
        role: "Workshop Facilitator",
        linkedin: "https://www.linkedin.com/in/uzmah/",
      },
    ],
    href: "/events/2026-08-23-introduce-yourself-network-and-ask-better",
  },

  {
    // Upcoming Event
    slug: "2026-10-10-resume-review-session",
    dateShort: "OCT 10, 2026",
    dateISO: "2026-10-10",
    category: "Resume Review",
    title: "Make Your Resume Stand Out",
    description:
      "Get practical feedback on your resume and learn how to present your experience clearly for your next tech opportunity.",
    format: "Virtual",
    image: resumeReviewImage,
    time: "7:30 PM IST",
    duration: "1 hour",
    note: "Register to receive the joining details before the event.",
    aboutLabel: "About this session",
    people: [
      {
        name: "Nida Noor",
        role: "Resume Reviewer",
        linkedin: "https://www.linkedin.com/in/nidanoor12/",
        bio: "Experienced professional providing practical resume feedback and career guidance.",
      },
    ],
    href: "https://tally.so/r/ja81gR",
  },

  {
    // Event 06
    slug: "2026-11-28-when-drones-meet-ai",
    dateShort: "NOV 28",
    dateISO: "2026-11-28",
    category: "Community Session",
    title: "When Drones Meet AI",
    description:
      "How do drones use AI? Rutba Majeed led a beginner-friendly session on how drone hardware and artificial intelligence work together.",
    format: "Virtual",
    image: dronesAiImage,
    aboutLabel: "About this session",
    people: [
      {
        name: "Rutba Majeed",
        role: "Guest Speaker",
        linkedin: "https://www.linkedin.com/in/rutba-majeed-0a21a028a/",
      },
    ],
    href: "/events/2026-11-28-when-drones-meet-ai",
  },
];

/**
 * Community gallery images (photos, screenshots, videos).
 *
 * Separate from event promotional artwork. Add real KWT community media here.
 */
export interface GalleryImage {
  src: string;
  alt: string;
  aspect?: number;
}

export const GALLERY_IMAGES: GalleryImage[] = [];
