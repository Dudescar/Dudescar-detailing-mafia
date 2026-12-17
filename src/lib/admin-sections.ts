export const ADMIN_SECTIONS = [
  "dashboard",
  "orders",
  "hero",
  "about",
  "services",
  "gallery",
  "contact",
  "why-choose-us",
  "brands",
  "process",
  "testimonials",
  "settings",
] as const;

export type AdminSectionKey = (typeof ADMIN_SECTIONS)[number];

export const VALID_ADMIN_SECTIONS = new Set<string>([
  ...ADMIN_SECTIONS,
  "enquiries",
]);

export function normalizeAdminSection(raw: string): AdminSectionKey {
  if (raw === "enquiries") return "orders";
  if ((ADMIN_SECTIONS as readonly string[]).includes(raw)) {
    return raw as AdminSectionKey;
  }
  return "dashboard";
}
