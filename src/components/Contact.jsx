import ContactForm from "./ContactForm";

const names = { email: "Email me", linkedin: "LinkedIn", github: "GitHub" };

export default function Contact({ links, formId }) {
  return (
    <footer id="contact" className="contact">
      <div>
        <h2>Contact</h2>
        {/* Object.entries turns { email: "...", github: "..." } into a list we can map over. */}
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
      </div>
      <ContactForm formId={formId} />
    </footer>
  );
}
