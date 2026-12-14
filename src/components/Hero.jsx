// The first screen. The 3D gold particles arrive in Stage 5.
export default function Hero({ profile }) {
  return (
    <header>
      <p>{profile.location}</p>
      <h1>{profile.name}</h1>
      <p>{profile.headline}</p>
    </header>
  );
}
