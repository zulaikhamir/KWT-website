# Commented-out code

Code that was switched off in files we still use. Each block goes back where it says.

## Home page sections: `src/pages/Home.tsx`

"We have space for you." (the star of shikaras) and the Char Chinar island. Both sections are
in `archive/src/components/sections/home/`. They also need `closingScene.ts`,
`charChinarScene.ts` and `island.ts` from `archive/src/components/three/`, and their pictures
from `archive/src/assets/home/`. Imports go at the top, the tags after `<Seasons />`.

```tsx
import JoinCTA       from "@/components/sections/home/JoinCTA";
import CharChinar    from "@/components/sections/home/CharChinar";

<JoinCTA />
<CharChinar />
```

## Wall of Gratitude menu link: `src/components/layout/Navbar.tsx`

In `navLinks`. The page itself is still in `src/` and only opens while developing.

```ts
{ label: "Wall of Gratitude", to: "/wall-of-gratitude" },
```

## Team profiles: `src/data/team.ts`

In `TEAM`. Photos are in `archive/src/assets/team/`.

```ts
import imgHadiya    from "@/assets/team/Hadiya-website.webp";
  {
    name: "Tuhoor Fatima",
    role: "Social Media",
    bio: [
      "Leads KWT’s social media presence, content planning, and communication across platforms.",
    ],
    // No photo yet — the card renders the ghost avatar.
    linkedinUrl: "https://www.linkedin.com/in/tahoorfaatima",
  },
  {
    name: "Hadiya Mustaq",
    role: "Website",
    bio: [
      "Contributes to KWT’s website development, content organization, and digital presence.",
    ],
    image: imgHadiya,
    linkedinUrl: "https://linkedin.com/in/hadiya-mushtaq-9379282a2",
  },
  {
    name: "Sheikh Faiza",
    role: "Partnership and Opportunities",
    bio: [
      "Connects KWT with organizations, communities, and opportunities that support its growth.",
    ],
    linkedinUrl: "https://www.linkedin.com/in/sheikh-faiza-585279296",
  }
```

## Team descriptions: `src/data/team.ts`

The About page now shows only name, title and LinkedIn. `bio` is no longer a field in `TEAM`,
so leave it out if you bring back one of the profiles above.

- **Zulaikha Ashiq:** Founded KWT to connect Kashmiri women across technology, research, and STEM.
- **Uzma Hamid:** Helps shape KWT’s direction through ideas, collaboration, and key technical and community decisions.
- **Saatiya Shabeer:** Focuses on member experience, community engagement, and creating meaningful experiences for KWT members.
- **Hazika Shafi:** Supports KWT’s community operations, coordination, documentation, and day-to-day organization.

## Older unsubscribe wording: `src/pages/Privacy.tsx`

Under "4. Newsletter and Communications".

```tsx
          {/* <p>
            You may request to stop receiving such communications at any time by using the
            available unsubscribe mechanism or by contacting us.
          </p> */}
```
