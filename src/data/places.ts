/**
 * Where KWT members live: one light on the home page map for each place.
 * Only add places that really have a member in them.
 */
export interface MemberPlace {
  name: string;
  lat: number;
  lon: number;
  /** Which side of the light its name sits on. Right, unless that would run into another name. */
  side?: "left" | "right";
}

export const HOME_PLACE: MemberPlace = { name: "Kashmir", lat: 34.08, lon: 74.8 };

/** TODO: the real list goes here. Until it has a place in it, the live site leaves the section out. */
export const MEMBER_PLACES: MemberPlace[] = [];

/** Made up, to show the design. Only ever seen while developing, never on the live site. */
export const SAMPLE_PLACES: MemberPlace[] = [
  { name: "United States", lat: 38.5, lon: -90 },
  { name: "Canada", lat: 52, lon: -106 },
  { name: "United Kingdom", lat: 52.5, lon: -1.5, side: "left" },
  { name: "Germany", lat: 51, lon: 10 },
  { name: "UAE", lat: 24.4, lon: 54.4, side: "left" },
  { name: "Australia", lat: -33, lon: 147, side: "left" },
];
