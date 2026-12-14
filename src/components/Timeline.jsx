// A plain list for now. Scroll animation arrives in Stage 4.
export default function Timeline({ items }) {
  return (
    <section id="story">
      <h2>Timeline</h2>
      <ol>
        {items.map((item) => (
          <li key={item.title}>
            <strong>{item.year}</strong>: {item.title}
            <p>{item.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
