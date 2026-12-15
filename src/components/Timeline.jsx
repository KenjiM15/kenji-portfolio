// A plain list for now. Scroll animation arrives in Stage 4.
export default function Timeline({ items }) {
  return (
    <section id="story">
      <h2>Timeline</h2>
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
