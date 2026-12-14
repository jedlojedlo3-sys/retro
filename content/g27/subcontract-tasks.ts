import { tasks, type Task } from "./tasks.ts";
import { drainageReserve, trafficQuotes } from "./subcontracts.ts";

const specialTasks: Record<string, Partial<Task>> = {
  "G27-1-1": {
    brief: "Dobrodošel na G-27. Vodiš gradbišče v imenu glavnega izvajalca. Na 3,2 kilometra dodajamo po en pas v vsako smer. Tvoje ekipe in podizvajalci potrebujejo skupen načrt. Kje začneš?",
  },
  "G27-5-1": {
    title: "Pogajanje o zapori",
    kind: "offer",
    brief: "Za prvo preusmeritev potrebujemo dobavo, montažo in en poznejši premik zaščitnih elementov. Če naročimo samo dobavo, moramo manjkajoči del naročiti posebej.",
    evidence: "Obe poti sta izvedljivi v istem terminu, če je celoten obseg naročen pisno. Lastna montažna ekipa je že razporejena drugje.",
    offers: [
      { title: "Celoten paket", description: "Dobava, montaža in prvi dogovorjeni premik. Nadaljnji premiki se naročajo posebej.", amount: trafficQuotes.package },
      { title: "Razdeljeno naročilo", description: "Dobava in ločeno naročena montaža s prvim premikom. Sam uskladiš predajo med ekipama.", amount: trafficQuotes.supply + trafficQuotes.crewAndMove },
      { title: "Samo dobava", description: "Ponudba brez montaže ali premika. Dodatna ekipa še ni dogovorjena.", amount: trafficQuotes.supply },
    ],
    options: [
      "Potrdim celoten paket in zabeležim, kateri premik je vključen.",
      "Naročim ločeno dobavo in montažo ter pisno določim predajo med ekipama.",
      "Potrdim samo dobavo in po prihodu elementov poiščem prosto ekipo.",
    ],
    feedback: [
      "Dogovor pokriva potrebni obseg po nižji primerljivi ceni. V naročilu ohrani termin, pogoje prevzema in mejo dodatnih premikov.",
      "Pripravil si popoln obseg in določil predajo. Razdeljena možnost stane 1.100 € več in osrednjo koordinacijo prevzameš sam.",
      "Cenejša ponudba vsebuje samo material. Brez ekipe in dogovorjenega premika prehod ni pripravljen. Evidentiraj manjkajoče storitve in pravočasno rezerviraj montažo.",
    ],
    accepted: [0, 1],
    costByChoice: { 1: trafficQuotes.supply + trafficQuotes.crewAndMove - trafficQuotes.package },
    flag: "narociloZapore",
  },
  "G27-5-2": {
    kind: "offer",
    title: "Gregor nima potrjene izmene",
    brief: "Na drugem gradbišču moramo končati še sredino izmeno. Za tvoj odsek lahko do 11.00 potrdim štiri ljudi in mini bager. Če želiš gotovo rezervo že danes, jo lahko rezerviram pri partnerju.",
    evidence: "Zahodno odvodnjavanje blokira pregled in zasip. Rok za odločitev o rezervi je še danes ob 11.00. Rezerva stane 1.200 € in pride en delovni dan pozneje.",
    offers: [
      { title: "Pogojna rezervacija", description: "Štirje delavci in mini bager. Pisna potrditev do 11.00, nato aktiviraš rezervo." },
      { title: "Potrjena rezerva", description: "Ekipa in bager sta rezervirana. Začetek je dan pozneje.", amount: drainageReserve },
      { title: "Ustni dogovor", description: "Nima popisa virov ali roka, do katerega bi naročil rezervo." },
    ],
    options: [
      "Dogovorim pisno potrditev virov in rok za aktivacijo rezerve.",
      "Naročim potrjeno rezervo in preuredim delo za en dan zamika.",
      "Ohranim termin po telefonu in brez rezervnega načrta.",
    ],
    feedback: [
      "Zavaroval si prvotni termin s preverljivim seznamom virov in točko odločitve. Če Gregor do roka ne potrdi, ukrepaj po dogovorjenem načrtu.",
      "Rezervna ekipa zmanjša negotovost, vendar 1.200 € dodatka in dan zamika vnesi v napoved. Loči tehnične predpogoje od mobilizacije ekipe.",
      "Ustni termin še ne zagotavlja ekipe in stroja. Zahodna fronta ostaja izpostavljena. Pri predaji preveri dejanske vire in pripravi nadomestno delo.",
    ],
    accepted: [0, 1],
    costByChoice: { 1: drainageReserve },
    delayByChoice: { 1: 1 },
    document: "G27-SUB01",
  },
  "G27-5-10": {
    title: "Predaja fronte podizvajalcu",
    brief: "Gregorjeva ekipa ponuja prihod na zahod. Dostavo ločilnih elementov še čakamo. Na vzhodu je ločena pripravljalna fronta.",
    options: ["Zahod zadržim, uskladim potrjen alternativni razpored in proste vire preusmerim na vzhodno pripravo.", "Gregorja obdržim na zahodu in potrditev delovišča uredim med izmeno."],
    feedback: [
      "Podizvajalec potrebuje predano lokacijo, potrjene pogoje in svoje vire. V zapisnik vnesi del delovišča, kjer sme delati, ter naslednji pregled za zahod.",
      "Prihod ekipe še ne pomeni predaje fronte. Zahod ostaja zaprt. Zabeleži čakanje ter odgovornosti in pogoje ponovne predaje.",
    ],
    document: "G27-SUB01",
  },
  "G27-11-2": { person: "Lea" },
  "G27-13-2": {
    person: "Lea",
    title: "Asfalterska ekipa zahteva čakanje",
    brief: "Finišer je pripravljen, ritem dobav pa je padel. Vozniki so prve dobave že zabeležili. Moja ekipa želi obračunati vse čakanje, če vgradnjo ustavimo.",
    evidence: "Na voljo so ure dobav, zapisi stroja in neprekinjeno izvedeni metri. Dve uri je ekipa delala drugje. Izvajalčev in podizvajalčev obračun sta ločena.",
    options: ["Najprej uskladim varen zaključek vgradnje. Z Leo pregledam čakanje, izvedene ure in pogodbeni obseg ter dokumentiram sporni del.", "Potrdim vse ure, da ekipa nadaljuje, in kasneje poskusim isti strošek dobiti pri naročniku."],
    feedback: [
      "Ločil si kakovost izvedbe od komercialnega spora. V evidenci poveži čas, dejanski zastoj, preusmerjeno delo in podlago. O upravičenosti odloča podizvajalski dogovor.",
      "Podpis brez evidence lahko potrdi tudi čas, ko je ekipa izvajala drugo delo. Priznanje naročnika se presoja ločeno, zato stanje najprej razmeji z Leo in evidentiraj sporni del.",
    ],
    document: "G27-SUB01",
  },
};

export const subcontractTasks = tasks.map(task => specialTasks[task.id] ? {...task, ...specialTasks[task.id]} : task);
