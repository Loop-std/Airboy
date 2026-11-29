export const site = {
  name: "MrAirboy",
  url: "https://mrairboy.in",
  email: "mrairboy.official@gmail.com",
  phoneDisplay: "+91 93913 23360",
  phoneTel: "+919391323360",
  whatsapp: "https://wa.me/919391323360",
  socials: [
    {
      id: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/mr.airboy_?igsh=MXdodnc3Yzc2Y3F4NA==",
    },
    {
      id: "youtube",
      label: "YouTube",
      href: "https://youtube.com/@mrairboy?si=5_JHV2ag4CwPZA6c",
    },
    {
      id: "telegram",
      label: "Telegram",
      href: "https://t.me/+Go-FjSQnx4k4NDVl",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: "https://wa.me/919391323360",
    },
  ],
} as const;

export const roadmapMedia = [
  "/media/addon-01-cadet.jpg",
  "/media/addon-02-medical.jpg",
  "/media/addon-03-dgca-ground.jpg",
  "/media/addon-04-flight-school.jpg",
  "/media/addon-05-type-rating.jpg",
  "/media/addon-06-airline-prep.jpg",
  "/media/addon-07-helicopter.jpg",
  "/media/addon-08-cabin-crew.jpg",
  "/media/addon-09-seaplane.jpg",
  "/media/addon-10-rental.jpg",
] as const;

/**
 * Illustrative departure-board rows from the existing MrAirboy site.
 * Flight codes, gates and statuses are branding, not schedules.
 * Time zones are real, so the local clocks can be real.
 */
export const alliances = [
  { id: "in", flag: "/flags/in.svg", timeZone: "Asia/Kolkata", flight: "MA101", gate: "A1", status: "boarding" },
  { id: "ae", flag: "/flags/ae.svg", timeZone: "Asia/Dubai", flight: "MA102", gate: "B2", status: "on_time" },
  { id: "za", flag: "/flags/za.svg", timeZone: "Africa/Johannesburg", flight: "MA103", gate: "C3", status: "last_call" },
  { id: "ph", flag: "/flags/ph.svg", timeZone: "Asia/Manila", flight: "MA104", gate: "D4", status: "delayed" },
  { id: "gb", flag: "/flags/gb.svg", timeZone: "Europe/London", flight: "MA105", gate: "A5", status: "boarding" },
  { id: "th", flag: "/flags/th.svg", timeZone: "Asia/Bangkok", flight: "MA106", gate: "B6", status: "on_time" },
  { id: "mv", flag: "/flags/mv.svg", timeZone: "Indian/Maldives", flight: "MA107", gate: "C7", status: "last_call" },
  { id: "lk", flag: "/flags/lk.svg", timeZone: "Asia/Colombo", flight: "MA108", gate: "D8", status: "on_time" },
  { id: "vn", flag: "/flags/vn.svg", timeZone: "Asia/Ho_Chi_Minh", flight: "MA109", gate: "A9", status: "boarding" },
] as const;

/** Published on the reference site as zero. Do not replace with estimates. */
export const publishedStats = [0, 0, 0] as const;
