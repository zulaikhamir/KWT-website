import { lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";

import SEO from "@/components/shared/SEO";
import { siteUrl } from "@/config/site";
import { MEETUP, MEETUP_LINKS } from "@/data/meetup";

/**
 * The page body is code-split: it's the only page that uses framer-motion, so
 * the rest of the site shouldn't download it.
 *
 * The <head> tags stay in this eager wrapper on purpose — the build-time
 * prerender renders the Suspense fallback, not the lazy body, and still needs
 * the title / og:* / JSON-LD for link previews and search.
 */
const MeetupBody = lazy(() => import("@/components/meetup/MeetupBody"));

const PATH = "/meetup";
const TITLE = `${MEETUP.name} — ${MEETUP.city}, ${MEETUP.dateShort}`;
const DESCRIPTION =
  "An in-person meetup for women in tech in Kashmir. Kahwa, speakers, a panel, and real conversations. 50–80 spots.";

/** schema.org Event — lets search engines show the date and place. */
const EVENT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: MEETUP.name,
  description: DESCRIPTION,
  startDate: MEETUP.start,
  endDate: MEETUP.end,
  offers: { "@type": "Offer", url: MEETUP_LINKS.register, price: 0, priceCurrency: "INR" },
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  location: {
    "@type": "Place",
    name: MEETUP.venue ?? "Venue to be announced",
    address: { "@type": "PostalAddress", addressLocality: MEETUP.city, addressRegion: MEETUP.region, addressCountry: "IN" },
  },
  image: [siteUrl("/meetup/og.webp")],
  organizer: { "@type": "Organization", name: "Kashmiri Women in Tech", url: siteUrl("/") },
  url: siteUrl(PATH),
};

export default function Meetup() {
  return (
    <>
      <SEO
        title={TITLE}
        noTitleSuffix
        description={DESCRIPTION}
        url={siteUrl(PATH)}
        image="/meetup/og.webp"
        keywords="KWT meetup, women in tech Kashmir, Kashmir tech meetup, women in STEM Kashmir"
      />
      <Helmet>
        <meta name="theme-color" content="#fbf8f2" />
        <script type="application/ld+json">{JSON.stringify(EVENT_JSON_LD)}</script>
      </Helmet>

      {/* Fallback matches the page's ink background so there's no white flash. */}
      <Suspense fallback={<div className="min-h-screen bg-[#fbf8f2]" />}>
        <MeetupBody />
      </Suspense>
    </>
  );
}
