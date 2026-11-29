export type Locale = "en" | "hi" | "te";

export type StatusKey = "boarding" | "last_call" | "on_time" | "delayed";

export type Dictionary = {
  meta: { title: string; description: string };
  nav: {
    about: string;
    resources: string;
    contact: string;
    menu: string;
    close: string;
    primary: string;
  };
  lang: { label: string; en: string; hi: string; te: string };
  hero: {
    overline: string;
    lines: [string, string, string];
    sub: string;
    primary: string;
    secondary: string;
    imageAlt: string;
    metaPath: string;
    metaHours: string;
    cue: string;
  };
  about: {
    kicker: string;
    title: [string, string];
    lead: string;
    points: [string, string, string];
    caption: string;
    cta: string;
    imageAlt: string;
  };
  resources: { kicker: string; title: [string, string]; lead: string };
  roadmap: {
    kicker: string;
    title: [string, string];
    lead: string;
    label: string;
    items: { title: string; description: string }[];
  };
  stats: { kicker: string; note: string; labels: [string, string, string] };
  alliances: {
    title: string;
    columns: {
      flag: string;
      country: string;
      time: string;
      offset: string;
      flight: string;
      gate: string;
      status: string;
    };
    statuses: Record<StatusKey, string>;
    countries: Record<string, string>;
    note: string;
  };
  contact: {
    kicker: string;
    title: [string, string];
    lead: string;
    hours: string;
    follow: string;
    emailLabel: string;
    phoneLabel: string;
    form: {
      name: string;
      email: string;
      contact: string;
      language: string;
      enquiry: string;
      optional: string;
      required: string;
      submit: string;
      sending: string;
      whatsapp: string;
      success: string;
      failure: string;
      dismiss: string;
      another: string;
      errName: string;
      errEmail: string;
      errContact: string;
      errLanguage: string;
      noComment: string;
      languages: { value: "Telugu" | "Hindi" | "English"; label: string }[];
      placeholders: { name: string; email: string; contact: string; language: string; enquiry: string };
    };
  };
  footer: { tagline: string; copy: string; social: string };
};
