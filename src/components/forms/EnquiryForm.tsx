"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { localeTags } from "@/data/dictionary";
import { alliances, site } from "@/data/site";
import { enquirySchema, submitEnquiry, whatsAppHref, type EnquiryInput } from "@/lib/enquiry";
import { Plane } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

type FormValues = {
  name: string;
  email: string;
  contact: string;
  language: "" | EnquiryInput["language"];
  enquiry: string;
  company: string;
};

type Phase = "idle" | "sending" | "sent" | "unsent";

const fieldClass =
  "w-full border-b border-navy/20 bg-transparent py-2 font-display text-base text-navy outline-none transition-colors placeholder:text-navy/35 focus:border-navy";

const pass = alliances[0];

type IssuedPass = { name: string; language: string };

function PassHead({
  flightLabel,
  flight,
  date,
  status,
  ready,
}: {
  flightLabel: string;
  flight: string;
  date: string;
  status: string;
  ready: number;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="font-mono text-[0.65rem] tracking-[0.2em] uppercase">{flightLabel}</p>
        <p className="font-display text-2xl tracking-tight">
          {flight}
          {date ? <span className="ml-3 font-mono text-xs tracking-[0.14em] text-navy/55">{date}</span> : null}
        </p>
      </div>
      <div className="text-right">
        <p className="font-mono text-[0.65rem] tracking-[0.16em] uppercase">{status}</p>
        <div className="mt-2 flex justify-end gap-1" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index} className={`h-1 w-4 rounded-full ${index < ready ? "bg-navy" : "bg-navy/20"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Route({ from, to }: { from: string; to: string }) {
  return (
    <div className="mb-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-y border-dashed border-navy/25 py-4">
      <p className="font-display text-xl leading-none tracking-tight sm:text-2xl">{from}</p>
      <span className="flex items-center gap-2 text-navy/50" aria-hidden="true">
        <span className="hidden h-px w-8 border-t border-dashed border-navy/40 sm:block" />
        <Plane className="size-4" />
        <span className="hidden h-px w-8 border-t border-dashed border-navy/40 sm:block" />
      </span>
      <p className="text-right font-display text-xl leading-none tracking-tight sm:text-2xl">{to}</p>
    </div>
  );
}

function TicketStub({
  brand,
  nameLabel,
  name,
  language,
  flightLabel,
  flight,
  gateLabel,
  gate,
}: {
  brand: string;
  nameLabel: string;
  name: string;
  language: string;
  flightLabel: string;
  flight: string;
  gateLabel: string;
  gate: string;
}) {
  const shown = name.trim();
  return (
    <aside className="boarding-pass-stub" aria-hidden="true">
      <p className="font-display text-lg leading-none tracking-tight">{brand}</p>
      <p className="min-w-0">
        <span className="block font-mono text-[0.62rem] tracking-[0.16em] uppercase opacity-60">{nameLabel}</span>
        <span className="mt-1 block truncate font-display text-lg leading-tight tracking-tight">{shown || "—"}</span>
        {language ? <span className="mt-1 block font-mono text-[0.62rem] tracking-[0.14em] uppercase opacity-80">{language}</span> : null}
      </p>
      <div className="flex gap-6 font-mono text-[0.62rem] tracking-[0.16em] uppercase">
        <p>
          <span className="block opacity-60">{flightLabel}</span>
          <span className="mt-1 block font-display text-xl tracking-normal normal-case">{flight}</span>
        </p>
        <p>
          <span className="block opacity-60">{gateLabel}</span>
          <span className="mt-1 block font-display text-xl tracking-normal normal-case">{gate}</span>
        </p>
      </div>
      <Barcode seed={shown || brand} />
    </aside>
  );
}

function Barcode({ seed }: { seed: string }) {
  const bars = Array.from({ length: 28 }, (_, index) => {
    const code = (seed.charCodeAt(index % seed.length) || 77) + index * 5;
    return code % 4 === 0 ? 3 : code % 3 === 0 ? 2 : 1;
  });
  return (
    <div className="boarding-barcode" aria-hidden="true">
      {bars.map((width, index) => (
        <span key={index} style={{ width: `${width}px` }} />
      ))}
    </div>
  );
}

function Field({
  id,
  label,
  requiredLabel,
  hint,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  requiredLabel?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 flex items-baseline gap-2 font-mono text-[0.65rem] tracking-[0.16em] uppercase">
        <span>{label}</span>
        {requiredLabel ? (
          <>
            <span aria-hidden="true" className="text-sky">
              *
            </span>
            <span className="sr-only">{requiredLabel}</span>
          </>
        ) : null}
        {hint ? <span className="text-deep/70">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-navy">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function EnquiryForm() {
  const { dictionary, locale } = useLanguage();
  const copy = dictionary.contact.form;
  const [phase, setPhase] = useState<Phase>("idle");
  const [issued, setIssued] = useState<IssuedPass | null>(null);
const [issuedDate, setIssuedDate] = useState<Date | null>(null);

useEffect(() => {
  const frame = requestAnimationFrame(() => {
    setIssuedDate(new Date());
  });

  return () => cancelAnimationFrame(frame);
}, []);

const issuedOn = useMemo(
  () =>
    issuedDate
      ? new Intl.DateTimeFormat(localeTags[locale], {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(issuedDate)
      : "—",
  [issuedDate, locale],
);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    getValues,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { name: "", email: "", contact: "", language: "", enquiry: "", company: "" },
  });

  const passenger = useWatch({ control, name: "name" });
  const chosenLanguage = useWatch({ control, name: "language" });
  const email = useWatch({ control, name: "email" });
  const contactNumber = useWatch({ control, name: "contact" });
  const ready = [passenger, email, contactNumber, chosenLanguage].filter((value) => value?.trim()).length;

  const [noticeHref, setNoticeHref] = useState("https://wa.me/919391323360");

  const hrefFor = (formValues: FormValues) => {
    const language = formValues.language === "" ? undefined : formValues.language;
    return whatsAppHref({
      name: formValues.name,
      email: formValues.email,
      contact: formValues.contact,
      language,
      enquiry: formValues.enquiry,
    });
  };

  const onSubmit = handleSubmit(async (formValues) => {
    if (formValues.company.trim()) {
      setNoticeHref(hrefFor(formValues));
      setPhase("unsent");
      requestAnimationFrame(() => document.getElementById("enquiry-status")?.focus());
      return;
    }

    const parsed = enquirySchema.safeParse({
      name: formValues.name,
      email: formValues.email.trim(),
      contact: formValues.contact,
      language: formValues.language,
      enquiry: formValues.enquiry,
    });

    if (!parsed.success) {
      clearErrors();
      const messages: Record<string, string> = {
        name: copy.errName,
        email: copy.errEmail,
        contact: copy.errContact,
        language: copy.errLanguage,
      };
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key in messages) {
          setError(key as "name" | "email" | "contact" | "language", { message: messages[key] });
        }
      }
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>("#enquiry-form [aria-invalid='true']")?.focus();
      });
      return;
    }

    setPhase("sending");
    const comment = parsed.data.enquiry.trim() || copy.noComment;
    const result = await submitEnquiry(parsed.data, comment);
    if (result.status === "sent") {
      const languageLabel = copy.languages.find((option) => option.value === parsed.data.language)?.label ?? parsed.data.language;
      setIssued({ name: parsed.data.name, language: languageLabel });
      reset();
      setPhase("sent");
    } else {
      setNoticeHref(result.whatsappHref);
      setPhase("unsent");
    }
    requestAnimationFrame(() => document.getElementById("enquiry-status")?.focus());
  });

  const ticket = dictionary.alliances;
  const routeFrom = dictionary.hero.lines[0];
  const routeTo = dictionary.hero.lines[2];
  const shownName = phase === "sent" ? (issued?.name ?? "") : passenger;
  const shownLanguage = phase === "sent" ? (issued?.language ?? "") : copy.languages.find((option) => option.value === chosenLanguage)?.label ?? "";

  if (phase === "sent") {
    return (
      <div className="boarding-pass">
        <div id="enquiry-status" tabIndex={-1} role="status" className="boarding-pass-main outline-none">
          <PassHead flightLabel={ticket.columns.flight} flight={pass.flight} date={issuedOn} status={ticket.statuses.boarding} ready={4} />
          <Route from={routeFrom} to={routeTo} />
          <p className="font-display text-3xl leading-tight tracking-tight">{issued?.name}</p>
          <p className="mt-3 max-w-md text-base leading-relaxed">{copy.success}</p>
          <button
            type="button"
            className="mt-8 rounded-full bg-navy px-6 py-3 text-sm text-ivory"
            onClick={() => {
              setIssued(null);
              setPhase("idle");
            }}
          >
            {copy.another}
          </button>
        </div>
        <TicketStub
          brand={site.name}
          nameLabel={copy.name}
          name={shownName}
          language={shownLanguage}
          flightLabel={ticket.columns.flight}
          flight={pass.flight}
          gateLabel={ticket.columns.gate}
          gate={pass.gate}
        />
      </div>
    );
  }

  return (
    <form id="enquiry-form" noValidate onSubmit={onSubmit} aria-busy={phase === "sending"} className="boarding-pass">
      <div className="boarding-pass-main">
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>

      <PassHead flightLabel={ticket.columns.flight} flight={pass.flight} date={issuedOn} status={ticket.statuses.boarding} ready={ready} />
      <Route from={routeFrom} to={routeTo} />

      {phase === "unsent" ? (
        <div id="enquiry-status" tabIndex={-1} role="alert" className="mb-6 border-l-2 border-sky pl-4 outline-none">
          <p>{copy.failure}</p>
          <a href={noticeHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium">
            <BrandIcon name="whatsapp" className="size-4" />
            {copy.whatsapp}
          </a>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={copy.name} requiredLabel={copy.required} error={errors.name?.message} id="name">
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder={copy.placeholders.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={fieldClass}
            {...register("name")}
          />
        </Field>
        <Field label={copy.email} requiredLabel={copy.required} error={errors.email?.message} id="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder={copy.placeholders.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={fieldClass}
            {...register("email")}
          />
        </Field>
        <Field label={copy.contact} requiredLabel={copy.required} error={errors.contact?.message} id="contact-number">
          <input
            id="contact-number"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder={copy.placeholders.contact}
            aria-invalid={errors.contact ? true : undefined}
            aria-describedby={errors.contact ? "contact-number-error" : undefined}
            className={fieldClass}
            {...register("contact")}
          />
        </Field>
        <Field label={copy.language} requiredLabel={copy.required} error={errors.language?.message} id="language">
          <select
            id="language"
            autoComplete="off"
            aria-invalid={errors.language ? true : undefined}
            aria-describedby={errors.language ? "language-error" : undefined}
            className={`${fieldClass} boarding-select appearance-none`}
            {...register("language")}
          >
            <option value="">{copy.placeholders.language}</option>
            {copy.languages.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={copy.enquiry}
          hint={copy.optional}
          id="enquiry"
          className="sm:col-span-2"
        >
          <textarea
            id="enquiry"
            rows={4}
            placeholder={copy.placeholders.enquiry}
            className={`${fieldClass} resize-y`}
            {...register("enquiry")}
          />
        </Field>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={phase === "sending"}
          className="rounded-full bg-navy px-6 py-3 text-sm text-ivory disabled:opacity-60"
        >
          {phase === "sending" ? copy.sending : copy.submit}
        </button>
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-1 py-3 text-sm"
          onClick={(event) => {
            event.currentTarget.href = hrefFor(getValues());
          }}
        >
          <BrandIcon name="whatsapp" className="size-4" />
          {copy.whatsapp}
        </a>
      </div>
      </div>
      <TicketStub
        brand={site.name}
        nameLabel={copy.name}
        name={shownName}
        language={shownLanguage}
        flightLabel={ticket.columns.flight}
        flight={pass.flight}
        gateLabel={ticket.columns.gate}
        gate={pass.gate}
      />
    </form>
  );
}

