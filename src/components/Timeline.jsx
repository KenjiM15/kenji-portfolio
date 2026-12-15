// Your story, shown like the run history of a Make.com scenario: newest run first,
// each with a status pill. effects/TimelineLine.jsx "logs" each row as it scrolls into view.
const labels = {
  school: "Study",
  work: "Work",
  project: "Projects",
  "turning-point": "Turning point",
};

export default function Timeline({ items, title }) {
  const newestFirst = [...items].reverse(); // a copy: reverse() would change the data itself

  return (
    <section id="story">
      <h2>{title}</h2>
      <ol className="timeline" reversed>
        {newestFirst.map((item) => (
          <li key={item.title} data-type={item.type}>
            <span className="run-pill">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="m7.5 12.5 3 3 6-6.5" />
              </svg>
              {labels[item.type] ?? item.type}
            </span>
            <span className="year">{item.year}</span>
            <div>
              <h3>{item.title}</h3>
              {item.detail && <p>{item.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
