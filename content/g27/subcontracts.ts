export const trafficQuotes = {
  package: 3_790_000,
  supply: 2_840_000,
  crewAndMove: 1_060_000,
};

export const drainageReserve = 120_000;

export const subcontractors = [
  {
    key: "traffic", title: "Prometne zapore", firm: "Prometna ekipa", lead: "Nina · naročanje opreme",
    scope: "Dobava, montaža in dogovorjeni premik ločilnih elementov za fazi A in B.",
    location: "Obe smeri · začasna prometna ureditev", document: "G27-N01",
    interface: "Glavni izvajalec uskladi zaporo z upravljavcem in potrdi, kdaj lahko druga ekipa vstopi.",
    taskIds: ["G27-5-1", "G27-6-1", "G27-15-8"],
  },
  {
    key: "drainage", title: "Odvodnjavanje", firm: "Gregorjeva ekipa", lead: "Gregor · vodja podizvajalca",
    scope: "Izkop, vgradnja in predaja kontrolnega zapisa na odseku odvodnjavanja.",
    location: "km 43+100 · novi vozni pas", document: "G27-SUB01",
    interface: "Gregor zagotovi dogovorjene ljudi, stroj in dokaze. Pred zasipom glavni izvajalec uskladi pregled in potrdi sprostitev.",
    taskIds: ["G27-5-2", "G27-5-10", "G27-8-10", "G27-15-7"],
  },
  {
    key: "asphalt", title: "Asfaltiranje", firm: "Asfalterska ekipa", lead: "Lea · vodja asfalterske ekipe",
    scope: "Vgradnja asfalta po smeri in stacionaži, z dogovorjenim ritmom dobav.",
    location: "Razširjeni vozni pasovi", document: "G27-K01",
    interface: "Glavni izvajalec preda sproščeno podlago. Asfalterska ekipa preda podatke o vgradnji, dobavah in odprtih napakah.",
    taskIds: ["G27-11-2", "G27-13-2", "G27-13-7", "G27-15-10"],
  },
] as const;

export const subcontractSteps = ["Priprava", "Dogovor", "Izvedba", "Predaja"] as const;
