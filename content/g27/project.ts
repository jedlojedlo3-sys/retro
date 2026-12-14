import type { Activity } from "../../lib/schedule.ts";

export type Project = { id: string; name: string; subtitle: string; range: string; length: string; budget: number; months: number; version: number; crossSection: string; sections: string[]; illustration: string; milestoneDays: number[]; starts: string };

export const project: Project = {
  id: "G-27", name: "Razširitev avtoceste", subtitle: "Iz 2 na 3 vozne pasove v vsako smer",
  range: "km 42+400–45+600", length: "3,2 km", budget: 845000000, months: 14, version: 1, crossSection: "2 × 2 → 2 × 3",
  sections: ["42+400","43+100","44+060","45+600"], illustration: "/avtocesta.webp", starts:"2027-03-01",
  milestoneDays:[0,7,18,29,43,65,90,120,164,203,235,278,318,361,410,455],
};

export const people: Record<string, { role: string; tone: string }> = {
  Boštjan: {role:"Mentor",tone:"Pred podpisom rad vpraša, kaj lahko dokažeš."},
  Franci: {role:"Delovodja",tone:"Daj mu jasno nalogo in dovolj ljudi."},
  Maja: {role:"Gradbeni nadzor",tone:"Odločitev podpri z zapisom in meritvijo."},
  Peter: {role:"Pogodbeni inženir",tone:"Zanima ga, kdo je odločil, kdaj in na kateri podlagi."},
  Tomaž: {role:"Projektant",tone:"Z dobro oblikovanim vprašanjem prideš hitreje do odgovora."},
  Nina: {role:"Komerciala",tone:"Vsaka številka potrebuje postavko in dokazilo."},
  Gregor: {role:"Podizvajalec",tone:"Poskrbi za jasno razmejitev obsega in termina."},
  Lea: {role:"Vodja asfalterske ekipe",tone:"Pred mobilizacijo zahteva pripravljeno fronto in usklajen ritem dobav."},
  Robert: {role:"Koordinator VZD",tone:"Pred začetkom preveri, kdo in kako lahko varno dostopa."},
  Matej: {role:"Predstavnik naročnika",tone:"Pritiska na datum odprtja in želi verodostojne novice."},
  Andrej: {role:"Direktor",tone:"Zahteva napoved končnega rezultata in načrt ukrepov."},
};
export const skills = ["Organizacija","Planiranje","Tehnologija","Zakonodaja","FIDIC","Finance","Kakovost","Varnost","Komunikacija","Vodenje ekipe"];

export const documents = [
  { id:"G27-P01", title:"Gradbena pogodba", kind:"Pogodba", text:"Pogodbena vrednost 8.450.000 € brez DDV. Rok za izvedbo 14 mesecev. Obseg zajema dva dodatna vozna pasova, po enega v vsako smer. Obstajata ločena registra projektnih vprašanj in pogodbenih obvestil. Vsako izmišljeno obvestilo navede dogodek, datum zaznave, prizadeto aktivnost in dokazila." },
  { id:"G27-PZI", title:"Prečni profil in popis", kind:"PZI", text:"Od km 42+400 do km 45+600 se prečni profil razširi z 2 × 2 na 2 × 3 pasove. Na reviziji PZI R1 je pri km 43+100 vrisanih 120 m kanala. Izvajalčev predračun v postavki OD-04 izkazuje 96 m po 185 €/m. Razlika obsega se preda projektantu v razjasnitev in obravnava v pogodbenem registru." },
  { id:"G27-T01", title:"Prometna faza A", kind:"Promet", text:"Med delom ostaneta odprti obe smeri. Prehod A → B zahteva potrditev zaporne ureditve, pregled fizične ločitve, potrjen dostop ekip in evidence izvedenih kontrol. Premik zapore je ločen mejnik od konca asfaltiranja." },
  { id:"G27-A01", title:"Izhodiščni terminski plan", kind:"Terminski plan", text:"Po potrditvi PZI sledi postavitev faze A, nato odvodnjavanje in spodnji ustroj. Kontrolne meritve so predpogoj za asfalt in potrditev prehoda v fazo B. Nabava ločilnih elementov poteka vzporedno s pripravo gradbišča." },
  { id:"G27-K01", title:"Kontrolni načrt", kind:"Kakovost", text:"Vzorec ali merilni zapis poveži z lokacijo, datumom, dobavo in revizijo načrta. Dela, ki bodo skrita, fotografsko evidentiraj pred prekritjem in zabeleži odločitev o sprostitvi naslednje aktivnosti." },
  { id:"G27-I01", title:"Knjiga obračunskih izmer", kind:"Finance", text:"Vsaka izmera navede stacionažo, postavko, enoto, količino in izvor meritve. Izvedeno količino loči od potrjene za plačilo ter od zneska prejetega plačila." },
  { id:"G27-PD01", title:"Zapisnik izročitve delovišča", kind:"Zapisnik", text:"Gradbišče G-27. Potrjeni obseg prve predaje: varni vzhodni plato in dostop za pripravljalna dela. Zahodni dostop do platoja za agregat: zadržan do dejanske izročitve. Odgovorni za potrditev: predstavnik naročnika in vodja koordinacije izvajalca, vsak v svoji vlogi. Naslednji korak: pisni zapis stanja in pogoja sprostitve po ogledu." },
  { id:"G27-N01", title:"Primerjava ponudb za zaporo", kind:"Ponudbe", text:"Ponudba A: dobava elementov, montaža in premiki niso vključeni. Ponudba B: dobava in montaža ter en dogovorjen premik po usklajeni fazi. Pri primerjavi dopolni trajanje najema, količino, obseg premikov, termin in evidenco dokazil. Pripomoček za pošteno primerjavo obsega." },
  { id:"G27-RFI", title:"Register tehničnih vprašanj", kind:"RFI", text:"RFI 03 · km 43+100 · OD-04 · PZI R1: 120 m, predračun: 96 m. Vprašanje: potrdi razmejitev obsega in prerez, ki ju uporabimo za izvedbo. Odgovor potrebuje navedbo veljavne podrobnosti. Odprta razlika: 24 m. Status v igri se odloča v dnevnem načrtu." },
  { id:"G27-D01", title:"Gradbeni dnevnik · neznani vod", kind:"Gradbeni dnevnik", text:"Evidenca dogodka: km 43+100, območje bodočega tretjega pasu. Vpis vključuje datum in uro odkritja, stanje delovišča, katere aktivnosti so se ustavile, odziv upravljavca, koliko ur je ekipa čakala, kam je bila preusmerjena in katera fotografija kaže prvo stanje." },
  { id:"G27-DOB", title:"Dobavnica · ločilni elementi", kind:"Dobavnica", text:"Na dokumentu je naročenih 90 kosov. Na mestu prevzema je na voljo 60 kosov. Preostalih 30 je odprtih. Podpis prevzema se naveže na potrjeno fizično količino. Pri vhodni kontroli evidentiraj tudi stanje pošiljke in postavke, ki niso pripravljene za vgradnjo." },
  { id:"G27-LAB", title:"Poročilo o preizkusu · delovni izvod", kind:"Poročilo", text:"Vzorca sta bila odvzeta na dveh segmentih v isti izmeni. Poročilo ima identifikacijo vzorca in datum, manjka pa povezava s segmentom in zapisom odvzema. Status: zadržano za dopolnitev sledljivosti. Podatek o rezultatu ne predstavlja dovoljenja za sprostitev posameznega odseka." },
  { id:"G27-NC", title:"Evidenca neskladnosti · oporni zid", kind:"Neskladnost", text:"Na površini po razopaženju je lokalno vidno odstopanje. Evidenca predvidi lokacijo, fotografijo pred sanacijo, oceno vzroka, odločitev o postopku, ponovni pregled in datum zaprtja. Status: odprta tehnična presoja." },
  { id:"G27-CL", title:"Predloga pogodbenega obvestila", kind:"Zahtevki", text:"SIMULIRANA pogodba G27-P01. Dejanski dogodek, datum zaznave, datum pošiljanja, lokacija, prizadeta aktivnost, začasni ukrepi in reference dokazil. Poznejša presoja loči tehnično rešitev, dejanski obseg, vpliv na rok in strošek. Vzorec uporablja dogovorjene podatke igre." },
  { id:"G27-S01", title:"Začasna situacija · postavka OD-04", kind:"Situacija", text:"OD-04 cena 185 €/m. Predračunska količina 96 m. V učnem primeru je prva potrjena kumulativa 74 m oziroma 13.690 €. Pri kumulativi 120 m znaša razlika do prejšnjega obdobja 46 m oziroma 8.510 €. Potrjenost in plačilo sta različna statusa." },
  { id:"G27-IND", title:"Indeks PID in dokazil", kind:"Predaja", text:"Predvideni listi: pregledni načrt po smeri, dejanski prerez, trasa in iztoki odvodnjavanja, izmere skritih del, sledljivost meritev in potrditev sprememb. Vsaka odprta rubrika ima lastnika in pogoj za zaključek. Status posameznega primera vselej preveri z dejanji kampanje." },
  { id:"G27-PR01", title:"Zapisnik prevzema", kind:"Predaja", text:"Obseg prevzema se zapiše po smeri in stacionaži. Za vsak del določi datum uporabe, datum pogodbenega prevzema, predana dokazila ter seznam pomanjkljivosti z odgovornimi in roki. Odprte terjatve in spori ostanejo v ločenem pogodbenem registru." },
];

export const phasePlan: Activity[] = [
  {id:"pzi",title:"Pregled PZI in prometne faze",days:5,after:[]},
  {id:"supply",title:"Dobava ločilnih elementov",days:7,after:[]},
  {id:"phase-a",title:"Postavitev in potrditev faze A",days:3,after:["pzi","supply"]},
  {id:"drainage",title:"Odvodnjavanje in spodnji ustroj",days:8,after:["phase-a"]},
  {id:"test",title:"Meritve in sprostitev sloja",days:2,after:["drainage"]},
  {id:"asphalt",title:"Asfalt in kontrola",days:4,after:["test"]},
  {id:"phase-b",title:"Pregled in prehod v fazo B",days:1,after:["asphalt"]},
];
