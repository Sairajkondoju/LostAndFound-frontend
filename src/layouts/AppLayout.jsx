import Navbar from "../components/Navbar";

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,113,91,0.15),_transparent_35%),linear-gradient(180deg,_#fffaf3_0%,_#ffffff_100%)]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
    </div>
  );
}
