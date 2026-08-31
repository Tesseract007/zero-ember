const opportunities = [
  {
    title: "Unsold estimates",
    description: "Homeowners who received a quote but never moved forward.",
  },
  {
    title: "Dormant leads",
    description: "Qualified enquiries that stopped responding or went inactive.",
  },
  {
    title: "Old opportunities",
    description: "Previous prospects worth revisiting based on timing, value, and context.",
  },
];

export function Opportunities() {
  return (
    <section id="opportunities" className="section" aria-labelledby="opportunities-title">
      <div className="site-container section-grid">
        <div className="section-intro">
          <p className="eyebrow">03 / What we recover</p>
          <h2 id="opportunities-title" className="section-title">
            Built for opportunities that didn&apos;t close the first time.
          </h2>
          <p className="body-copy mt-7">
            We don&apos;t replace your CRM or sales team. We help extract more value from
            opportunities already inside them.
          </p>
        </div>
        <ul className="opportunity-list">
          {opportunities.map((item, index) => (
            <li key={item.title}>
              <span className="opportunity-number" aria-hidden="true">
                0{index + 1}
              </span>
              <div>
                <h3>{item.title}</h3>
                <p className="body-copy">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
