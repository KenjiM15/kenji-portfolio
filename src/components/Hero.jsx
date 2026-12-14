// The first screen. The 3D gold particles arrive in Stage 5.
export default function Hero({ profile }) {
  return (
    <header className="hero">
      <h1>{profile.name}</h1>
      <p className="headline">{profile.headline}</p>
      <p className="location">{profile.location}</p>
      <div className="button-row">
        <a className="button" href="#projects">See my projects</a>
        <a className="button quiet" href="#contact">Contact me</a>
      </div>
    </header>
  );
}
