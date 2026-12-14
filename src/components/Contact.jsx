// Links only for now. The Formspree form arrives in Stage 7.
export default function Contact({ links }) {
  // Object.entries turns { email: "...", github: "..." } into a list we can map over.
  return (
    <footer id="contact">
      <h2>Contact</h2>
      <ul>
        {Object.entries(links).map(([label, value]) => (
          <li key={label}>
            {value.startsWith("TODO") ? (
              value
            ) : (
              <a href={label === "email" ? `mailto:${value}` : value}>{label}</a>
            )}
          </li>
        ))}
      </ul>
    </footer>
  );
}
