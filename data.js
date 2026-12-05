// Plan treningowy FBW – Trening A1 / B1, tygodnie 1–9.
// yt = ID filmu z YouTube, short = pionowy film (Shorts).

const EXERCISES = {
  ssb:      { name: 'Tempo SSB Squat',          yt: '9fxzE69MOAc', short: true },
  nordic:   { name: 'Negative Nordic Curl',     yt: 'xTk44rDTpAs', short: true },
  pin:      { name: 'Pin Press',                yt: 'xSbsCz8ix9I' },
  row:      { name: 'Incline DB Row',           yt: 'w1SpVoQ1o1U' },
  lat:      { name: 'DB Lateral Raise',         yt: 'UFcaodmbXd8', short: true },
  curl:     { name: 'Incline DB Curl',          yt: 'uH3eBjuvhvI', short: true },
  landmine: { name: 'Landmine Anti-Rotation',   yt: 'CDz92ezthZw' },
  bss:      { name: 'Bulgarian Split Squat',    yt: 'or1frhkjBDc', short: true },
  legcurl:  { name: 'Seated Leg Curl',          yt: 'xdbEG3xGLI8', short: true },
  press75:  { name: '75° BB Shoulder Press',    yt: 'A3d8j7NdmUw' },
  chin:     { name: 'Weighted Chin-Up',         yt: 'siImPqDRjFc', short: true },
  floor:    { name: 'DB Floor Press',           yt: 'TvPviMnKg6s', short: true },
  powell:   { name: 'Powell Raise',             yt: 'gdMpGtGw7MY' },
  sled:     { name: 'Sled Push',                yt: 'IDO9AL4QoEs' },
};

// Wiersz: [oznaczenie, ćwiczenie, serie, powtórzenia, tempo, uwagi, pominięte?]
const PHASES = [
  {
    weeks: [1, 2, 3, 4],
    label: 'Tydzień 1–4',
    A: [
      ['1A', 'ssb',      5, '5',    '4-1-X-1', 'Rampa, close to RIR 1–2'],
      ['1B', 'nordic',   4, '5',    '4 s ↓',   ''],
      ['2A', 'pin',      4, '8',    '2-1-X-1', 'Start 3–4 cm nad klatką'],
      ['2B', 'row',      3, '8',    '2-0-X-1', ''],
      ['3A', 'lat',      3, '12',   '2-1-X-1', ''],
      ['3B', 'curl',     3, '8',    '4-1-X-1', ''],
      ['4A', 'landmine', 3, '14',   '2-0-X-1', ''],
    ],
    B: [
      ['1A', 'bss',      4, '10',   '2-1-X-1', ''],
      ['1B', 'legcurl',  4, '8',    '2-1-X-1', ''],
      ['2A', 'press75',  4, '8',    '2-1-X-1', ''],
      ['2B', 'chin',     6, '2',    '4-0-1-1', 'Progresja ciężarem'],
      ['3A', 'floor',    3, '12',   '4-0-1-1', ''],
      ['3B', 'powell',   3, '10',   '4-0-1-1', ''],
      ['4A', 'sled',     3, '25 m', '—',       ''],
    ],
  },
  {
    weeks: [5],
    label: 'Tydzień 5',
    A: [
      ['1A', 'ssb',      2, '5',    '4-1-X-1', 'Zapas 2–3'],
      ['1B', 'nordic',   2, '5',    '4 s ↓',   'Zapas 2–3'],
      ['2A', 'pin',      2, '8',    '2-1-X-1', 'Zapas 2–3'],
      ['2B', 'row',      2, '8',    '2-0-X-1', 'Zapas 2–3'],
      ['3A', 'lat',      3, '12',   '2-1-X-1', 'Zapas 1–2'],
      ['3B', 'curl',     3, '8',    '4-1-X-1', 'Zapas 1–2'],
      ['4A', 'landmine', 3, '14',   '2-0-X-1', 'Zapas 1–2'],
    ],
    B: [
      ['1A', 'bss',      2, '10',   '2-1-X-1', 'Zapas 2–3'],
      ['1B', 'legcurl',  2, '8',    '2-1-X-1', 'Zapas 2–3'],
      ['2A', 'press75',  2, '8',    '2-1-X-1', 'Zapas 2–3'],
      ['2B', 'chin',     3, '2',    '4-0-1-1', 'Progresja ciężarem, zapas bez zmian'],
      ['3A', 'floor',    2, '12',   '4-0-1-1', 'Zapas 2–3'],
      ['3B', 'powell',   3, '10',   '4-0-1-1', 'Zapas 2–3'],
      ['4A', 'sled',     3, '25 m', '—',       'Nie robisz ćwiczenia', true],
    ],
  },
  {
    weeks: [6, 7, 8, 9],
    label: 'Tydzień 6–9',
    A: [
      ['1A', 'ssb',      5, '3',    '4-1-X-1', 'Rampa, close to RIR 1–2'],
      ['1B', 'nordic',   4, '5',    '4 s ↓',   ''],
      ['2A', 'pin',      5, '5',    '2-1-X-1', ''],
      ['2B', 'row',      4, '6',    '2-0-X-1', ''],
      ['3A', 'lat',      3, '8',    '2-1-X-1', ''],
      ['3B', 'curl',     3, '6',    '4-1-X-1', ''],
      ['4A', 'landmine', 3, '10',   '2-0-X-1', ''],
    ],
    B: [
      ['1A', 'bss',      3, '6',    '2-1-X-1', ''],
      ['1B', 'legcurl',  3, '6',    '2-1-X-1', ''],
      ['2A', 'press75',  4, '6',    '2-1-X-1', ''],
      ['2B', 'chin',     4, '4',    '2-0-1-1', 'Progresja ciężarem'],
      ['3A', 'floor',    3, '8',    '4-0-1-1', ''],
      ['3B', 'powell',   3, '7',    '4-0-1-1', ''],
      ['4A', 'sled',     3, '15 m', '—',       ''],
    ],
  },
];

const WEEK_INFO = {
  1: { tag: 'Dobór ciężarów', text: 'Zapas RIR 2–3. Szukasz ciężarów i zapisujesz je na kolejne tygodnie.' },
  2: { tag: 'Intensywność', text: 'RIR 1–2, chyba że plan mówi inaczej. Progresja tylko ciężarem.' },
  3: { tag: 'Intensywność', text: 'RIR 1–2, chyba że plan mówi inaczej. Progresja tylko ciężarem.' },
  4: { tag: 'Intensywność', text: 'RIR 1–2, chyba że plan mówi inaczej. Progresja tylko ciężarem.' },
  5: { tag: 'Deload', text: 'Redukcja objętości. Trzymaj zapas podany przy ćwiczeniu.' },
  6: { tag: 'Cięższe serie', text: 'Mniej powtórzeń, cięższe serie. Progresja wyłącznie ciężarem.' },
  7: { tag: 'Cięższe serie', text: 'Mniej powtórzeń, cięższe serie. Progresja wyłącznie ciężarem.' },
  8: { tag: 'Cięższe serie', text: 'Mniej powtórzeń, cięższe serie. Progresja wyłącznie ciężarem.' },
  9: { tag: 'Cięższe serie', text: 'Mniej powtórzeń, cięższe serie. Progresja wyłącznie ciężarem.' },
};

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function getWorkout(week, day) {
  const phase = PHASES.find(p => p.weeks.includes(week));
  return phase[day].map(([slot, ex, sets, reps, tempo, note, skip]) => ({
    slot, ex, sets, reps, tempo, note, skip: !!skip, ...EXERCISES[ex],
  }));
}
