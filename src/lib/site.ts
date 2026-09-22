export const site = {
  name: "Zero Ember",
  email: "aman@zeroember.com",
  title: "Zero Ember | Managed Recovery for Unsold Estimates",
  description:
    "Managed email recovery for U.S. home improvement businesses. Revisit unsold estimates, manage approved follow-up and hand interested homeowners back to your team. Start with a free Recovery Audit.",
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
