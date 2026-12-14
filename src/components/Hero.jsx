// The first screen: your photo fills it, your name sits on top.
// The gold field is drawn by effects/GoldField.jsx, behind the whole page.
export default function Hero({ profile }) {
  return (
    <header className="hero">
      {/* Three layers: gold backdrop, then the gold specks, then you. */}
      <div className="hero-media" />
      {profile.photo && (
        <div className="hero-figure">
          <img src={profile.photo} alt={`Portrait of ${profile.name}`} />
        </div>
      )}
      <h1>
        <span className="rise">{profile.name}</span>
      </h1>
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
