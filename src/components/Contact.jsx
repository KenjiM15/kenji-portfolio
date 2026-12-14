// Links only for now. The Formspree form arrives in Stage 7.
const names = { email: "Email me", linkedin: "LinkedIn", github: "GitHub" };

export default function Contact({ links }) {
  // Object.entries turns { email: "...", github: "..." } into a list we can map over.
  return (
    <footer id="contact" className="contact">
      <h2>Contact</h2>
      <ul className="button-row">
        {Object.entries(links).map(([label, value]) => (
          <li key={label}>
            {value.startsWith("TODO") ? (
              <span className="button quiet">{value}</span>
            ) : (
              <a className="button" href={label === "email" ? `mailto:${value}` : value}>
                {names[label]}
              </a>
            )}
          </li>
        ))}
      </ul>
    </footer>
  );
}
