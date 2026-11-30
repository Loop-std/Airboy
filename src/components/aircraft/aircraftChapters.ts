/** Chapter boundaries follow the existing page sections. Poses live in aircraftFlight.ts. */
export const AIRCRAFT_CHAPTERS = [
  { id: "hero", label: "Hero", selector: "#top", useParentSection: false },
  { id: "takeoff", label: "Takeoff", selector: "#flight-takeoff", useParentSection: false },
  { id: "about", label: "Introduction", selector: "#about", useParentSection: false },
  { id: "roadmap", label: "Aviation roadmap", selector: "#resources", useParentSection: false },
  { id: "cruise", label: "Cruise", selector: "#flight-cruise", useParentSection: false },
  { id: "statistics", label: "Published figures", selector: "#published-figures", useParentSection: true },
  { id: "alliances", label: "Alliances", selector: "#alliances-title", useParentSection: true },
  { id: "landing", label: "Landing", selector: "#flight-landing", useParentSection: false },
  { id: "contact", label: "Contact", selector: "#contact", useParentSection: false },
  { id: "footer", label: "Footer", selector: "footer.site-footer", useParentSection: false },
] as const;

export type AircraftChapterId = (typeof AIRCRAFT_CHAPTERS)[number]["id"];

export function resolveChapterElement(selector: string, useParentSection: boolean) {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLElement)) return null;
  if (!useParentSection) return element;
  return element.closest("section") ?? element;
}
