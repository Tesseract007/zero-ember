"use client";

import { useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useForm, ValidationError } from "@formspree/react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  applyWhitespaceValidity,
  AUDIT_FIELD_LIMITS,
  AUDIT_SUCCESS_MESSAGE,
  AUDIT_VOLUME_OPTIONS,
  describeFormspreeError,
} from "@/lib/audit";
import { site } from "@/lib/site";

const inputClass =
  "audit-input rounded-sm bg-background px-3 text-base dark:bg-background md:text-base";

type AuditFormFields = {
  name: string;
  company: string;
  email: string;
  website: string;
  volume: string;
  message: string;
  _gotcha: string;
};

export function AuditForm() {
  const [state, handleSubmit] = useForm<AuditFormFields>(site.formspree.formId);
  const submittingRef = useRef(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const formError = describeFormspreeError(state.errors);

  useEffect(() => {
    if (state.succeeded || state.errors) {
      statusRef.current?.focus();
    }
  }, [state.succeeded, state.errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (submittingRef.current || state.submitting) {
      event.preventDefault();
      return;
    }
    if (!applyWhitespaceValidity(event.currentTarget)) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
    void handleSubmit(event).finally(() => {
      submittingRef.current = false;
    });
  }

  if (state.succeeded) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="form-success">
        <p className="body-copy">{AUDIT_SUCCESS_MESSAGE}</p>
        <p className="form-help mt-4">
          If you need to reach us directly, email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div>
      <p id="form-help" className="form-help">
        Free audit. No CRM access or customer records are needed at this stage. We&apos;ll respond
        within one business day. Fields marked * are required.
      </p>
      <noscript>
        <p className="body-copy">
          This form needs JavaScript to send a request in this page. You can email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>{" "}
          directly instead.
        </p>
        <style>{".js-audit-form { display: none; }"}</style>
      </noscript>
      <form
        className="audit-form js-audit-form"
        onSubmit={onSubmit}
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
              maxLength={AUDIT_FIELD_LIMITS.name}
              placeholder="Your name"
              className={inputClass}
              aria-invalid={hasFieldError(state.errors, "name")}
              aria-describedby={
                hasFieldError(state.errors, "name") ? "audit-name-error" : undefined
              }
              onInput={(event) => event.currentTarget.setCustomValidity("")}
            />
            <ValidationError
              id="audit-name-error"
              field="name"
              errors={state.errors}
              className="form-error"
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
              maxLength={AUDIT_FIELD_LIMITS.company}
              placeholder="Company name"
              className={inputClass}
              aria-invalid={hasFieldError(state.errors, "company")}
              aria-describedby={
                hasFieldError(state.errors, "company") ? "audit-company-error" : undefined
              }
              onInput={(event) => event.currentTarget.setCustomValidity("")}
            />
            <ValidationError
              id="audit-company-error"
              field="company"
              errors={state.errors}
              className="form-error"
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
              maxLength={AUDIT_FIELD_LIMITS.email}
              placeholder="you@company.com"
              className={inputClass}
              aria-invalid={hasFieldError(state.errors, "email")}
              aria-describedby={
                hasFieldError(state.errors, "email") ? "audit-email-error" : undefined
              }
            />
            <ValidationError
              id="audit-email-error"
              field="email"
              errors={state.errors}
              className="form-error"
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
              maxLength={AUDIT_FIELD_LIMITS.website}
              placeholder="https://yourcompany.com"
              className={inputClass}
              aria-invalid={hasFieldError(state.errors, "website")}
              aria-describedby={
                hasFieldError(state.errors, "website")
                  ? "audit-website-hint audit-website-error"
                  : "audit-website-hint"
              }
            />
            <p id="audit-website-hint" className="form-help">
              Include https://, or leave this blank.
            </p>
            <ValidationError
              id="audit-website-error"
              field="website"
              errors={state.errors}
              className="form-error"
            />
          </div>
        </div>
        <div className="field">
          <Label htmlFor="audit-volume" className="text-sm leading-normal">
            Approximate backlog <span className="optional">(optional)</span>
          </Label>
          <select
            id="audit-volume"
            name="volume"
            defaultValue="Not sure yet"
            className="audit-select"
            aria-invalid={hasFieldError(state.errors, "volume")}
            aria-describedby={
              hasFieldError(state.errors, "volume") ? "audit-volume-error" : undefined
            }
          >
            {AUDIT_VOLUME_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <ValidationError
            id="audit-volume-error"
            field="volume"
            errors={state.errors}
            className="form-error"
          />
        </div>
        <div className="field">
          <Label htmlFor="audit-message" className="text-sm leading-normal">
            Anything else we should know? <span className="optional">(optional)</span>
          </Label>
          <Textarea
            id="audit-message"
            name="message"
            maxLength={AUDIT_FIELD_LIMITS.message}
            rows={3}
            placeholder="A little context about your business or follow-up process…"
            className={`${inputClass} min-h-28 resize-y`}
            aria-invalid={hasFieldError(state.errors, "message")}
            aria-describedby={
              hasFieldError(state.errors, "message") ? "audit-message-error" : undefined
            }
          />
          <ValidationError
            id="audit-message-error"
            field="message"
            errors={state.errors}
            className="form-error"
          />
        </div>
        <div className="formspree-gotcha" aria-hidden="true">
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        <p id="form-privacy" className="form-help">
          We&apos;ll use these details to assess and respond to your inquiry. Formspree processes
          and stores submissions. Do not submit homeowner details, customer records, sensitive
          personal information, or CRM exports. See the{" "}
          <Link className="underline" href="/privacy">
            Privacy Notice
          </Link>
          {"."}
        </p>
        <Button
          type="submit"
          size="lg"
          className="button-primary h-auto min-h-13 w-full justify-between whitespace-normal"
          disabled={state.submitting}
          aria-busy={state.submitting}
        >
          {state.submitting ? (
            "Sending…"
          ) : (
            <>
              {site.primaryCta} <ArrowUpRight aria-hidden="true" />
            </>
          )}
        </Button>
        <p role="status" aria-live="polite" className="form-status">
          {state.submitting ? "Sending…" : ""}
        </p>
        {state.errors ? (
          <div
            ref={statusRef}
            tabIndex={-1}
            role="alert"
            aria-live="assertive"
            className="form-error-summary"
          >
            {formError}
          </div>
        ) : null}
      </form>
    </div>
  );
}

function hasFieldError(
  errors: { getFieldErrors: (field: keyof AuditFormFields) => ReadonlyArray<unknown> } | null,
  field: keyof AuditFormFields,
): boolean {
  return Boolean(errors?.getFieldErrors(field).length);
}
