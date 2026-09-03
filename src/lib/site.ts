export const site = {
  name: "Zero Ember",
  email: "aman@zeroember.com",
  title: "Zero Ember — Recover the opportunities you've already paid for.",
  description:
    "Zero Ember helps home-service businesses identify old estimates and dormant qualified leads worth revisiting, run client-approved follow-up, and return interested homeowners to the sales team.",
  primaryCta: "Request a Free Recovery Audit",
  formspree: {
    formId: "maeyqger",
    origin: "https://formspree.io",
  },
} as const;

export function formspreeEndpoint(
  config: { formId: string; origin: string } = site.formspree,
): string {
  return `${config.origin}/f/${config.formId}`;
}
