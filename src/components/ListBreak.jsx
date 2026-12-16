// A break in the project list: a round module and a dotted link, like the line down the page,
// with a label for the group that follows.
export default function ListBreak({ label }) {
  return (
    <div className="list-break" role="separator" aria-label={label}>
      <svg className="list-break-line" aria-hidden="true">
        <circle cx="13" cy="13" r="10" />
        <line x1="34" y1="13" x2="100%" y2="13" />
      </svg>
      <p>{label}</p>
    </div>
  );
}
