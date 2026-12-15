import ContactForm from "./ContactForm";

const names = { email: "Email me", linkedin: "LinkedIn", github: "GitHub" };

export default function Contact({ links, resume, formId, title }) {
  return (
    <footer id="contact" className="contact">
      <div>
        <h2>{title}</h2>
        {/* Object.entries turns { email: "...", github: "..." } into a list we can map over. */}
        <ul className="button-row">
          {Object.entries(links)
            // A link still marked TODO stays hidden until you fill it in (data/profile.js).
            .filter(([, value]) => !value.startsWith("TODO"))
            .map(([label, value]) => (
              <li key={label}>
                <a className="button" href={label === "email" ? `mailto:${value}` : value}>
                  {names[label]}
                </a>
              </li>
            ))}
          {resume && (
            <li>
              {/* download="..." saves the file under this name instead of opening it. */}
              <a className="button quiet" href={resume} download="Keane-Andre-Manlapao-Resume.pdf">
                Download resume
              </a>
            </li>
          )}
        </ul>
      </div>
      <ContactForm formId={formId} />
    </footer>
  );
}
