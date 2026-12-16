// Your story, newest first: the year, then what happened.
export default function Timeline({ items, title }) {
  const newestFirst = [...items].reverse(); // a copy: reverse() would change the data itself

  return (
    <section id="story">
      <h2>{title}</h2>
      <ol className="timeline" reversed>
        {newestFirst.map((item) => (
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
