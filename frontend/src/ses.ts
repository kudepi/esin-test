/** Rüzgâr sesi: kayıt yok, süzgeçten geçen gürültü. Yalnızca düğmeye basınca başlar. */
let c: AudioContext | null = null, g: GainNode, f: BiquadFilterNode, acik = false;
export function sesDegistir() {
  acik = !acik;
  if (acik && !c) {
    c = new AudioContext(); const n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let s = 0;
    for (let i = 0; i < n; i++) { s = (s + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = s * 3.2 * Math.min(1, i / 9000, (n - i) / 9000); }
    const k = c.createBufferSource(); k.buffer = b; k.loop = true; f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .7; g = c.createGain(); g.gain.value = 0; k.connect(f).connect(g).connect(c.destination); k.start();
  }
  if (!acik && c) g.gain.setTargetAtTime(0, c.currentTime, .3); void c?.resume(); return acik;
}
export function sesKare(kuvvet: number, t: number) { if (!acik || !c) return; const e = Math.sin(t * .7) * .5 + Math.sin(t * 1.9) * .3; g.gain.setTargetAtTime(Math.min(.32, .05 + kuvvet * .07) * (1 + e * .4), c.currentTime, .25); f.frequency.setTargetAtTime(260 + kuvvet * 190 + e * 90, c.currentTime, .25); }
