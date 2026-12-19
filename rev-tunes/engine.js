// Rev Tunes engine. Tracks the engine's pitch through a clip, finds the steady
// sections, picks the key that needs the least correction, chooses the section
// closest to each note and renders the tune. Runs in the browser and in Node.
(function (root) {
  'use strict';
  const HOP = 0.02;            // seconds between pitch readings
  const MIN_RUN = 12;          // readings (0.24 s) a section must hold steady
  const C4 = 261.626;
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  // Songs: [semitones above C4 (null = rest), beats]. All public domain.
  // Each melody was checked against two written copies (ABC transcriptions on
  // GitHub, see claude/rev-tunes.md) and trimmed to about 8-12 seconds.
  // cat: christmas | memes | classics | party
  const at = (list, k) => list.map(([n, b]) => [n, b * k]);
  const SONGS = [
    // ---- Christmas
    { id: 'jingle', cat: 'christmas', name: 'Jingle Bells', bpm: 190, notes: [
      [4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4],
      [5,1],[5,1],[5,1.5],[5,.5],[5,1],[4,1],[4,1],[4,.5],[4,.5],[7,1],[7,1],[5,1],[2,1],[0,4]] },
    { id: 'merry', cat: 'christmas', name: 'We Wish You a Merry Christmas', bpm: 130, notes: [
      [0,1],[5,1],[5,.5],[7,.5],[5,.5],[4,.5],[2,1],[2,1],[2,1],[7,1],[7,.5],[9,.5],[7,.5],[5,.5],[4,1],[0,1],[0,1],
      [9,1],[9,.5],[10,.5],[9,.5],[7,.5],[5,1],[2,1],[0,.5],[0,.5],[2,1],[7,1],[4,1],[5,3]] },
    // Carol of the Bells: the bell figure, then the "Merry, merry, merry,
    // merry Christmas" run, ending where it comes down the scale.
    { id: 'carol', cat: 'christmas', name: 'Carol of the Bells', bpm: 144, notes: [
      [7,1],[6,.5],[7,.5],[4,1], [11,1],[9,.5],[11,.5],[7,1],
      [16,1],[16,.5],[16,.5],[14,.5],[12,.5], [11,1],[11,.5],[11,.5],[9,.5],[7,.5],
      [9,1],[9,.5],[9,.5],[11,.5],[9,.5], [4,1],[4,.5],[4,.5],[4,2]] },
    { id: 'deck', cat: 'christmas', name: 'Deck the Halls', bpm: 168, notes: [
      [12,1.5],[10,.5],[9,1],[7,1], [5,1],[7,1],[9,1],[5,1], [7,.5],[9,.5],[10,.5],[7,.5],[9,1.5],[7,.5], [5,1],[4,1],[5,2],
      [12,1.5],[10,.5],[9,1],[7,1], [5,1],[7,1],[9,1],[5,1], [14,.5],[14,.5],[14,.5],[14,.5],[12,1.5],[10,.5], [9,1],[7,1],[5,2]] },
    { id: 'joy', cat: 'christmas', name: 'Joy to the World', bpm: 110, notes: [
      [12,1],[11,.75],[9,.25],[7,1.5],[5,.5],[4,1],[2,1],[0,1.5],
      [7,.5],[9,1.5],[9,.5],[11,1.5],[11,.5],[12,2.5]] },
    { id: 'hark', cat: 'christmas', name: 'Hark! The Herald Angels Sing', bpm: 120, notes: [
      [2,1],[7,1],[7,1.5],[6,.5], [7,1],[11,1],[11,1],[9,1], [14,1],[14,1],[14,1.5],[12,.5], [11,1],[9,1],[11,2]] },
    { id: 'tree', cat: 'christmas', name: 'O Christmas Tree', bpm: 100, notes: [
      [0,1], [5,.75],[5,.25],[5,1.5],[7,.5], [9,.75],[9,.25],[9,1.5],[9,.5], [7,.5],[9,.5],[10,1],[4,1], [7,1],[5,2]] },
    { id: 'housetop', cat: 'christmas', name: 'Up on the Housetop', bpm: 172, notes: [
      [12,1],[12,1],[16,2], [14,1],[14,.5],[14,.5],[11,2], [9,1],[12,1],[12,2], [11,1],[14,.5],[14,.5],[7,1],[11,1],
      [14,1],[14,.5],[16,.5],[14,1],[11,1], [12,1],[14,1],[16,1],[null,1], [14,1],[14,.5],[16,.5],[14,.5],[14,.5],[11,1], [9,1],[14,1],[7,2]] },
    { id: 'plum', cat: 'christmas', name: 'Dance of the Sugar Plum Fairy', bpm: 104, notes: [
      [24,.5],[21,.5], [24,1],[23,1], [20,1],[21,1], [19,.5],[19,.5],[19,1], [18,.5],[18,.5],[18,1], [17,.5],[17,.5],[17,1],
      [16,.5],[21,.5],[17,.5],[21,.5], [16,2]] },
    { id: 'auld', cat: 'christmas', name: 'Auld Lang Syne', bpm: 92, notes: [
      [0,.5], [5,.75],[5,.25],[5,.5],[9,.5], [7,.75],[5,.25],[7,.5],[9,.5], [5,.75],[5,.25],[9,.5],[12,.5], [14,1.5],[14,.5],
      [12,.75],[9,.25],[9,.5],[5,.5], [7,.75],[5,.25],[7,.5],[9,.5], [5,.75],[2,.25],[2,.5],[0,.5], [5,2]] },
    // ---- Memes (famous tunes first)
    { id: 'entertainer', cat: 'party', name: 'The Entertainer', bpm: 160, notes: [
      [2,.5],[3,.5], [4,.5],[12,1],[4,.5],[12,1],[4,.5],[12,3], [12,.5],[14,.5],[15,.5],
      [16,.5],[12,.5],[14,.5],[16,1],[11,.5],[14,1], [12,3],[12,.5],[14,.5],
      [16,.5],[12,.5],[14,.5],[16,1],[12,.5],[14,.5],[12,.5], [16,.5],[12,.5],[14,.5],[16,1],[12,.5],[14,.5],[12,.5],
      [16,.5],[12,.5],[14,.5],[16,1],[11,.5],[14,1], [12,3]] },
    { id: 'stripes', cat: 'party', name: 'Stars and Stripes Forever', bpm: 210, notes: [
      [9,2], [9,2],[7,1],[6,1], [6,2],[5,1],[6,1], [6,5],[null,1],[5,1],[6,1],
      [6,2],[5,1],[6,1], [9,2],[6,1],[9,1], [7,4], [4,2],[4,3]] },
    { id: 'space', cat: 'memes', name: '2001: A Space Odyssey (Zarathustra)', bpm: 180, notes: [
      [0,3],[7,3],[12,5],[16,.5],[15,5], [0,3],[7,3],[12,5],[15,.5],[16,5]] },
    { id: 'sole', cat: 'party', name: 'O Sole Mio', bpm: 140, notes: [
      [7,1], [8,2],[8,2], [null,.5],[5,1],[12,1.5],[8,.5], [7,2],[7,2], [null,.5],[4,1],[2,1],[0,1],
      [7,4], [null,.5],[4,1],[2,1.5],[-1,.5], [0,4]] },
    { id: 'hava', cat: 'party', name: 'Hava Nagila', bpm: 180, notes: (() => {
      const a = [[4,1],[4,1.5],[8,.5],[5,.5],[4,.5], [8,1],[8,1.5],[11,.5],[9,.5],[8,.5], [9,1],[9,1.5],[12,.5],[11,.5],[9,.5]];
      return [...a, [8,1],[5,.25],[4,.25],[5,.5],[8,2], ...a, [8,1],[5,.25],[4,.25],[5,.5],[4,2]];
    })() },
    // Kalinka speeds up each time round, like the real thing.
    { id: 'kalinka', cat: 'party', name: 'Kalinka', bpm: 150, notes: (() => {
      const run = [[11,1], [9,1],[6,.5],[7,.5], [9,1],[6,.5],[7,.5], [9,1],[7,.5],[6,.5], [4,1],[11,.5],[11,.5],
        [9,.75],[7,.25],[6,.5],[7,.5], [9,1],[6,.5],[7,.5], [9,1],[7,.5],[6,.5], [4,1]];
      return [...at(run, 1), ...at(run, .62), [4,1.5]];
    })() },
    { id: 'shave', cat: 'memes', name: 'Shave and a Haircut', bpm: 130, notes: [
      [0,1],[7,.5],[7,.5],[9,1],[7,1],[null,1],[11,1],[12,2]] },
    // ---- Memes
    { id: 'tetris', cat: 'memes', name: 'Korobeiniki (Tetris theme)', bpm: 160, notes: [
      [16,1],[11,.5],[12,.5],[14,1],[12,.5],[11,.5], [9,1],[9,.5],[12,.5],[16,1],[14,.5],[12,.5],
      [11,1.5],[12,.5],[14,1],[16,1], [12,1],[9,1],[9,1],[null,1],
      [null,.5],[14,1],[17,.5],[21,1],[19,.5],[17,.5], [16,1.5],[12,.5],[16,1],[14,.5],[12,.5],
      [11,1],[11,.5],[12,.5],[14,1],[16,1], [12,1],[9,1],[9,2]] },
    // Grieg's piece speeds up as it goes, so each pass is played faster.
    { id: 'mountain', cat: 'memes', name: 'In the Hall of the Mountain King', bpm: 170, notes: (() => {
      const run = [[9,.5],[11,.5],[12,.5],[14,.5],[16,.5],[12,.5],[16,1], [15,.5],[11,.5],[15,1],[14,.5],[10,.5],[14,1],
        [9,.5],[11,.5],[12,.5],[14,.5],[16,.5],[12,.5],[16,.5],[21,.5], [19,.5],[16,.5],[12,.5],[16,.5],[19,2]];
      const end = [[9,.5],[11,.5],[12,.5],[14,.5],[16,.5],[12,.5],[16,.5],[21,.5], [16,.5],[12,.5],[16,.5],[21,.5],[21,2]];
      return [...at(run, 1), ...at(run, .7), ...at(end, .55)];
    })() },
    { id: 'tell', cat: 'memes', name: 'William Tell Overture', bpm: 200, notes: [
      [7,.5],[7,.5], [7,1],[7,.5],[7,.5],[7,1],[7,1], [12,1],[14,1],[16,1],[7,.5],[7,.5],
      [7,1],[7,.5],[7,.5],[12,1],[16,1], [14,1],[11,1],[7,1],[7,.5],[7,.5],
      [7,1],[7,.5],[7,.5],[7,1],[7,1], [12,1],[14,1],[16,1],[12,.5],[16,.5],
      [19,2.5],[17,.5],[16,.5],[14,.5], [12,1],[16,1],[12,2]] },
    { id: 'bogey', cat: 'memes', name: 'Colonel Bogey March', bpm: 120, notes: [
      [9,1],[6,.5],[null,2.5], [null,1],[6,1],[7,1],[9,1], [18,1],[null,1],[18,1],[null,1], [14,4]] },
    { id: 'gladiators', cat: 'memes', name: 'Entry of the Gladiators', bpm: 180, notes: [
      [24,1],[23,1],[22,.5],[23,.5],[22,.5],[21,.5], [20,1],[19,1],[18,1],[19,1],
      [21,1],[20,1],[19,.5],[20,.5],[19,.5],[18,.5], [17,1],[16,1],[15,1],[16,1],
      [19,.5],[null,.5],[17,.5],[17,.5],[13,1],[14,1], [19,.5],[null,.5],[17,.5],[17,.5],[13,1],[14,1],
      [11,.5],[12,.5],[13,.5],[14,.5],[15,.5],[16,.5],[17,.5],[18,.5], [19,.5],[20,.5],[21,.5],[23,.5],[21,1],[19,1]] },
    { id: 'cucaracha', cat: 'memes', name: 'La Cucaracha', bpm: 220, notes: [
      [9,.5],[9,.5],[9,.5], [14,1.5],[18,1],[9,.5],[9,.5],[9,.5], [14,1.5],[18,2.5],
      [null,.5],[14,1],[14,.5],[13,.5],[13,.5],[11,.5],[11,.5], [9,2],[null,.5],[9,.5],[9,.5],[9,.5],
      [13,1.5],[16,1],[9,.5],[9,.5],[9,.5], [13,1.5],[16,2.5],
      [null,.5],[21,1],[23,.5],[21,.5],[19,.5],[18,.5],[16,.5], [14,2]] },
    { id: 'funeral', cat: 'memes', name: 'Funeral March (for a DNF)', bpm: 80, notes: [
      [-3,1],[-3,.75],[-3,.25],[-3,2], [-3,1],[-3,.75],[-3,.25],[-3,2],
      [-3,1],[-3,.75],[-3,.25],[-3,1],[0,.75],[-1,.25], [-1,.75],[-3,.25],[-3,.75],[-3,.25],[-3,2]] },
    { id: 'toccata', cat: 'memes', name: 'Toccata and Fugue (dun dun dunnn)', bpm: 76, notes: [
      [16,.25],[14,.25],[16,.5],[null,.25],[14,.25],[12,.25],[11,.25],[9,.25],[8,.25],[9,.5],[null,1],
      [4,.25],[2,.25],[4,.5],[null,.25],[-1,.25],[0,.25],[-4,.25],[-3,.5],[null,1],
      [-1,3],[-3,2.5]] },
    { id: 'steamboat', cat: 'memes', name: 'Steamboat Bill (the 1928 whistle)', bpm: 120, notes: [
      [2,1/6],[4,1/6],[6,1/6], [7,.25],[7,.25],[7,.25],[7,.25],[11,.25],[14,.5],[11,.25],
      [12,.25],[11,.25],[12,.25],[9,.25],[14,.5],[2,1/6],[4,1/6],[6,1/6],
      [7,.25],[7,.25],[7,.25],[7,.25],[11,.25],[14,.5],[11,.25], [9,.5],[6,.5],[2,.5],[2,1/6],[4,1/6],[6,1/6],
      [7,.25],[7,.25],[7,.25],[7,.25],[11,.25],[11,.25],[9,.25],[9,.25], [7,.75],[4,.25],[7,.75],[9,.25],
      [11,.25],[10,.25],[11,.25],[10,.25],[11,.25],[14,.5],[11,.25], [10,.25],[11,.5],[2,.25],[7,1.5]] },
    // ---- Classics
    { id: 'ode', cat: 'classics', name: 'Ode to Joy', bpm: 150, notes: [
      [4,1],[4,1],[5,1],[7,1],[7,1],[5,1],[4,1],[2,1],[0,1],[0,1],[2,1],[4,1],[4,1.5],[2,.5],[2,2],
      [4,1],[4,1],[5,1],[7,1],[7,1],[5,1],[4,1],[2,1],[0,1],[0,1],[2,1],[4,1],[2,1.5],[0,.5],[0,2]] },
    { id: 'elise', cat: 'classics', name: 'Für Elise', bpm: 300, notes: [
      [16,.5],[15,.5],[16,.5],[15,.5],[16,.5],[11,.5],[14,.5],[12,.5],[9,1],[null,.5],[0,.5],[4,.5],[9,.5],
      [11,1],[null,.5],[4,.5],[8,.5],[11,.5],[12,1],[null,.5],[4,.5],[16,.5],[15,.5],
      [16,.5],[15,.5],[16,.5],[11,.5],[14,.5],[12,.5],[9,1],[null,.5],[0,.5],[4,.5],[9,.5],
      [11,1],[null,.5],[4,.5],[12,.5],[11,.5],[9,2]] },
    { id: 'fifth', cat: 'classics', name: "Beethoven's 5th", bpm: 150, notes: [
      [null,.5],[7,.5],[7,.5],[7,.5],[3,3.5], [null,.5],[5,.5],[5,.5],[5,.5],[2,4.5]] },
    { id: 'cancan', cat: 'classics', name: 'Can-Can', bpm: 160, notes: [
      [7,.5],[14,.5],[14,.5],[16,.5], [14,.5],[12,.5],[12,.5],[16,.5], [17,.5],[21,.5],[24,.5],[21,.5], [21,.5],[19,.5],[19,1],
      [21,.5],[11,.5],[11,.5],[21,.5], [19,.5],[12,.5],[12,.5],[16,.5], [16,.5],[14,.5],[16,.5],[14,.5], [16,.5],[14,.5],[16,.5],[14,.5],
      [7,.5],[14,.5],[14,.5],[16,.5], [14,.5],[12,.5],[12,.5],[16,.5], [17,.5],[21,.5],[24,.5],[21,.5], [21,.5],[19,.5],[19,1],
      [21,.5],[11,.5],[11,.5],[21,.5], [19,.5],[12,.5],[12,.5],[16,.5], [16,.5],[14,.5],[16,.5],[14,.5], [14,.5],[12,.5],[12,1]] },
    // 9/8 time: one beat here is an eighth note.
    { id: 'valkyries', cat: 'classics', name: 'Ride of the Valkyries', bpm: 276, notes: [
      [4,1], [9,1.5],[4,.5],[9,1],[12,3],[9,3], [12,1.5],[9,.5],[12,1],[16,3],[12,3],
      [16,1.5],[12,.5],[16,1],[19,3],[7,3], [12,1.5],[7,.5],[12,1],[16,5]] },
    { id: 'toreador', cat: 'classics', name: 'Toreador March (Carmen)', bpm: 108, notes: [
      [19,1],[21,.75],[19,.25],[16,1],[null,.5],[16,.5], [16,.75],[14,.25],[16,.75],[17,.25],[16,1.5],[null,.5],
      [17,1],[14,.75],[19,.25],[16,1.5],[null,.5], [12,1],[9,.75],[14,.25],[7,2]] },
    { id: 'nacht', cat: 'classics', name: 'Eine kleine Nachtmusik', bpm: 126, notes: [
      [12,1],[null,.5],[7,.5],[12,1],[null,.5],[7,.5], [12,.5],[7,.5],[12,.5],[16,.5],[19,1],[null,1],
      [17,1],[null,.5],[14,.5],[17,1],[null,.5],[14,.5], [17,.5],[14,.5],[11,.5],[14,.5],[7,2]] },
    { id: 'danube', cat: 'classics', name: 'The Blue Danube', bpm: 180, notes: [
      [0,1],[4,1],[7,1], [7,2],[7,1], [7,2],[4,1], [4,2],[0,1], [0,1],[4,1],[7,1], [7,2],[7,1], [7,2],[5,1], [5,2],[-1,1],
      [-1,1],[2,1],[9,1], [9,2],[9,1], [9,2],[4,1], [4,2],[0,3]] },
    { id: 'canon', cat: 'classics', name: "Pachelbel's Canon", bpm: 180, notes: [
      [18,2],[16,2],[14,2],[13,2],[11,2],[9,2],[11,2],[13,2],
      [2,1],[6,1],[9,1],[7,1], [6,1],[2,1],[6,1],[4,1], [2,1],[-1,1],[2,1],[9,1], [7,1],[11,1],[9,1],[7,1], [6,1],[2,1],[4,1],[13,1], [14,4]] },
    { id: 'air', cat: 'classics', name: 'Air on the G String (Bach)', bpm: 80, notes: [
      [16,4], [16,.5],[21,.25],[17,.25],[14,.25],[12,.25],[11,.25],[12,.25],[11,1],[7,1],
      [19,2],[16,.25],[10,.25],[9,.25],[14,.25],[13,.25],[19,.25],[17,.25], [17,3]] },
    // ---- Party
    { id: 'birthday', cat: 'party', name: 'Happy Birthday', bpm: 130, notes: [
      [-5,.75],[-5,.25],[-3,1],[-5,1],[0,1],[-1,2],[null,1],
      [-5,.75],[-5,.25],[-3,1],[-5,1],[2,1],[0,2],[null,1],
      [-5,.75],[-5,.25],[7,1],[4,1],[0,1],[-1,1],[-3,2],
      [5,.75],[5,.25],[4,1],[0,1],[2,1],[0,3]] },
    { id: 'twinkle', cat: 'party', name: 'Twinkle Twinkle Little Star', bpm: 120, notes: [
      [0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2]] },
    { id: 'ballgame', cat: 'party', name: 'Take Me Out to the Ball Game', bpm: 180, notes: [
      [5,2],[17,1], [14,1],[12,1],[9,1], [12,3], [7,3], [5,2],[17,1], [14,1],[12,1],[9,1], [12,5]] },
    { id: 'saints', cat: 'party', name: 'When the Saints Go Marching In', bpm: 200, notes: [
      [0,1],[4,1],[5,1], [7,4], [null,1],[0,1],[4,1],[5,1], [7,4],
      [null,2],[4,1],[5,1], [7,2],[4,2], [0,2],[2,2], [0,4]] }
  ];
  const ORDER = { memes: ['tetris','steamboat','space','mountain','tell','shave','gladiators','cucaracha','bogey','funeral','toccata'],
    party: ['birthday','entertainer','stripes','hava','kalinka','sole','ballgame','saints','twinkle'] };
  for (const [cat, ids] of Object.entries(ORDER)) for (const id of ids.slice().reverse()) {
    const i = SONGS.findIndex(x => x.id === id), [song] = SONGS.splice(i, 1);
    SONGS.splice(SONGS.findIndex(x => x.cat === cat), 0, song);
  }
  const CATS = [['christmas', 'Holiday'], ['memes', 'Memes'], ['classics', 'Classics'], ['party', 'Party']];

  const cents = (a, b) => 1200 * Math.log2(a / b);
  const noteName = hz => { const m = Math.round(69 + 12 * Math.log2(hz / 440)); return NAMES[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1); };

  // Lay a song out in seconds.
  function timeline(song) {
    const beat = 60 / song.bpm; let t = 0;
    return song.notes.map(([n, b]) => { const e = { n, start: t, dur: b * beat }; t += b * beat; return e; });
  }

  // In-place radix-2 FFT.
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len >> 1; k++) { const a = i + k, b = a + (len >> 1), tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }

  // Pitch track. An engine's loudest partial is what the ear follows (on a
  // 4-cylinder it's the firing frequency), so track that partial. Moments where
  // the partial an octave down is also strong are skipped: the ear could hear
  // either octave there, which made notes jump an octave.
  function analyze(x, sr) {
    const q = Math.max(1, Math.round(sr / 6000)), asr = sr / q, len = Math.floor(x.length / q);
    const taps = 63, h = new Float32Array(taps), fc = 2400 / sr;
    for (let i = 0; i < taps; i++) { const m = i - (taps - 1) / 2; h[i] = (m ? Math.sin(2 * Math.PI * fc * m) / (Math.PI * m) : 2 * fc) * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (taps - 1))); }
    const y = new Float32Array(len);
    for (let i = 0; i < len; i++) { let v = 0; const c = i * q - (taps >> 1); for (let k = 0; k < taps; k++) { const j = c + k; if (j >= 0 && j < x.length) v += x[j] * h[k]; } y[i] = v; }
    const W = 1024, N = 4096, hop = Math.round(HOP * asr), binHz = asr / N, lo = Math.ceil(50 / binHz), hi = Math.floor(1200 / binHz);
    const win = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (W - 1)));
    const n = Math.max(0, Math.floor((len - W) / hop));
    const f = new Float32Array(n), clar = new Float32Array(n), rms = new Float32Array(n), re = new Float32Array(N), im = new Float32Array(N), mag = new Float32Array(hi + 2);
    const refine = i => { const a = Math.log(mag[i - 1] + 1e-9), b = Math.log(mag[i] + 1e-9), c = Math.log(mag[i + 1] + 1e-9), d = a - 2 * b + c; return (i + (d ? 0.5 * (a - c) / d : 0)) * binHz; };
    for (let i = 0; i < n; i++) {
      const s = i * hop; let e = 0;
      re.fill(0); im.fill(0);
      for (let j = 0; j < W; j++) { const v = y[s + j]; e += v * v; re[j] = v * win[j]; }
      rms[i] = Math.sqrt(e / W);
      fft(re, im);
      let top = lo, total = 0;
      for (let k = lo - 1; k <= hi + 1; k++) { mag[k] = Math.hypot(re[k], im[k]); }
      for (let k = lo; k <= hi; k++) { total += mag[k] * mag[k]; if (mag[k] > mag[top]) top = k; }
      let pk = top;
      const half = Math.round(top / 2), r = Math.max(2, Math.round(top * 0.03 / 2));
      let hb = -1; for (let k = Math.max(lo, half - r); k <= half + r; k++) if (hb < 0 || mag[k] > mag[hb]) hb = k;
      const doubled = hb > lo && mag[hb] >= 0.3 * mag[top] && mag[hb] >= mag[hb - 1] && mag[hb] >= mag[hb + 1];
      f[i] = refine(Math.max(lo, Math.min(hi, pk)));
      // Clarity: share of the band's power in the peak and its first harmonics.
      let tone = 0; for (let m = 1; m <= 3; m++) { const c = Math.round(pk * m); for (let k = c - 2; k <= c + 2; k++) if (k >= lo && k <= hi) tone += mag[k] * mag[k]; }
      clar[i] = total && !doubled ? Math.min(1, tone / total) : 0;
    }
    // Engines have strong harmonics, so single readings jump an octave. Pull
    // each reading to the octave of its neighbours, then median-smooth.
    const median = (a, i, r) => { const w = []; for (let k = Math.max(0, i - r); k <= Math.min(n - 1, i + r); k++) w.push(a[k]); w.sort((p, q) => p - q); return w[w.length >> 1]; };
    const fixed = new Float32Array(n);
    for (let i = 0; i < n; i++) { const ref = median(f, i, 5); let v = f[i]; for (const m of [0.5, 2]) if (Math.abs(cents(f[i] * m, ref)) < Math.abs(cents(v, ref))) v = f[i] * m; fixed[i] = v; }
    const sm = new Float32Array(n);
    for (let i = 0; i < n; i++) sm[i] = median(fixed, i, 2);
    const loud = Array.from(rms).sort((p, r) => p - r)[Math.floor(n * 0.9)] || 0;
    const ok = i => clar[i] > 0.3 && rms[i] > 0.12 * loud && rms[i] > 0.002;
    const sections = [];
    for (let i = 0; i < n;) {
      if (!ok(i)) { i++; continue; }
      let j = i + 1;
      while (j < n && ok(j) && Math.abs(cents(sm[j], sm[j - 1])) < 70) j++;
      if (j - i >= MIN_RUN) sections.push({ from: i, to: j });
      i = j;
    }
    // Candidate starts every 0.08 s inside each steady run.
    const cands = [];
    for (const r of sections) for (let k = r.from; r.to - k >= MIN_RUN; k += 4) {
      const p = Array.from(sm.subarray(k, Math.min(r.to, k + 150)));
      const head = p.slice(0, MIN_RUN).sort((u, v) => u - v);
      let cl = 0; for (let m = k; m < k + MIN_RUN; m++) cl += clar[m];
      cands.push({ t0: k * HOP + W / asr / 2, pitch: head[MIN_RUN >> 1], track: p, len: p.length * HOP, clarity: cl / MIN_RUN });
    }
    const hz = cands.map(c => c.pitch).sort((u, v) => u - v);
    return { raw: { f: sm, clar, rms }, cands, sections: sections.length, low: hz[Math.floor(hz.length * 0.05)] || 0, high: hz[Math.floor(hz.length * 0.95)] || 0, duration: x.length / sr };
  }

  // Pick the key and the engine section for each note.
  function plan(song, an, maxSegments = 14) {
    const notes = timeline(song), need = new Map();
    for (const e of notes) if (e.n !== null) { const v = need.get(e.n) || { total: 0, longest: 0 }; v.total += e.dur; v.longest = Math.max(v.longest, e.dur); need.set(e.n, v); }
    const sorted = an.cands.slice().sort((a, b) => a.pitch - b.pitch), ps = sorted.map(c => c.pitch);
    const nearest = hz => { let lo = 0, hi = ps.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ps[m] < hz) lo = m + 1; else hi = m; } let best = Infinity; for (const i of [lo - 1, lo]) if (i >= 0 && i < ps.length) best = Math.min(best, Math.abs(cents(hz, ps[i]))); return best; };
    if (!ps.length) throw Error('No steady engine sound found. Try a clip with longer pulls and less wind noise.');
    let key = 0, best = Infinity;
    for (let T = -48; T <= 24; T++) {
      let cost = 0; for (const [n, v] of need) cost += v.total * Math.min(1200, nearest(C4 * 2 ** ((n + T) / 12)));
      if (cost < best) { best = cost; key = T; }
    }
    const picks = new Map(), used = []; let weighted = 0, total = 0;
    const order = [...need.entries()].sort((a, b) => b[1].total - a[1].total);
    for (const [n, v] of order) {
      const target = C4 * 2 ** ((n + key) / 12);
      const score = c => Math.abs(cents(target, c.pitch)) + 250 * (1 - c.clarity) + 150 * Math.max(0, 1 - c.len / v.longest) + (used.some(u => Math.abs(u.t0 - c.t0) < 0.2) ? 80 : 0);
      const ranked = an.cands.slice().sort((a, b) => score(a) - score(b));
      const first = ranked[0], alt = ranked.find(c => Math.abs(c.t0 - first.t0) > 1.5 && score(c) < score(first) + 120);
      const options = alt && need.size <= 6 && used.length + 2 <= maxSegments ? [first, alt] : [first];
      options.forEach(o => used.includes(o) || used.push(o));
      picks.set(n, { target, options });
      weighted += v.total * Math.abs(cents(target, first.pitch)); total += v.total;
    }
    const shift = total ? weighted / total : 0;
    const count = new Map();
    const events = notes.map(e => {
      if (e.n === null) return { ...e };
      const p = picks.get(e.n), k = count.get(e.n) || 0; count.set(e.n, k + 1);
      return { ...e, target: p.target, seg: p.options[k % p.options.length] };
    });
    return { song, key, events, segments: used, shift, match: Math.max(0, Math.min(100, Math.round(100 - shift / 5))), duration: notes.length ? notes.at(-1).start + notes.at(-1).dur : 0 };
  }

  // Render the tune. Each note reads its section with a time-varying rate so
  // the engine's own rev sweep is flattened onto the exact note.
  function render(pl, x, sr, outSr = sr, fps = 30) {
    const tail = 0.35, out = new Float32Array(Math.ceil((pl.duration + tail) * outSr));
    const sample = t => { const p = t * sr, i = Math.floor(p), fr = p - i; return i >= 0 && i + 1 < x.length ? x[i] * (1 - fr) + x[i + 1] * fr : 0; };
    for (const e of pl.events) {
      if (!e.seg) continue;
      const g = e.seg, last = e === pl.events.at(-1);
      const gap = last ? -tail * 0.6 : Math.min(0.03, e.dur * 0.12);
      const len = Math.floor((e.dur - gap) * outSr), start = Math.round(e.start * outSr);
      const pitchAt = rel => { const fi = Math.max(0, Math.min(g.track.length - 1, rel / HOP)), i = Math.floor(fi), fr = fi - i; return g.track[i] * (1 - fr) + (g.track[i + 1] ?? g.track[i]) * fr; };
      const fEnd = g.track.at(-1), xf = 0.02;
      const loop = Math.max(0.06, Math.min(g.len * 0.6, Math.round(0.12 * fEnd) / fEnd));
      let rel = 0, sq = 0; const src = [];
      for (let k = 0; k < len; k++) {
        if (k % Math.round(outSr / fps) === 0) src.push(g.t0 + rel);
        let v = sample(g.t0 + rel);
        if (rel > g.len - xf) { const m = Math.min(1, (rel - (g.len - xf)) / xf); v = v * (1 - m) + sample(g.t0 + rel - loop) * m; }
        const env = Math.min(1, k / (0.006 * outSr), (len - k) / ((last ? 0.25 : 0.025) * outSr));
        out[start + k] += v * env; sq += v * v;
        rel += e.target / pitchAt(rel) / outSr;
        if (rel >= g.len) rel -= loop;
      }
      e.src = src;
      const gain = 0.2 / Math.max(1e-4, Math.sqrt(sq / Math.max(1, len)));
      for (let k = 0; k < len; k++) out[start + k] *= gain;
    }
    let peak = 0;
    for (let k = 0; k < out.length; k++) { out[k] = Math.tanh(out[k] * 1.3); peak = Math.max(peak, Math.abs(out[k])); }
    if (peak) for (let k = 0; k < out.length; k++) out[k] *= 0.95 / peak;
    return out;
  }

  // Source times to grab video frames for each section (shared across notes).
  function frameTimes(pl, budget = 90) {
    const spans = pl.segments.map(g => { let lo = Infinity, hi = -Infinity; for (const e of pl.events) if (e.seg === g && e.src) for (const t of e.src) { lo = Math.min(lo, t); hi = Math.max(hi, t); } return isFinite(lo) ? [lo, hi] : [g.t0, g.t0]; });
    const per = Math.max(4, Math.floor(budget / Math.max(1, pl.segments.length)));
    return spans.map(([lo, hi]) => { const count = Math.max(1, Math.min(per, Math.ceil((hi - lo) * 12) + 1)); return Array.from({ length: count }, (_, i) => count === 1 ? lo : lo + (hi - lo) * i / (count - 1)); });
  }

  const api = { SONGS, CATS, HOP, timeline, analyze, plan, render, frameTimes, noteName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RevTunes = api;
})(typeof self !== 'undefined' ? self : this);
