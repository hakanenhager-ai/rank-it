import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Rank-it!',
  description: 'Privacy Policy for the Rank-it! party card game and mobile app.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Rank-it! (com.rankit.party)
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white">
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Effective date: January 1, 2027 ·{' '}
              <a href="#sv" className="underline hover:text-white">
                Svensk version nedan
              </a>
            </p>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            Back to Rank-it!
          </Link>
        </div>

        {/* English Privacy Policy */}
        <section className="space-y-5 text-sm leading-relaxed text-slate-300">
          <p>
            This Privacy Policy describes how <strong>Rank-it!</strong> (&ldquo;the App&rdquo;,
            package ID <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs">com.rankit.party</code>,
            hosted at <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs">https://rank-it-mu.vercel.app</code>)
            handles information when you play the game on the web or via the Android app.
          </p>

          <div>
            <h2 className="text-base font-extrabold text-white">1. Information We Collect</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Temporary Game Room Data:</strong> When you host or join a game, you enter
                a display name or team name. This name, along with the 4-character room code,
                selected categories, card rankings, guesses, and round scores, is stored temporarily
                in our database to synchronize multiplayer gameplay in real time.
              </li>
              <li>
                <strong>Local Device Storage:</strong> We store your language preference, selected
                visual theme, last used display name, unlocked categories/custom cards, and active
                room session locally on your device (<code className="rounded bg-slate-800 px-1 py-0.5 text-xs">localStorage</code>)
                so you can reconnect to a game and keep your settings.
              </li>
              <li>
                <strong>Anonymous Gameplay Statistics:</strong> We record aggregate, non-personal
                statistics such as number of rooms created, player counts, rounds played, and
                category popularity. These statistics do not contain personal profiles, emails, or
                answers linked to identified individuals.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">2. Information We Do Not Collect</h2>
            <p className="mt-1">
              Rank-it! does <strong>not</strong> require user accounts and does <strong>not</strong>{' '}
              collect email addresses, phone numbers, passwords, precise GPS location, contacts,
              camera/microphone recordings, or third-party advertising identifiers.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">3. Third-Party Services</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Supabase:</strong> Used for real-time multiplayer room synchronization and
                anonymous gameplay statistics.
              </li>
              <li>
                <strong>Vercel:</strong> Used for hosting the web application and API endpoints.
              </li>
              <li>
                <strong>Google Play:</strong> If you install the Android app via Google Play, Google
                may collect standard app distribution and crash/diagnostics data according to
                Google&rsquo;s own Privacy Policy.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">4. Data Retention &amp; Deletion</h2>
            <p className="mt-1">
              Game rooms are temporary and expire after 48 hours of inactivity. You can clear all
              locally stored preferences and custom cards at any time by clearing your browser or
              app storage.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">5. Age &amp; Optional 18+ Content</h2>
            <p className="mt-1">
              Rank-it! is a general-audience party card game. An optional adult-themed category
              (18+) is locked by default and only accessible if explicitly unlocked by the host.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">6. Contact</h2>
            <p className="mt-1">
              If you have questions about this Privacy Policy or want to request deletion of any
              game room data, please contact the developer via the support email listed on the
              Google Play store listing.
            </p>
          </div>
        </section>

        {/* Swedish Privacy Policy */}
        <section id="sv" className="space-y-4 border-t border-slate-800 pt-8 text-sm leading-relaxed text-slate-300">
          <h2 className="text-2xl font-black text-white">Integritetspolicy (Svenska)</h2>
          <p>
            Denna integritetspolicy beskriver hur <strong>Rank-it!</strong> (<code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs">com.rankit.party</code>)
            hanterar information när du spelar på webben eller via Android-appen.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Tillfällig speldata:</strong> När du skapar eller går med i ett spel anger du
              ett visnings- eller lagnamn. Namnet, rumskoden, valda kategorier, rankningar,
              gissningar och poäng lagras tillfälligt i Supabase för att spelet ska fungera i
              realtid. Inaktiva spelrum löper ut efter 48 timmar.
            </li>
            <li>
              <strong>Lokal lagring på enheten:</strong> Språkval, valt tema, senaste spelarnamn,
              upplåsta kategorier/egna kort och pågående rumssession sparas lokalt i webbläsaren/appen
              (<code className="rounded bg-slate-800 px-1 py-0.5 text-xs">localStorage</code>).
            </li>
            <li>
              <strong>Anonym spelstatistik:</strong> Vi samlar enbart in anonym statistik om antal
              rum, antal spelare, antal rundor och vilka kategorier som används — inga
              personuppgifter, e-postadresser, lösenord eller platsdata samlas in.
            </li>
            <li>
              <strong>Tredjepartstjänster:</strong> Appen använder Vercel (hosting), Supabase
              (realtidsdatabas och anonym statistik) samt Google Play för distribution av
              Android-appen.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
