"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildAuditDraft } from "@/lib/audit";
import { site } from "@/lib/site";

const inputClass =
  "audit-input h-12 rounded-sm bg-background px-3 text-base dark:bg-background md:text-base";

export function AuditForm() {
  const [draft, setDraft] = useState<ReturnType<typeof buildAuditDraft> | null>(null);
  const [status, setStatus] = useState("");
  const draftPanel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (draft) draftPanel.current?.focus();
  }, [draft]);

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    for (const name of ["name", "company"]) {
      const field = form.elements.namedItem(name) as HTMLInputElement;
      field.setCustomValidity("");
      if (!field.value.trim()) {
        field.setCustomValidity("Please enter a value, not just spaces.");
        field.reportValidity();
        return;
      }
    }
    const values = new FormData(form);
    const get = (key: string) => String(values.get(key) || "").trim();
    setDraft(
      buildAuditDraft(
        {
          name: get("name"),
          company: get("company"),
          email: get("email"),
          website: get("website"),
          volume: get("volume"),
          message: get("message"),
        },
        site.email,
      ),
    );
    setStatus("Your draft is ready. Nothing has been sent yet.");
  }

  function clearDraft() {
    setDraft(null);
    setStatus("");
  }

  async function copyDraft() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setStatus("Draft copied. Paste it into your email app and send it when ready.");
    } catch {
      setStatus("Copy is unavailable in this browser. Select and copy the draft below instead.");
    }
  }

  return (
    <div>
      <p id="form-help" className="form-help">
        Fields marked * are required. This prepares an email for you to review and send.
      </p>
      <noscript>
        <p className="body-copy">
          This draft builder needs JavaScript. You can email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>{" "}
          directly instead.
        </p>
        <style>{".js-audit-form { display: none; }"}</style>
      </noscript>
      <form
        className="audit-form js-audit-form"
        action={`mailto:${site.email}`}
        method="post"
        encType="text/plain"
        onSubmit={prepareDraft}
        onChange={clearDraft}
        onInput={clearDraft}
        aria-describedby="form-help form-privacy"
      >
        <div className="form-row">
          <div className="field">
            <Label htmlFor="audit-name" className="text-sm leading-normal">
              Name *
            </Label>
            <Input
              id="audit-name"
              name="name"
              autoComplete="name"
              required
              maxLength={80}
              placeholder="Your name"
              className={inputClass}
              onInput={(e) => e.currentTarget.setCustomValidity("")}
            />
          </div>
          <div className="field">
            <Label htmlFor="audit-company" className="text-sm leading-normal">
              Company *
            </Label>
            <Input
              id="audit-company"
              name="company"
              autoComplete="organization"
              required
              maxLength={100}
              placeholder="Company name"
              className={inputClass}
              onInput={(e) => e.currentTarget.setCustomValidity("")}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <Label htmlFor="audit-email" className="text-sm leading-normal">
              Work email *
            </Label>
            <Input
              id="audit-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={160}
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>
          <div className="field">
            <Label htmlFor="audit-website" className="text-sm leading-normal">
              Website <span className="optional">(optional)</span>
            </Label>
            <Input
              id="audit-website"
              name="website"
              type="url"
              autoComplete="url"
              maxLength={200}
              placeholder="https://yourcompany.com"
              className={inputClass}
            />
          </div>
        </div>
        <div className="field">
          <Label htmlFor="audit-volume" className="text-sm leading-normal">
            Approximate unsold estimates / old opportunities *
          </Label>
          <select id="audit-volume" name="volume" required defaultValue="" className="audit-select">
            <option value="" disabled>
              Select a range
            </option>
            <option>Fewer than 50</option>
            <option>50–200</option>
            <option>201–500</option>
            <option>More than 500</option>
            <option>Not sure yet</option>
          </select>
        </div>
        <div className="field">
          <Label htmlFor="audit-message" className="text-sm leading-normal">
            Anything else we should know? <span className="optional">(optional)</span>
          </Label>
          <Textarea
            id="audit-message"
            name="message"
            maxLength={800}
            rows={3}
            placeholder="A little context about your business or pipeline…"
            className={`${inputClass} min-h-28 resize-y`}
          />
        </div>
        <p id="form-privacy" className="form-help">
          Please don&apos;t include homeowner details or customer records. This site does not store
          or submit these fields; the draft remains in this page until you copy it or open it in
          your email app.
        </p>
        <Button type="submit" size="lg" className="button-primary w-full justify-between">
          Prepare audit email <ArrowUpRight aria-hidden="true" />
        </Button>
      </form>
      <p role="status" aria-live="polite" className="draft-status">
        {status}
      </p>
      {draft && (
        <div
          ref={draftPanel}
          tabIndex={-1}
          className="draft-panel"
          aria-label="Review your audit email draft"
        >
          <h3>Review your email draft</h3>
          <p className="form-help mt-2">
            Send it to {site.email} from your email app. This website cannot confirm delivery.
          </p>
          <Textarea
            aria-label="Email draft to copy"
            value={draft.text}
            readOnly
            className={`${inputClass} mt-5 min-h-64 resize-y text-sm md:text-sm`}
          />
          <div className="draft-actions">
            <Button asChild className="button-secondary">
              <a href={draft.href}>
                <Mail aria-hidden="true" />
                Open in email app
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="button-secondary"
              onClick={copyDraft}
            >
              <Copy aria-hidden="true" />
              Copy email text
            </Button>
          </div>
          <p className="form-help mt-3">
            No email app opened? Copy the draft and paste it into your webmail.
          </p>
        </div>
      )}
    </div>
  );
}
