export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="canvas">
      <div className="app-col">{children}</div>
    </div>
  );
}
