export type AuditDetails = {
  name: string;
  company: string;
  email: string;
  website: string;
  volume: string;
  message: string;
};

export function buildAuditDraft(details: AuditDetails, recipient: string) {
  const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();
  const subject = `Recovery audit — ${singleLine(details.company)}`;
  const body = [
    "Hi Aman,",
    "",
    "I'd like to explore a recovery audit for my company.",
    "",
    `Name: ${singleLine(details.name)}`,
    `Company: ${singleLine(details.company)}`,
    `Work email: ${singleLine(details.email)}`,
    `Website: ${singleLine(details.website) || "Not provided"}`,
    `Approximate opportunities: ${singleLine(details.volume)}`,
    "",
    details.message.trim() || "No additional message.",
  ].join("\n");

  return {
    subject,
    body,
    text: `To: ${recipient}\nSubject: ${subject}\n\n${body}`,
    href: `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}
