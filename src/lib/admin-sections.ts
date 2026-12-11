export const ADMIN_SECTIONS = [
  "dashboard",
  "hero",
  "about",
  "services",
  "gallery",
  "brands",
  "process",
  "enquiries",
  "testimonials",
  "settings",
] as const;

export type AdminSectionKey = (typeof ADMIN_SECTIONS)[number];

export const VALID_ADMIN_SECTIONS = new Set<string>(ADMIN_SECTIONS);
