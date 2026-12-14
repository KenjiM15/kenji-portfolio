// The first screen: your photo fills it, your name sits on top.
// The gold field is drawn by effects/GoldField.jsx, behind the whole page.
export default function Hero({ profile }) {
  return (
    <header className="hero">
      <div className="hero-media">
        {/* Until there is a real photo, the silhouette placeholder is shown. */}
        <img
          src={profile.photo || "/photo-placeholder.svg"}
          alt={profile.photo ? `Portrait of ${profile.name}` : "Placeholder for your photo"}
        />
      </div>
      <h1>{profile.name}</h1>
      <div className="hero-side">
        <p className="headline">{profile.headline}</p>
        <p className="location">{profile.location}</p>
        <div className="button-row">
          <a className="button" href="#projects">See my projects</a>
          <a className="button quiet" href="#contact">Contact me</a>
        </div>
      </div>
    </header>
  );
}
