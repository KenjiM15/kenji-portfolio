export default function About({ profile }) {
  return (
    <section id="about">
      <h2>About</h2>
      {/* condition ? A : B means "if there is a photo show it, otherwise the note" */}
      {profile.photo ? (
        <img src={profile.photo} alt={`Portrait of ${profile.name}`} width="240" />
      ) : (
        <p>TODO: your photo</p>
      )}
      {profile.story.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </section>
  );
}
