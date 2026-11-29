import { z } from "zod";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export const enquirySchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  contact: z.string().trim().regex(/^[+\d][\d\s()-]{6,}$/),
  language: z.enum(["Telugu", "Hindi", "English"]),
  enquiry: z.string(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryResult =
  | { status: "sent" }
  | { status: "unsent"; whatsappHref: string; reason: "unconfigured" | "rejected" | "network" };

export function whatsAppHref(payload?: Partial<EnquiryInput>): string {
  const base = "https://wa.me/919391323360";
  if (!payload?.name && !payload?.email && !payload?.contact && !payload?.enquiry) return base;
  const lines = [
    "MrAirboy enquiry",
    payload.name ? `Name: ${payload.name}` : "",
    payload.email ? `Email: ${payload.email}` : "",
    payload.contact ? `Contact: ${payload.contact}` : "",
    payload.language ? `Preferred language: ${payload.language}` : "",
    payload.enquiry?.trim() ? payload.enquiry.trim() : "",
  ].filter(Boolean);
  return `${base}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * Isolated submission adapter.
 * Posts to the Web3Forms endpoint published on mrairboy.in when
 * NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is set. Never reports success
 * unless that endpoint confirms the submission.
 */
export async function submitEnquiry(input: EnquiryInput, comment: string): Promise<EnquiryResult> {
  const whatsappHref = whatsAppHref({ ...input, enquiry: comment });
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();

  if (!accessKey) {
    return { status: "unsent", whatsappHref, reason: "unconfigured" };
  }

  const body = new FormData();
  body.set("access_key", accessKey);
  body.set("subject", "New enquiry from MrAirboy website");
  body.set("from_name", "MrAirboy Website");
  body.set("Name", input.name);
  body.set("email", input.email);
  body.set("Contact", input.contact);
  body.set("Preferred language", input.language);
  body.set("Enquiry", comment);
  body.set("botcheck", "");

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, { method: "POST", body });
    const data = (await response.json()) as { success?: boolean };
    if (response.ok && data.success === true) return { status: "sent" };
    return { status: "unsent", whatsappHref, reason: "rejected" };
  } catch {
    return { status: "unsent", whatsappHref, reason: "network" };
  }
}
