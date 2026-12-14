export default function About({ profile }) {
  return (
    <section id="about" className="about">
      <h2>About</h2>
      <div className="story">
        <p>{profile.fullName}</p>
        {profile.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
