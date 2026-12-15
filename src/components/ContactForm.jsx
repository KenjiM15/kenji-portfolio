import { useEffect, useRef, useState } from "react";
import { flyToInbox } from "../effects/sendDot";
import { effects } from "../effects/settings";

// Sends the message to Formspree, which emails it to you.
export default function ContactForm({ formId }) {
  const [status, setStatus] = useState("ready"); // ready | sending | sent | failed
  const ready = !formId.startsWith("TODO");
  const button = useRef(null);
  const inbox = useRef(null);

  // Once the message has gone, a gold dot flies from the button into the envelope.
  useEffect(() => {
    if (status === "sent" && effects.sendDot) flyToInbox(button.current, inbox.current);
  }, [status]);

  const send = async (event) => {
    event.preventDefault(); // stop the browser from leaving the page
    const form = event.target;
    setStatus("sending");
    try {
      const response = await fetch(`https://formspree.io/f/${formId}`, {
        method: "POST",
        body: new FormData(form), // collects every field that has a "name"
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Formspree refused the message");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("failed"); // what was typed stays in the form
    }
  };

  return (
    <form
      className="contact-form"
      onSubmit={send}
      onInput={() => status === "sent" && setStatus("ready")} // typing again resets the button
    >
      <label>
        Your name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Your email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Message
        <textarea name="message" rows="5" required />
      </label>

      {/* Honeypot: people never see it, spam bots fill it in, Formspree drops those. */}
      <input name="_gotcha" className="honeypot" tabIndex="-1" autoComplete="off" aria-hidden="true" />

      <button
        ref={button}
        type="submit"
        className={status === "sent" ? "button sent" : "button"}
        disabled={!ready || status === "sending"}
      >
        {status === "sending" ? "Sending..." : status === "sent" ? "Sent ✓" : "Send message"}
      </button>

      <p role="status">
        {!ready && "TODO: add the Formspree form ID to switch this form on."}
        {status === "sent" && (
          <>
            <span className="inbox" ref={inbox} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="6" width="18" height="12" rx="2" />
                <path d="m3.5 7 8.5 6 8.5-6" />
              </svg>
            </span>
            Message sent. Thank you, I'll reply by email.
          </>
        )}
        {status === "failed" && "That didn't send. Please try again, or use the email button."}
      </p>
    </form>
  );
}
