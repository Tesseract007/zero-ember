export const AUDIT_SUCCESS_MESSAGE =
  "Request received. We’ll review your company and respond within one business day.";

export const AUDIT_FIELD_LIMITS = {
  name: 80,
  company: 100,
  email: 160,
  website: 200,
  message: 800,
} as const;

export const AUDIT_VOLUME_OPTIONS = [
  "Fewer than 500",
  "500-1,000",
  "1,001-2,000",
  "More than 2,000",
  "Not sure yet",
] as const;

export const WHITESPACE_MESSAGE = "Please enter a value, not just spaces.";
export const RATE_LIMIT_MESSAGE = "Too many requests were sent. Wait a minute, then try again.";
export const NETWORK_FAILURE_MESSAGE =
  "We couldn’t confirm whether your request was received. Please try again, or email aman@zeroember.com.";
export const PROVIDER_REJECTION_MESSAGE =
  "The request wasn’t accepted. You can try again, or email aman@zeroember.com.";
export const FIELD_ERROR_SUMMARY = "Please check the highlighted fields and try again.";

export type FormspreeLikeError = {
  getFormErrors: () => ReadonlyArray<{ code: string; message: string }>;
  getAllFieldErrors: () => ReadonlyArray<
    [string, ReadonlyArray<{ code: string; message: string }>]
  >;
};

const NETWORK_ERROR_PATTERN =
  /failed to fetch|networkerror|load failed|network request failed|fetch failed|unknown error while posting|err_failed|\bfailed\b/i;
const RATE_LIMIT_PATTERN = /too many|rate limit|429/i;
const PROVIDER_CODES = new Set([
  "BLOCKED",
  "EMPTY",
  "FORM_NOT_FOUND",
  "INACTIVE",
  "PROJECT_NOT_FOUND",
]);

export function applyWhitespaceValidity(form: {
  elements: { namedItem: (name: string) => unknown };
}): boolean {
  for (const name of ["name", "company"] as const) {
    const field = form.elements.namedItem(name) as {
      value: string;
      setCustomValidity: (message: string) => void;
      reportValidity: () => boolean;
    } | null;
    if (!field) continue;
    field.setCustomValidity("");
    if (!field.value.trim()) {
      field.setCustomValidity(WHITESPACE_MESSAGE);
      field.reportValidity();
      return false;
    }
  }
  return true;
}

export function describeFormspreeError(error: FormspreeLikeError | null): string {
  if (!error) return "";

  const formErrors = error.getFormErrors();
  const formText = formErrors.map((item) => item.message).join(" ");
  const formCodes = formErrors.map((item) => item.code);
  const hasFieldErrors = error.getAllFieldErrors().some(([, errors]) => errors.length > 0);

  if (RATE_LIMIT_PATTERN.test(formText)) {
    return RATE_LIMIT_MESSAGE;
  }
  if (NETWORK_ERROR_PATTERN.test(formText)) {
    return NETWORK_FAILURE_MESSAGE;
  }
  if (formCodes.some((code) => PROVIDER_CODES.has(code))) {
    return PROVIDER_REJECTION_MESSAGE;
  }
  if (formErrors.length > 0) {
    return PROVIDER_REJECTION_MESSAGE;
  }
  if (hasFieldErrors) {
    return FIELD_ERROR_SUMMARY;
  }
  return PROVIDER_REJECTION_MESSAGE;
}
