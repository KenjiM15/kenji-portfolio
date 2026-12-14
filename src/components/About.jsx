export default function About({ profile }) {
  return (
    <section id="about" className="about">
      <div className="story">
        <h2>About</h2>
        {profile.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {/* condition ? A : B means "if there is a photo show it, otherwise the note" */}
      {profile.photo ? (
        <img className="photo" src={profile.photo} alt={`Portrait of ${profile.name}`} />
      ) : (
        <div className="photo-missing">TODO: your photo</div>
      )}
    </section>
  );
}
