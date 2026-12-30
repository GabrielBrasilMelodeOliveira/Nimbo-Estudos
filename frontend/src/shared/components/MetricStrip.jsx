import { ButtonBase } from "@mui/material";

export default function MetricStrip({ items, label }) {
  return (
    <section className="metric-strip" aria-label={label}>
      {items.map(
        ({ label, value, detail, icon: Icon, onClick, tone = "blue" }) => {
          const Element = onClick ? ButtonBase : "div";
          return (
            <Element className="metric-cell" key={label} onClick={onClick}>
              <span className={"metric-symbol " + tone}>
                <Icon size={20} />
              </span>
              <span className="metric-name">{label}</span>
              <strong>{value}</strong>
              {detail && <small>{detail}</small>}
            </Element>
          );
        },
      )}
    </section>
  );
}
