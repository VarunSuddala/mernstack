const SectionCard = ({ title, subtitle, actions, children, wide = false }) => (
  <section className={`surface${wide ? " wide-surface" : ""}`}>
    <div className="surface-head">
      <div>
        <p className="eyebrow">{subtitle}</p>
        <h2>{title}</h2>
      </div>
      {actions ? <div className="surface-actions">{actions}</div> : null}
    </div>
    <div>{children}</div>
  </section>
);

export default SectionCard;
