const MetricCard = ({ label, value, note }) => (
  <article className="metric-card">
    <p className="metric-label">{label}</p>
    <h3>{value}</h3>
    {note ? <p className="metric-note">{note}</p> : null}
  </article>
);

export default MetricCard;
