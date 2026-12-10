import Link from "next/link";
import { Wordmark } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="stripes h-1.5 opacity-80" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1fr_auto] sm:px-6">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-md text-sm text-muted">
            An unofficial, fan-made knowledge base about Wydad Athletic Club. Not affiliated with the club. Data comes from public
            sources, each one credited on the <Link href="/about" className="underline decoration-line underline-offset-4 hover:text-soft">about page</Link>.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-soft" aria-label="Footer">
          <Link href="/trophies" className="hover:text-white">Trophies</Link>
          <Link href="/players" className="hover:text-white">Squad</Link>
          <Link href="/seasons" className="hover:text-white">Seasons</Link>
          <Link href="/coaches" className="hover:text-white">Coaches</Link>
          <Link href="/records" className="hover:text-white">Records</Link>
          <Link href="/facts" className="hover:text-white">Did you know?</Link>
          <a href="https://github.com/ismailsardi/WydadHub" className="hover:text-white">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
