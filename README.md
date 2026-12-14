# VODJA GRADBIŠČA

Mobilna slovenska simulacija širitve avtoceste s profila 2 × 2 na 2 × 3. Projekt G‑27 je izmišljen: 3,2 km, 8.450.000 € brez DDV in 14 mesecev ob delujočem prometu. Igra vključuje 16 poglavij in 160 avtorskih scenarijev. Rezultati predstavljajo povratno informacijo za učenje.

Vodiš gradbišče v vlogi glavnega izvajalca. Na plošči Podizvajalci spremljaš prometne zapore, odvodnjavanje in asfaltiranje. Nove kampanje vključujejo primerjavo ponudb in odločitve o rezervni ekipi. Izbira vpliva na stroške, zamik in odprte točke. Stare kampanje ohranijo različico svojih nalog. Interaktivna shema na zaslonu Gradbišče prikaže faze razširitve.

## Zagon

Iz korena repozitorija Retro odpri mapo `vodja-gradbisca`. Uporabi Node.js 24 ali novejši.

```sh
npm ci
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Brez poverilnic aplikacija uporabi lokalno SQLite v mapi `data/`. Vsak brskalnik dobi zasebno identiteto demonstracijske kampanje. Osnutki in potrjeni ukrepi se shranjujejo na strežniku. Za prijavo z druge naprave uporabi gostovani način.

## Računi in gostovanje

1. V uporabnikovi instanci Supabase uporabi migracijo iz `supabase/migrations/`.
2. V Auth nastavi URL aplikacije in dovoli poti `/auth/callback` ter `/auth/callback?recover=1`. Nastavi potrjevanje e-pošte in preveri dobavo pošte.
3. Kopiraj `.env.example` v `.env.local` in nastavi vse štiri vrednosti. Skrbniški ključ hrani izključno na strežniku. `APP_URL` naj kaže na dejanski naslov aplikacije.
4. Izvedi `npm run build` in `npm run start`. V gostovanju uporabi izvajalno okolje Node 24, HTTPS in strežniško hrambo skrivnosti. Ko nastavljaš uporabnike v skrbniškem vmesniku, uporabljaj ločene račune. Registracija je na prijavnem zaslonu. Potrebne so uporabnikova instanca, nastavitve in preizkus dostave potrditvenih sporočil.
5. Preveri registracijo, prijavo v drugem brskalniku, izvoz in odstranitev testnega računa. Izbris v Auth kaskadno odstrani vse njegove projektne kampanje. Supabaseove skrbniške funkcije niso dostopne neposredno iz brskalnika.

SQLite je namenjena zagonu na eni instanci s trajnim diskom. Na gostovanju z začasnim datotečnim sistemom uporabi Supabase.

## Dodajanje projektov in uporabnikov

Projekt vsebuje metapodatke, poglavja, like, dokumente, interakcije in povezave. G‑27 je v `content/g27/`; v `content/catalog.ts` registriraj podatke novega projekta. Odpri ga z `/?projekt=IDENTIFIKATOR`. Zaključki, osnutki in rezultati se po projektih hranijo ločeno. Pri večji spremembi že objavljenega projekta v katalogu zadrži staro različico, registriraj novo številko in ne recikliraj ID-jev nalog. Nove kampanje uporabijo najnovejšo različico, obstoječe pa hranijo uporabljeno številko. Katalog trenutno vsebuje G‑27.

Pri pripravi novih primerov najprej zapiši osrednje projektne podatke, tehnične predpogoje, pričakovane dokaze in vzročne povezave. Uporabi preverljive računske primere in primerno razmeji zakonske, pogodbene, tehnične in organizacijske podlage. Register virov je v `SOURCES.md`.

## Preverjanje

```sh
npm run check
npm test
npm run build
npm run test:e2e
```

Privzeto Playwright uporabi sistemski Chromium. Za drugo namestitev nastavi `PLAYWRIGHT_CHROMIUM`. Po namestitvi Playwright WebKita lahko dodaš `PLAYWRIGHT_WEBKIT=1`. Testni predogled in strokovne omejitve so v `TESTS.md`.

## Zasebni predogled na Vercelu

Veja `g27-preview` predstavlja igro kot samostojen korenski projekt za obstoječo povezavo GitHub–Vercel. Produkcijska trgovina se razvija v svoji veji. Testni predogled brez Supabase uporablja IndexedDB. Igro lahko nadaljuješ v istem brskalniku in izvoziš napredek iz profila.

Za račune na Vercelu nastavi `G27_SUPABASE_URL`, `G27_SUPABASE_ANON_KEY`, `G27_SUPABASE_SERVICE_ROLE_KEY` in `G27_APP_URL`. Ti ključi so ločeni od nastavitev trgovine. Predhodno uporabi migracije igre na ustrezni bazi. Predstavitveni način lokalno preveri z `npm run build` in `npx playwright test -c playwright.vercel.config.ts`.
