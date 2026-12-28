/**
 * The KWT core team, shown on the About page.
 *
 * A member without `image` renders a ghost avatar with their initials.
 * Profiles waiting to be published are in archive/commented-code.md.
 */
import imgZulaikha from "@/assets/team/zulaikha-founder.webp";
import imgUzma from "@/assets/team/uzma-techlead.webp";
import imgSaatiya from "@/assets/team/Saathiya-commex.webp";
import imgHazika from "@/assets/team/Hazika-comm-op.webp";

export interface TeamMember {
  name: string;
  role: string;
  image?: string;
  linkedinUrl?: string;
}

export const TEAM: TeamMember[] = [
  {
    name: "Zulaikha Ashiq",
    role: "Founder",
    image: imgZulaikha,
    linkedinUrl: "https://linkedin.com/in/zulaikhaashiq",
  },
  {
    name: "Uzma Hamid",
    role: "Technical Lead",
    image: imgUzma,
    linkedinUrl: "https://linkedin.com/in/uzmah",
  },
  {
    name: "Saatiya Shabeer",
    role: "Community Experience",
    image: imgSaatiya,
    linkedinUrl: "https://www.linkedin.com/in/saatiya-shabeer-3b8111295",
  },
  {
    name: "Hazika Shafi",
    role: "Operations",
    image: imgHazika,
    linkedinUrl: "https://linkedin.com/in/hazika-shafi-170892321/",
  },
];
