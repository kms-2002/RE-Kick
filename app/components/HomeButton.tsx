export default function HomeButton({ onHome }: { onHome: () => void }) {
  return (
    <button className="home-btn" onClick={onHome} aria-label="처음으로" title="처음으로">
      <span aria-hidden="true">↻</span>
    </button>
  );
}
