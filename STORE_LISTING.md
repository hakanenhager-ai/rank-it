# Store Listing & Review Guide — Rank-it!

Use the texts and URLs below when filling out **Google Play Console** and **Apple App Store Connect**.

---

## 1. Required URLs (live on Vercel after deploy)
- **Privacy Policy URL:** `https://rank-it-mu.vercel.app/privacy`
- **Support URL:** `https://rank-it-mu.vercel.app/support`
- **Terms of Use (EULA) URL:** `https://rank-it-mu.vercel.app/terms`
- **Package ID / Bundle ID:** `com.rankit.party`

---

## 2. Store Texts — English (Primary / Default)

### App Name (max 30 chars)
`Rank-it!`

### Short Description (Google Play, max 80 chars)
`The party card game where friends guess your secret #1 to #5 ranking!`

### Subtitle (Apple App Store, max 30 chars)
`Guess your friends' #1 to #5`

### Full Description (max 4,000 chars)
```text
How well do your friends actually know you?

Rank-it! is the fast, hilarious social party game where everyone plays on their own phone. Create a game in seconds, share the QR code or 4-character room code, and find out who really knows your taste!

HOW TO PLAY
1. Host a game & pick categories (Food & Drink, Entertainment, Travel, Office Life, Romance & Dating, Provocative, and more).
2. Friends join instantly via QR code or room code — no sign-up required.
3. One player is the Protagonist and receives 5 random cards (with up to 2 swaps).
4. The Protagonist secretly ranks the 5 cards from #1 (Best) to #5 (Worst).
5. Everyone else discusses and locks in their guess of the Protagonist's order.
6. Flip the cards one by one to reveal the truth and score points for every exact match!

FEATURES
• Play solo or in teams ("Team Smart" vs "Team Strong" — the debate is half the fun!)
• Multiple visual themes to match the vibe of your night
• Supports 5 languages: English, Swedish, French, German, and Spanish
• Instant multiplayer sync — no accounts or passwords needed
• Optional Party Mode & extra categories for even wilder rounds
```

### App Store Keywords (max 100 chars, comma-separated)
`party game,card game,ranking,friends,trivia,icebreaker,drinking game,multiplayer,guess,social`

---

## 3. Store Texts — Svenska

### Appnamn (max 30 tecken)
`Rank-it!`

### Kort beskrivning (Google Play, max 80 tecken)
`Partyspelet där vännerna försöker gissa din hemliga ranking från #1 till #5!`

### Underrubrik (Apple App Store, max 30 tecken)
`Gissa vännernas #1 till #5`

### Fullständig beskrivning (max 4 000 tecken)
```text
Hur väl känner dina vänner dig egentligen?

Rank-it! är det snabba och roliga partyspelet där alla spelar på sin egen mobil. Skapa ett spel på några sekunder, dela QR-koden eller den 4-teckens rumskoden och ta reda på vem som faktiskt har koll på din smak!

SÅ SPELAR NI
1. Värden skapar ett spel och väljer kategorier (t.ex. Mat & Dryck, Underhållning, Resor, På jobbet, Romantik & Dejting, Provocerande m.fl.).
2. Vännerna ansluter direkt via QR-kod eller rumskod — inget konto krävs.
3. En spelare blir Huvudperson och får 5 slumpade kort (med upp till 2 byten).
4. Huvudpersonen rankar korten i hemlighet från #1 (Bäst) till #5 (Sämst).
5. Alla andra gissar i vilken ordning Huvudpersonen har lagt korten.
6. Vänd upp facit ett kort i taget och samla poäng för varje exakt träff!

FUNKTIONER
• Spela individuellt eller i lag — diskussionen inför gissningen är halva nöjet!
• Flera olika visuella teman
• Stöd för 5 språk: svenska, engelska, franska, tyska och spanska
• Snabb realtidssynk utan inloggning eller lösenord
```

---

## 4. Console Questionnaire Answers

### Data Safety (Google Play) / App Privacy (App Store)
- **Does your app collect or share user data?** Yes (temporary display names/game state & anonymous usage stats).
- **Is all data encrypted in transit?** Yes (HTTPS / TLS via Vercel & Supabase).
- **Data types:**
  - *Personal info → Name:* Temporarily collected as a player display name/nickname for multiplayer rooms (not linked to verified identity; expires after 48h).
  - *App activity → Other actions / App interactions:* Anonymous, aggregated gameplay statistics (room count, round count, category popularity) with no personal identifiers.
- **No accounts, no email, no location, no contacts, no ads/tracking.**

### Content / Age Rating
- Answer honestly regarding **mild/adult humor & suggestive themes** (due to the optional `Provocative` and locked `Spicy & Sex 18+` categories).
- Recommended rating target: **16+ / 18+** (or 12+/16+ if 18+ remains locked/gated, depending on Google IARC questionnaire result).

### Export Compliance (Encryption)
- **Does the app use encryption?** Yes, **only standard HTTPS/TLS** provided by the OS/platform (exempt from special export filing).

---

## 5. Reviewer Test Instructions (Paste into "App Access / Review Notes")
```text
No login or account is required to test Rank-it!.

To test a complete multiplayer round:
1. Open the app, choose a theme, and tap "Create Game" with any display name (e.g. "Host").
2. Note the 4-character Room Code shown at the top.
3. Either open https://rank-it-mu.vercel.app in a browser on a second device/tab and tap "Join Game" with that Room Code, OR tap the "Test Mode / + Sim" button at the bottom of the screen to add a simulated player.
4. Confirm the 5 cards, drag/reorder them from #1 to #5, lock the ranking, submit a guess for the other player, and flip the cards on the Reveal screen.
```
