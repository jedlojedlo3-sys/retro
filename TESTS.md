# Preverjanje kandidata G-27

- Preverjanje TypeScript in produkcijska gradnja Next.js.
- Enotsko preverjanje avtorske vsebine (16 poglavij, 160 nalog, ID-ji, dokazila, tudi slaba pot), finančnih izračunov, terminskega modela, hranjenja osnutka, ponovljenega zaključka in vzročne povezave voda.
- Playwright z namiznim Chromiumom ter Chromiumom s profilom iPhone 13: prvi igralni dan, odpiranje dokazila, izbira, osvežitev, podvojeni zaključek, izolacija dveh sej, izvoz in odstranitev demonstracijskih podatkov.
- PostgreSQL 17: test migracije, zastarelega zapisa, ločenosti dveh projektov istega računa, politik branja po lastniku, skrbniškega zapisa in brisanja ob izbrisu uporabnika. Ponovi z `psql -f tests/postgres.sql` v ločeni testni bazi PostgreSQL brez Supabase shem. Test zažene transakcijo in jo povrne.

## Odprto ob predaji

- Gostovani Supabase Auth, potrjevanje e-pošte in sinhronizacija med napravami potrebujejo povezano instanco in preverjanje.
- WebKit ni bil nameščen, ker je Cloud zavrnil dostop do strežnikov za prenos. Mobilni preizkus je bil izveden v profilu iPhone 13 na Chromiumu.
- Pravne in standardizacijske trditve čakajo na strokovni pregled uradnih dokumentov. Cloud je blokiral zahtevane domene, predlog za spremembo dostopa pa ni bil odobren. Viri in statusi so v `SOURCES.md`.
- Simulacija prikaže vplive odločitev in delni račun OD-04. Pokritost poslovanja z viri je na ravni učnih razporeditev, čakanja in fazne omejitve. Za celovit, vzporeden obračun vseh postavk in administrativni urejevalnik vsebin bo potrebna nadaljnja razširitev.

## Različica 2

Dodatna enotska preizkusa preverita enakovredne dogovore z različnimi stroški ter ohranitev odprte pogodbene točke po uspešnem prometnem pregledu. Playwright preveri pot od vloge glavnega izvajalca in prikaza ekip do izbire dveh ponudb ter prikaza stroškov po zaključenem dnevu.
