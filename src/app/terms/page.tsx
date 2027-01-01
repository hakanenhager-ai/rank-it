import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Use — Rank-it!',
  description: 'Terms of Use for the Rank-it! party card game and mobile app.',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Rank-it! (com.rankit.party)
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white">
              Terms of Use
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Effective date: January 1, 2027 ·{' '}
              <a href="#sv" className="underline hover:text-white">
                Svensk version nedan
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
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              Back to Rank-it!
            </Link>
          </div>
        </div>

        {/* English */}
        <section className="space-y-5 text-sm leading-relaxed text-slate-300">
          <p>
            By accessing or playing <strong>Rank-it!</strong> on the web or through the mobile
            application (<code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs">com.rankit.party</code>),
            you agree to these Terms of Use.
          </p>

          <div>
            <h2 className="text-base font-extrabold text-white">1. Entertainment Purpose</h2>
            <p className="mt-1">
              Rank-it! is a social party card game designed for entertainment with friends, family,
              and teams. You are responsible for ensuring that players in your game room are
              comfortable with the categories selected by the host.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">2. Optional 18+ Content</h2>
            <p className="mt-1">
              Certain optional categories (such as Spicy &amp; Sex 18+) contain adult themes and are
              locked by default. They may only be used by adults (18+) and with the consent of all
              participants in the room.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">3. Custom Cards &amp; Player Names</h2>
            <p className="mt-1">
              When entering player names or creating custom cards, you agree not to submit unlawful,
              harassing, or infringing content. Custom cards are stored locally on your device and
              only shared within the temporary game rooms you host.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">4. Premium Features</h2>
            <p className="mt-1">
              Rank-it! may offer optional paid upgrades (such as extra card decks, additional
              categories, Party Mode, and custom card creation). Any purchases made via Google Play
              or Apple App Store are governed by the respective store&rsquo;s billing and refund
              policies.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">5. Availability &amp; Liability</h2>
            <p className="mt-1">
              The service is provided &ldquo;as is&rdquo; without warranties of uninterrupted
              availability. Temporary game rooms expire after 48 hours of inactivity.
            </p>
          </div>
        </section>

        {/* Swedish */}
        <section id="sv" className="space-y-4 border-t border-slate-800 pt-8 text-sm leading-relaxed text-slate-300">
          <h2 className="text-2xl font-black text-white">Användarvillkor (Svenska)</h2>
          <p>
            Genom att använda <strong>Rank-it!</strong> på webben eller via mobilappen godkänner du
            följande villkor:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Underhållning:</strong> Rank-it! är ett sällskapsspel. Värden ansvarar för att
              valda kategorier passar gruppen som spelar.
            </li>
            <li>
              <strong>Valfritt 18+-innehåll:</strong> Vuxenkategorier (t.ex. Snusk &amp; Sex 18+) är
              låsta som standard och får endast användas av myndiga personer (18+) med alla
              deltagares samtycke.
            </li>
            <li>
              <strong>Egna kort &amp; spelarnamn:</strong> Du ansvarar för att egna ord och namn som
              du skriver in inte är olagliga eller kränkande. Egna kort sparas lokalt på din enhet
              och visas bara i rum som du själv skapar.
            </li>
            <li>
              <strong>Premium:</strong> Eventuella köp av premiumfunktioner via Google Play eller
              App Store följer respektive butiks köp- och återbetalningsvillkor.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
