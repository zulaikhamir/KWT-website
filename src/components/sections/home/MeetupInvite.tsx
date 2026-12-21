import { useEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight, CalendarDays, ArrowUpRight, X } from "lucide-react";
import { Link } from "react-router-dom";

import { isEventPast } from "@/data/events";
import { MEETUP, MEETUP_IMAGES, MEETUP_LINKS } from "@/data/meetup";

const storageKey = `kwt-meetup-invite-${MEETUP.date}`;
let shown = false;

export default function MeetupInvite() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (shown || isEventPast(MEETUP.date)) return;

    const timer = window.setTimeout(() => {
      // Leave visitors alone if they've already started using the page.
      if (document.activeElement !== document.body || document.hidden) return;

      try {
        if (sessionStorage.getItem(storageKey)) return;
        sessionStorage.setItem(storageKey, "shown");
      } catch {
        // The in-memory flag still works when browser storage is disabled.
      }
      shown = true;
      setOpen(true);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-60 bg-primary/50 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-60 max-h-[90dvh] w-[min(29rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-white text-primary shadow-2xl outline-none transition duration-200 data-ending-style:opacity-0 data-starting-style:translate-y-[calc(-50%+1rem)] data-starting-style:opacity-0 motion-reduce:transition-none">
          <img
            src={MEETUP_IMAGES.heroDalWinter}
            alt=""
            className="h-[clamp(5rem,19dvh,12rem)] sm:h-[clamp(7rem,25dvh,12rem)] w-full object-cover"
          />
          <Dialog.Close
            aria-label="Close meetup invitation"
            className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full bg-white/95 shadow-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X size={19} aria-hidden="true" />
          </Dialog.Close>

          <div className="p-5 sm:p-8">
            <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-secondary uppercase">
              {MEETUP.name} &middot; In person
            </p>
            <Dialog.Title className="text-2xl leading-tight sm:text-3xl font-semibold tracking-tight">
              Meet us in {MEETUP.region}
            </Dialog.Title>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium">
              <CalendarDays size={17} aria-hidden="true" />
              <time dateTime={MEETUP.date}>{MEETUP.dateLong} · {MEETUP.time}</time>
            </p>
            <Dialog.Description className="mt-4 text-[0.95rem] leading-6 text-secondary">
              Join Kashmiri women in tech for kahwa, short talks and a panel discussion. The meetup is free and requires host approval.
            </Dialog.Description>
            <div className="mt-4 flex flex-col sm:mt-6 items-center gap-2 sm:flex-row sm:gap-5">
              <a
                href={MEETUP_LINKS.register}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-primary/90 sm:w-auto"
              >
                Request to join on Luma
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <Link
                to="/meetup"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                View details <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
