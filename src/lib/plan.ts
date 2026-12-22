import type { Block, Day, DayId, Exercise, Lift, Step } from '../types.ts';

export const BAR = 20;

export const EX: Record<string, Exercise> = {
  // siła
  squat: { name: 'Przysiad ze sztangą', cue: 'Stopy na szerokość barków, brzuch napięty, kolana w linii palców. Schodź powoli i tylko tak głęboko, jak kolana pozwalają bez bólu. Belki asekuracyjne ustaw tuż poniżej dolnej pozycji.', scale: 'Za lekko: 3 sekundy w dół i 1 sekunda pauzy na dole. Kolana dokuczają: przysiad do ławki.' },
  bench: { name: 'Wyciskanie na ławce płaskiej', cue: 'Łopatki ściągnięte, stopy wbite w podłogę, łokcie ok. 45° od tułowia. Sztanga do dolnej części klatki. Ćwicz na belkach asekuracyjnych i kończ serię z 1–2 powtórzeniami zapasu.', scale: 'Za lekko: 3 sekundy w dół i pauza na klatce albo guma na sztandze.' },
  deadlift: { name: 'Martwy ciąg', cue: 'Sztanga nad środkiem stopy, plecy proste, najpierw napnij brzuch, potem odepchnij podłogę. Opuszczaj 3 sekundy, bo ciężaru masz mniej, niż dźwigasz.', scale: 'Za lekko: guma pod stopami i na sztandze, pauza tuż nad podłogą albo martwy ciąg na jednej nodze.' },
  pullup: { name: 'Podciąganie na drążku', cue: 'Zacznij od ściągnięcia łopatek, broda nad drążek, opuszczaj 2–3 sekundy.', scale: 'Za ciężko: długa guma pod kolano lub stopę. Za lekko: pauza na górze albo plecak z obciążeniem.' },
  frontsquat: { name: 'Przysiad przedni', cue: 'Sztanga na barkach, łokcie wysoko, tułów pionowo. Schodź 3 sekundy, tylko w zakresie bez bólu. Belki asekuracyjne ustawione.', scale: 'Nadgarstki nie pozwalają: chwyt krzyżowy. Kolana dokuczają: przysiad do ławki albo martwy ciąg rumuński.' },
  incline: { name: 'Wyciskanie na ławce skośnej', cue: 'Ławka 30°, łopatki ściągnięte, sztanga do górnej części klatki. Ćwicz na belkach asekuracyjnych.', scale: 'Za lekko: 3 sekundy w dół.' },
  row: { name: 'Wiosłowanie sztangą', cue: 'Tułów pochylony ok. 45°, plecy proste, ciągnij do pępka, bez bujania.', scale: 'Dolny odcinek pleców zmęczony: wiosłowanie na TRX.' },
  // rozgrzewka
  easyrope: { name: 'Skakanka spokojnie', cue: 'Niskie podskoki, luźne ramiona, oddech nosem.', scale: 'Zamiennik: trucht w miejscu.' },
  catcow: { name: 'Koci grzbiet', cue: 'Na czworakach, powoli zaokrąglaj i wyginaj plecy.' },
  worldstretch: { name: 'Wykrok z rotacją', cue: 'Długi wykrok, łokieć do podłogi, potem ręka do sufitu. Na zmianę.' },
  airsquat: { name: 'Przysiad bez ciężaru', cue: 'Powoli, do wygodnej głębokości, rozpychaj kolana.' },
  bandwalk: { name: 'Marsz bokiem z krótką gumą', cue: 'Guma nad kolanami, niska pozycja, 10 kroków w każdą stronę.' },
  pullapart: { name: 'Rozciąganie gumy przed klatką', cue: 'Proste ręce, ściągaj łopatki.' },
  scappush: { name: 'Pompki łopatkowe', cue: 'W podporze, łokcie proste, ruszają się tylko łopatki.' },
  inchworm: { name: 'Gąsienica', cue: 'Skłon, przejdź rękami do podporu, wróć.' },
  scappull: { name: 'Zwis i ściąganie łopatek', cue: 'Zwis na drążku, łokcie proste, opuszczaj i ściągaj barki.' },
  goodmorning: { name: 'Skłon „dzień dobry” z gumą', cue: 'Guma pod stopami i na karku, biodra w tył, plecy proste.' },
  glute: { name: 'Mostek biodrowy z gumą', cue: 'Guma nad kolanami, 1 sekunda napięcia pośladków na górze.' },
  // kondycja
  rope: { name: 'Skakanka', cue: 'Równe tempo, podskoki jak najniższe, miękkie kolana.', scale: 'Kolana dokuczają: szybki marsz w miejscu albo boks z cieniem przez ten sam czas.' },
  burpee: { name: 'Burpees bez skoku', cue: 'Nogi w tył krokiem, klatka do podłogi, nogi w przód krokiem, wstań. Bez podskoku, żeby odciążyć kolana.', scale: 'Łatwiej: dłonie na ławce.' },
  lunge: { name: 'Zakroki naprzemienne', cue: 'Krok w tył, nie w przód: to łagodniejsze dla kolan. Przednia goleń pionowo, płytko, jeśli trzeba.', scale: 'Kolana dokuczają: mostek biodrowy z gumą. Trudniej: talerz przy klatce.' },
  barlunge: { name: 'Zakroki z pustą sztangą', cue: 'Sztanga 20 kg na plecach, krok w tył. Zamiast wykroków z workiem z Hyroxa.', scale: 'Kolana dokuczają: bez sztangi, płycej albo skłon „dzień dobry” z gumą.' },
  pushup: { name: 'Pompki', cue: 'Ciało w jednej linii, klatka nisko.', scale: 'Łatwiej: dłonie na ławce.' },
  bandthruster: { name: 'Thruster z gumą', cue: 'Guma pod stopami, dłonie przy barkach. Przysiad i wyciśnięcie nad głowę jednym ruchem. Zamiast wall balls. Przysiad płytszy, jeśli kolana tego chcą.' },
  thruster: { name: 'Thruster z pustą sztangą', cue: 'Przysiad przedni i wyciśnięcie nad głowę jednym ruchem, 20 kg. Głębokość tylko bez bólu.', scale: 'Łatwiej: thruster z gumą.' },
  trxrow: { name: 'Wiosłowanie na TRX', cue: 'Ciało sztywne jak deska, ciągnij łokcie do żeber. Im bardziej poziomo, tym trudniej.' },
  ski: { name: 'Ściąganie gumy jak na SkiErgu', cue: 'Guma na górze bramy, ściągaj obiema rękami do bioder z lekkim skłonem.' },
  bear: { name: 'Chód niedźwiedzia', cue: 'Kolana tuż nad podłogą, przeciwna ręka i noga, przód i tył.' },
  carry: { name: 'Spacer z talerzami', cue: 'Po talerzu w każdej ręce, barki nisko, krótkie, szybkie kroki. Jak spacer farmera.' },
  // core
  wheel: { name: 'Kółko na brzuch', cue: 'Na kolanach, pod nie mata lub ręcznik, miednica podwinięta. Jedź tylko tak daleko, żeby lędźwie się nie zapadły.' },
  deadbug: { name: 'Martwy robak', cue: 'Lędźwie wciśnięte w podłogę, opuszczaj przeciwną rękę i nogę.' },
  sideplank: { name: 'Plank bokiem', cue: 'Biodra wysoko. W połowie czasu zmień stronę.' },
  hollow: { name: 'Hollow hold', cue: 'Łopatki i nogi nad podłogą, lędźwie przyklejone.', scale: 'Łatwiej: ugnij kolana.' },
  legraise: { name: 'Unoszenie nóg w zwisie', cue: 'Bez bujania, podwijaj miednicę na górze.', scale: 'Łatwiej: unoszenie kolan.' },
  pallof: { name: 'Pallof press z gumą', cue: 'Guma z boku na wysokości klatki, wypychaj ręce i nie daj się skręcić. W połowie zmień stronę.' },
  trxtuck: { name: 'Przyciąganie kolan na TRX', cue: 'Stopy w uchwytach, podpór przodem, kolana do klatki.' },
  birddog: { name: 'Ptak-pies', cue: 'Na czworakach, przeciwna ręka i noga, 2 sekundy pauzy.' },
  taps: { name: 'Plank z dotykaniem barków', cue: 'Stopy szeroko, biodra nieruchomo.' },
  woodchop: { name: 'Rotacja z gumą', cue: 'Guma z boku, skręt z bioder i tułowia. W połowie zmień stronę.' },
  // rozciąganie
  hipflexor: { name: 'Zginacze bioder', cue: 'Klęk na jednym kolanie, napnij pośladek. W połowie zmień stronę.' },
  chest: { name: 'Klatka przy bramie', cue: 'Przedramię o słupek, skręć tułów. W połowie zmień stronę.' },
  hams: { name: 'Tył uda', cue: 'Pięta na ławce, plecy proste. W połowie zmień stronę.' },
  pigeon: { name: 'Pośladki (gołąb)', cue: 'Goleń z przodu, tułów w dół. W połowie zmień stronę.' },
  hang: { name: 'Luźny zwis na drążku', cue: 'Rozluźnij barki i plecy, oddychaj. Możesz robić przerwy.' },
  child: { name: 'Pozycja dziecka', cue: 'Biodra na pięty, ręce daleko, długi wydech.' },
};

export const DAYS: Day[] = [
  { id: 'A', name: 'Nogi i pchanie', focus: 'przysiad, wyciskanie, kondycja, core' },
  { id: 'B', name: 'Plecy i tył uda', focus: 'martwy ciąg, podciąganie, kondycja, core' },
  { id: 'C', name: 'Całe ciało', focus: 'przysiad przedni, skos, wiosłowanie, mini-Hyrox' },
];

const LIFTS: Record<DayId, Lift[]> = {
  A: [
    { ex: 'squat', sets: 4, lo: 6, hi: 10, rest: 120, start: 60 },
    { ex: 'bench', sets: 4, lo: 6, hi: 10, rest: 90, start: 60 },
  ],
  B: [
    { ex: 'deadlift', sets: 4, lo: 6, hi: 10, rest: 120, start: 75 },
    { ex: 'pullup', sets: 4, lo: 5, hi: 8, rest: 90 },
  ],
  C: [
    { ex: 'frontsquat', sets: 4, lo: 6, hi: 10, rest: 105, start: 45 },
    { ex: 'incline', sets: 3, lo: 8, hi: 12, rest: 75, start: 50 },
    { ex: 'row', sets: 3, lo: 8, hi: 12, rest: 75, start: 50 },
  ],
};

const WARMUP: Record<DayId, string[]> = {
  A: ['easyrope', 'catcow', 'worldstretch', 'bandwalk', 'airsquat', 'pullapart', 'scappush', 'easyrope'],
  B: ['easyrope', 'catcow', 'inchworm', 'glute', 'goodmorning', 'pullapart', 'scappull', 'easyrope'],
  C: ['easyrope', 'inchworm', 'worldstretch', 'airsquat', 'glute', 'pullapart', 'scappush', 'easyrope'],
};

const CORE: Record<DayId, string[]> = {
  A: ['wheel', 'sideplank', 'deadbug', 'hollow'],
  B: ['legraise', 'pallof', 'trxtuck', 'birddog'],
  C: ['taps', 'woodchop', 'wheel', 'hollow'],
};

const STRETCH: Record<DayId, string[]> = {
  A: ['hipflexor', 'chest', 'pigeon', 'child'],
  B: ['hams', 'hang', 'pigeon', 'child'],
  C: ['hipflexor', 'chest', 'hams', 'child'],
};

const minutes = (ids: string[]): Step[] => ids.map((ex) => ({ ex, sec: 60 }));
const times = <T,>(n: number, list: T[]): T[] => Array.from({ length: n }, () => list).flat();
const work = (ids: string[], on: number, off: number): Step[] =>
  ids.flatMap((ex) => [{ ex, sec: on }, { ex: null, sec: off }]);

/** Po dwie wersje na dzień: tygodnie nieparzyste i parzyste. */
const COND: Record<DayId, [Block, Block]> = {
  A: [
    {
      kind: 'steps', id: 'A1', title: 'Kondycja: EMOM 15',
      info: 'Na start każdej minuty zrób podaną liczbę powtórzeń, reszta minuty to odpoczynek. 5 rund po 3 minuty.',
      steps: times(5, [
        { ex: 'lunge', sec: 60, note: '12 powtórzeń' },
        { ex: 'burpee', sec: 60, note: '8–10 powtórzeń' },
        { ex: 'rope', sec: 60, note: '50 skoków' },
      ]),
    },
    {
      kind: 'clock', id: 'A2', title: 'Kondycja: AMRAP 15', sec: 900, goal: 'rounds',
      info: 'Jak najwięcej rund w 15 minut, równym tempem.',
      items: [
        { ex: 'rope', amount: '40 skoków' },
        { ex: 'barlunge', amount: '12' },
        { ex: 'pushup', amount: '10' },
        { ex: 'burpee', amount: '6' },
      ],
    },
  ],
  B: [
    {
      kind: 'clock', id: 'B1', title: 'Kondycja: AMRAP 15', sec: 900, goal: 'rounds',
      info: 'Jak najwięcej rund w 15 minut, równym tempem.',
      items: [
        { ex: 'rope', amount: '40 skoków' },
        { ex: 'trxrow', amount: '12' },
        { ex: 'bandthruster', amount: '12' },
        { ex: 'ski', amount: '15' },
      ],
    },
    {
      kind: 'steps', id: 'B2', title: 'Kondycja: 40/20',
      info: '40 sekund pracy, 20 sekund przerwy. 5 stacji, 3 rundy.',
      steps: times(3, work(['ski', 'bandthruster', 'trxrow', 'bear', 'rope'], 40, 20)),
    },
  ],
  C: [
    {
      kind: 'clock', id: 'C1', title: 'Mini-Hyrox: 4 rundy na czas', sec: 900, goal: 'time',
      info: 'Zrób 4 rundy jak najszybciej, limit 15 minut. Skakanka zastępuje bieg.',
      items: [
        { ex: 'rope', amount: '60 skoków' },
        { ex: 'burpee', amount: '6' },
        { ex: 'barlunge', amount: '12' },
        { ex: 'thruster', amount: '10' },
        { ex: 'ski', amount: '15' },
      ],
    },
    {
      kind: 'clock', id: 'C2', title: 'Mini-Hyrox: stacje na czas', sec: 900, goal: 'time',
      info: 'Jedno przejście od góry do dołu, limit 15 minut. Duże serie dziel na mniejsze.',
      items: [
        { ex: 'rope', amount: '150 skoków' },
        { ex: 'ski', amount: '40' },
        { ex: 'burpee', amount: '15' },
        { ex: 'trxrow', amount: '30' },
        { ex: 'carry', amount: '100 kroków' },
        { ex: 'barlunge', amount: '24' },
        { ex: 'thruster', amount: '20' },
        { ex: 'rope', amount: '150 skoków' },
      ],
    },
  ],
};

export const isDeload = (week: number) => week === 4;

export function blocksFor(day: DayId, week: number): Block[] {
  const deload = isDeload(week);
  return [
    { kind: 'steps', id: 'warmup', title: 'Rozgrzewka', info: '8 ćwiczeń po minucie.', steps: minutes(WARMUP[day]) },
    {
      kind: 'strength', id: 'strength', title: 'Siła', sec: 25 * 60,
      info: deload
        ? 'Lżejszy tydzień: mniej serii i ok. 80% ciężaru.'
        : 'Przed ćwiczeniem ze sztangą zrób 1–2 lekkie serie. Kończ serie z 1–2 powtórzeniami zapasu.',
      lifts: LIFTS[day].map((l) => (deload ? { ...l, sets: 2 } : l)),
    },
    COND[day][week % 2 === 1 ? 0 : 1],
    { kind: 'steps', id: 'core', title: 'Core', info: '40 sekund pracy, 20 sekund przerwy. 4 ćwiczenia, 2 rundy.', steps: times(2, work(CORE[day], 40, 20)) },
    { kind: 'steps', id: 'stretch', title: 'Rozciąganie', info: '4 pozycje po minucie, spokojny oddech.', steps: minutes(STRETCH[day]) },
  ];
}

export const blockSec = (b: Block) =>
  b.kind === 'steps' ? b.steps.reduce((s, x) => s + x.sec, 0) : b.sec;
