/**
 * The KWT core team, shown on the About page.
 *
 * A member without `image` renders a ghost avatar with their initials.
 * Profiles waiting to be published are in archive/commented-code.md.
 */
import imgZulaikha from "@/assets/team/zulaikha-founder.webp";
import imgUzma from "@/assets/team/uzma-techlead.webp";
import imgSaatiya from "@/assets/team/Saathiya-commex.webp";

export interface TeamMember {
  name: string;
  role: string;
  note?: string;
  bio?: string[];
  image?: string;
  linkedinUrl?: string;
}

export const TEAM: TeamMember[] = [
  {
    name: "Zulaikha Ashiq",
    role: "Founder",
    bio: [
      "Founded KWT to connect Kashmiri women across technology, research, and STEM.",
    ],
    image: imgZulaikha,
    linkedinUrl: "https://linkedin.com/in/zulaikhaashiq",
  },
  {
    name: "Uzma Hamid",
    role: "Technical Lead",
    bio: [
      "Helps shape KWT’s direction through ideas, collaboration, and key technical and community decisions.",
    ],
    image: imgUzma,
    linkedinUrl: "https://linkedin.com/in/uzmah",
  },
  {
    name: "Saatiya Shabeer",
    role: "Community Experience",
    bio: [
      "Focuses on member experience, community engagement, and creating meaningful experiences for KWT members.",
    ],
    image: imgSaatiya,
    linkedinUrl: "https://www.linkedin.com/in/saatiya-shabeer-3b8111295",
  },
];
