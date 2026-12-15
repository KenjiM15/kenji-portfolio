// Your story, year by year. effects/TimelineLine.jsx draws the gold line as you scroll.
export default function Timeline({ items, title }) {
  return (
    <section id="story">
      <h2>{title}</h2>
      <ol className="timeline">
        {items.map((item) => (
          <li key={item.title}>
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
