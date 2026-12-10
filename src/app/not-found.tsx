import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center">
      <div className="font-display text-8xl font-bold text-red-wac">404</div>
      <h1 className="mt-4 font-display text-3xl font-semibold uppercase">Offside</h1>
      <p className="mt-2 text-soft">That page isn’t in the archive. Try the search, or head back to the home page.</p>
      <div className="mt-8 flex gap-3">
        <button data-open-search className="rounded-xl bg-red-wac px-5 py-3 font-semibold hover:bg-red-glow">Search</button>
        <Link href="/" className="rounded-xl border border-line px-5 py-3 font-semibold hover:border-white/25">Home</Link>
      </div>
    </div>
  );
}
