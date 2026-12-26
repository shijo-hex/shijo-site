// Original synthesized arcade music. Notes are MIDI pitches, 0 is a rest.
const melodies = {
  calm: [64,0,67,71, 69,0,67,0, 62,0,66,69, 67,0,64,0,
         60,0,64,67, 71,0,69,67, 62,0,66,69, 64,0,62,0],
  early: [64,62,60,0, 57,0,60,0, 59,57,55,0, 52,0,0,0],
  record: [60,64,67,72, 71,67,69,0, 67,69,71,74, 72,0,76,0],
  over: [67,64,62,0, 60,57,55,0, 57,0,55,0, 52,0,0,0],
  win: [60,64,67,72, 74,72,71,67, 69,72,76,0, 74,72,72,0],
};
let musicFollow = null;
function queueRecordMusic() { musicFollow = setTimeout(() => playMusic("record"), 3500); }
let musicTimer = null, musicBus = null, musicKind = "", musicStep = 0, nextNote = 0;
function stopMusic() {
  clearTimeout(musicFollow); musicFollow = null;
  clearInterval(musicTimer);
  musicTimer = null;
  musicKind = "";
  if (musicBus) { musicBus.disconnect(); musicBus = null; }
}
function musicNote(pitch, at, length, volume, wave = "sine") {
  if (!pitch || !musicBus) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = wave;
  o.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(g); g.connect(musicBus);
  o.start(at); o.stop(at + length + 0.02);
  o.onended = () => { o.disconnect(); g.disconnect(); };
}
function playMusic(kind = "calm") {
  stopMusic();
  if (!audio || !save.sound || document.hidden) return;
  musicKind = kind; musicStep = 0;
  musicBus = audio.createGain();
  musicBus.gain.value = 0.42;
  musicBus.connect(bus);
  nextNote = audio.currentTime + 0.06;
  const beat = kind === "calm" ? 0.34 : kind === "record" ? 0.13 : 0.21;
  const notes = melodies[kind], roots = [48, 50, 45, 47, 48, 45, 50, 47, 50];
  function schedule() {
    if (!audio || !save.sound || document.hidden) { stopMusic(); return; }
    if (nextNote < audio.currentTime) nextNote = audio.currentTime + 0.03;
    while (nextNote < audio.currentTime + 0.18) {
      if (musicStep >= notes.length && kind !== "calm") {
        clearInterval(musicTimer); musicTimer = null;
        return;
      }
      const i = musicStep % notes.length;
      musicNote(notes[i], nextNote, beat * 1.65, 0.17, kind === "record" ? "triangle" : "sine");
      if (kind === "calm" && i % 4 === 0) {
        const root = roots[Math.floor(i / 4)];
        musicNote(root, nextNote, beat * 3.8, 0.13);
        musicNote(root + 7, nextNote + 0.02, beat * 3.6, 0.045);
      }
      musicStep++; nextNote += beat;
    }
  }
  musicTimer = setInterval(schedule, 60);
  schedule();
}
