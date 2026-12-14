import { Fragment } from "react";

// Puts each word in its own <span>, so effects/WordLight.jsx can light them one by one.
const inWords = (text) =>
  text.split(" ").map((word, index) => (
    <Fragment key={index}>
      <span className="word">{word}</span>{" "}
    </Fragment>
  ));

export default function About({ profile }) {
  return (
    <section id="about" className="about">
      <h2>About</h2>
      <div className="story">
        <p>{inWords(profile.fullName)}</p>
        {profile.story.map((paragraph) => (
          <p key={paragraph}>{inWords(paragraph)}</p>
        ))}
      </div>
    </section>
  );
}
