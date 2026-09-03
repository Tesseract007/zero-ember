const rows = [
  {
    label: "Historical record categories",
    value: "Unsold estimates and dormant qualified leads confirmed as eligible to consider.",
  },
  {
    label: "Segmentation criteria",
    value: "Age, source, status, and stated interest, using only the agreed records.",
  },
  {
    label: "Exclusion categories",
    value: "Client exclusions, consent information, opt-outs, and suppression lists.",
  },
  {
    label: "Recommended initial test",
    value: "A small, supervised first batch rather than the entire dataset at once.",
  },
  {
    label: "Messaging approval",
    value: "Client-approved copy, channels, recipient criteria, and exclusions before send.",
  },
  {
    label: "Handoff rules",
    value: "Interested homeowners returned to the client's sales team.",
  },
  {
    label: "Measurement plan",
    value: "Replies, interest classification, and a results report for the agreed test.",
  },
];

export function AuditArtifact() {
  return (
    <figure id="audit-example" className="audit-artifact">
      <p className="eyebrow">Illustrative Recovery Audit</p>
      <h3>Example structure — no customer data</h3>
      <dl className="artifact-rows">
        {rows.map((row) => (
          <div key={row.label} className="artifact-row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="artifact-caption">
        Example structure only. This is not a client report and contains no customer data.
      </figcaption>
    </figure>
  );
}
