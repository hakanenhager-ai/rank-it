import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Support — Rank-it!',
  description: 'Help, rules, and support for Rank-it! party card game.',
};

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Rank-it! (com.rankit.party)
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white">
              Support &amp; FAQ
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              <a href="#sv" className="underline hover:text-white">
                Svensk hjälp nedan
              </a>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/privacy"
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              Terms
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              Back to Rank-it!
            </Link>
          </div>
        </div>

        <section className="space-y-5 text-sm leading-relaxed text-slate-300">
          <div>
            <h2 className="text-base font-extrabold text-white">How to Play</h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              <li>One player creates a game and shares the 4-character room code or QR code.</li>
              <li>Friends join on their own phones (or play in teams!).</li>
              <li>
                Each round, one player is the Protagonist: they confirm 5 cards (up to 2 swaps) and
                secretly rank them from #1 (best/favorite) to #5 (worst/least favorite).
              </li>
              <li>All other players guess the Protagonist&rsquo;s exact order.</li>
              <li>
                Reveal the cards one by one! Guessers earn 1 point per exact position match (plus a
                bonus if all 5 match).
              </li>
            </ol>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">Troubleshooting</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Can&rsquo;t find a room?</strong> Room codes are 4 alphanumeric characters
                and expire after 48 hours of inactivity.
              </li>
              <li>
                <strong>Disconnected mid-game?</strong> Re-open the app or enter the same room code
                and display name to rejoin your active session.
              </li>
              <li>
                <strong>Need help?</strong> Contact us using the developer support email listed on
                our Google Play / App Store page.
              </li>
            </ul>
          </div>
        </section>

        <section id="sv" className="space-y-4 border-t border-slate-800 pt-8 text-sm leading-relaxed text-slate-300">
          <h2 className="text-2xl font-black text-white">Hjälp &amp; Vanliga frågor (Svenska)</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Hur spelar man?</strong> En person skapar ett spel och delar den 4-teckens
              rumskoden eller QR-koden. Övriga ansluter på sina mobiler. Huvudpersonen rankar 5 kort
              i hemlighet från #1 till #5, och de andra försöker gissa rätt ordning.
            </li>
            <li>
              <strong>Hittar inte rummet?</strong> Rum sparas i 48 timmar vid inaktivitet. Kontrollera
              att du skrivit in rätt 4-teckens kod.
            </li>
            <li>
              <strong>Tappade uppkopplingen?</strong> Öppna spelet igen eller gå med i samma rum
              med exakt samma spelarnamn för att komma tillbaka till din plats.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
