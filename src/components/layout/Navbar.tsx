import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { SILK } from "@/components/brand/easing";
import { LogoMark } from "@/components/brand/Logo";

const navLinks = [
  { label: "About",        to: "/about" },
  { label: "Events",       to: "/events" },
  { label: "Meetup",       to: "/meetup" },
  { label: "Get involved", to: "/get-involved" },
];

/**
 * What the bar is sitting on. A full-bleed section opts in with
 * `data-nav-over` (no glass), plus `data-nav-light` while its top is dark
 * enough to need white text.
 */
function useNavSurface() {
  const { pathname } = useLocation();
  const [surface, setSurface] = useState<"glass" | "clear" | "clear-light">(
    pathname === "/" ? "clear" : pathname === "/meetup" ? "clear-light" : "glass",
  );

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const under = [...document.querySelectorAll<HTMLElement>("[data-nav-over]")].find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 4 && r.bottom > 56;
      });
      setSurface(!under ? "glass" : under.hasAttribute("data-nav-light") ? "clear-light" : "clear");
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(read); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  return surface;
}

/** True once the visitor is about half a screen in: the bar shrinks to a pill. */
function useScrolledIn() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const read = () => setScrolled(window.scrollY > window.innerHeight * 0.45);
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);
  return scrolled;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const surface = useNavSurface();
  const { pathname } = useLocation();

  // Close the sheet on navigation (adjusting state during render, per React docs),
  // and lock page scroll while it's open.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setIsOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [isOpen]);

  const light = surface === "clear-light" && !isOpen;
  const compact = useScrolledIn() && !isOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,color,padding] duration-500 ease-[var(--ease-silk)]",
        // The pill floats, so clicks beside it belong to the page.
        compact && "pointer-events-none px-3",
        light ? "text-white" : "text-[var(--color-primary)]",
        surface === "glass" && !isOpen && !compact && "bg-white/80 backdrop-blur-xl backdrop-saturate-150",
      )}
    >
      <nav
        aria-label="Main"
        className={cn(
          "pointer-events-auto relative z-10 mx-auto flex items-center justify-between rounded-full border transition-[max-width,height,padding,translate,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-silk)]",
          compact
            ? cn(
                "h-15 max-w-[61rem] translate-y-3 pr-5 pl-7 backdrop-blur-2xl backdrop-saturate-150 md:h-17 md:translate-y-4 md:pr-3.5 md:pl-9",
                light
                  ? "border-white/20 bg-[#101a38]/35 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)]"
                  : "border-white/60 bg-white/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.65),0_10px_34px_-14px_rgba(27,42,82,0.35)]",
              )
            : "h-(--nav-height) max-w-6xl border-transparent px-6 lg:px-8",
          // Floating over a hero, it gets some air above; as a bar, it sits flush.
          !compact && surface !== "glass" && "translate-y-2.5 md:translate-y-5",
        )}
      >
        <Link to="/" className="shrink-0 py-3" aria-label="KWT, Kashmiri Women in Tech, home">
          <LogoMark className="h-5 w-auto" />
        </Link>

        <ul className="hidden items-center gap-6 md:flex lg:gap-10">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  cn("py-3 text-[0.9375rem] font-medium tracking-[-0.01em] transition-opacity duration-200 hover:opacity-100", isActive ? "opacity-100" : "opacity-75")
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <Link
          to="/get-involved"
          className={cn("btn hidden !min-h-10 !px-5 !py-2 !text-[0.9375rem] md:inline-flex", light ? "btn-light" : "btn-solid")}
        >
          Join KWT
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="relative -mr-2.5 flex size-11 items-center justify-center md:hidden"
        >
          <span aria-hidden="true" className={cn("absolute h-[1.75px] w-5 rounded-full bg-current transition-transform duration-300", isOpen ? "rotate-45" : "-translate-y-[4px]")} />
          <span aria-hidden="true" className={cn("absolute h-[1.75px] w-5 rounded-full bg-current transition-transform duration-300", isOpen ? "-rotate-45" : "translate-y-[4px]")} />
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: SILK }}
            className="fixed inset-0 z-0 flex flex-col bg-white px-6 pt-[calc(var(--nav-height)+1.5rem)] pb-10 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: SILK, delay: 0.05 + i * 0.04 }}
                >
                  <NavLink to={link.to} className="block py-2.5 text-[2rem] font-semibold leading-tight tracking-[-0.03em]">
                    {link.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <Link to="/get-involved" className="btn btn-solid mt-auto !min-h-13 w-full">Join KWT</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
