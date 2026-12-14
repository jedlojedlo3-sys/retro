# Projekt G-27

Razširitev iz dveh na tri vozne pasove v vsako smer na izmišljenem 3,2 km avtocestnem odseku od km 42+400 do km 45+600. Osnovna pogodbena vrednost 8.450.000 € brez DDV, rok 14 mesecev. Obe smeri ostaneta prevozni skozi odobrene faze. Izmišljeni prerez izkorišča predhodno rezerviran koridor. Vrednost je parameter igre. Naročnik zagotovi projekt, igralčev izvajalec ga prevzame in izvede. Boštjan je mentor, Maja nadzor, Peter pogodbeni inženir in Robert koordinator VZD. Igralec koordinira in pripravlja predloge. Pristojni udeleženci potrjujejo tam, kjer to zahteva primer.

Projektna predpostavka je rekonstrukcija, ki spreminja prečni profil in zmogljivost odseka. Uvedba v delo zahteva vpogled v simulirano dovoljenje, pravico do dostopa in pogoje upravljavcev. Postopek dovoljevanja, klasifikacija povezanih objektov in morebitne okoljske odločbe čakajo na preverjanje uradnih podlag. Simulirana pogodba je literarna priredba okoliščin modela FIDIC Red Book 2017, reprint 2022.

## Časovnica in matrika

| Poglavje | Dogodek | Kompetence |
| --- | --- | --- |
| 1 Prevzem pogodbe | Prvi sestanek, ciljni rok in pregled dokumentov | FIDIC, vodenje, finance |
| 2 Pregled projekta | Neskladje prečnega profila in popisa pri km 43+100 | tehnologija, kakovost, zakonodaja |
| 3 Uvedba v delo | Zapisnik, zakoličba in meja gradbišča | organizacija, zakonodaja, varnost |
| 4 Planiranje | Začasna preusmeritev in kritična pot | planiranje, finance |
| 5 Nabava | Termin dobave ločilnih elementov, Gregorjeva ekipa | komunikacija, finance |
| 6 Prometna ureditev | Kontrola pred odprtjem začasne faze | varnost, organizacija |
| 7 Zemeljska dela | Neznani vod se znajde pod bodočim tretjim pasom | tehnologija, varnost |
| 8 Komunalni vodi | Uskladitev upravljavca, preizkus in zasip | kakovost, komunikacija |
| 9 Konstrukcije | Opornik, armatura in sledljivost betona | kakovost, tehnologija |
| 10 Spremembe | Obvestilo, dokazovanje časa in stroškov | FIDIC, finance |
| 11 Kriza | Dež, okvara in zapadli roki | vodenje, planiranje |
| 12 Obračun | Izmere in potrjevanje po fazah | finance, kakovost |
| 13 Zaključna dela | Asfalt in priprava končne prometne ureditve | tehnologija, varnost |
| 14 Pregled | Podatki o odvodnjavanju, PID, DZO | zakonodaja, kakovost |
| 15 Prevzem | Odpiranje obeh razširjenih smeri in končni obračun | FIDIC, finance |
| 16 Po prevzemu | Reklamacija pri prehodu faz in zaključna ocena | vodenje, kakovost |

## Zanka in arhitektura

Zaslon Dan je izhodišče. Najprej igralec prebere okoliščine, nato v dnevni načrt vključi ukrepe. Dokumenti se odprejo ob nalogi. Ko potrdi zaključek dneva, strežniški mehanizem izvede učinke, pripravi razlago, ohrani zgodovino in odpre naslednje delo. Odnosi in ključno dokazno gradivo prehajajo v poznejša poglavja. Nevarno delo se ob neustreznem ukrepu v simulaciji ustavi. Nadaljevanje zahteva sanacijo in se časovno ali finančno pozna. Ponavljanje učne vsebine je ločeno od vodenja projekta.

Next.js in TypeScript. Avtorska vsebina je ločena od simulacijskega jedra. Lokalna SQLite hrani osnutek, zaključene dneve in profil. Po zaključku dneva se stanje spremeni samo enkrat za dano različico kampanje. Gostovani način uporablja Supabase Auth, PostgreSQL in lastništvo vrstic.

## Razvoj projektov

Projektni katalog registrira identifikator in različico. Strežnik poišče ustrezni komplet vsebine za trenutno kampanjo. Račun lahko hrani neodvisne kampanje po identifikatorju projekta. Podatki o G-27, poglavjih, kontrolnih dokazilih in udeležencih so ločeni od shranjevanja. Različica dokumentov in nalog ostane vezana na potek kampanje.

## Različica 2 in podizvajalci

Igralec vodi gradbišče v imenu glavnega izvajalca. Tri specialistične ekipe imajo ločen obseg, predpogoje, dogovore in predajo. Pri ponudbi za zaporo sta izvedljiva celotni paket in dražje razdeljeno naročilo. Pri Gregorjevi mobilizaciji sta izvedljivi pogojna rezervacija in plačljiva rezervna ekipa z zamikom. Odločitev prikaže časovni in finančni učinek. Izvajalčev plačilni odnos z naročnikom se vodi ločeno od dokazovanja opravljenega dela podizvajalca. Stanje ekip se nariše iz potrjenih odločitev. Posamezne odprte točke ostanejo vidne do odločitve o istem vprašanju. Obstoječe kampanje ohranijo naloge svoje različice.
