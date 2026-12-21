// Small pentatonic voice, sea wash and individual positional bells.
let ac, main, air;
export function sound(prefs) {
  function volume() {
    if (main)
      main.gain.setTargetAtTime(
        prefs.muted ? 0 : prefs.volume / 100,
        ac.currentTime,
        0.05,
      );
  }
  function unlock() {
    if (prefs.muted || !window.AudioContext) return;
    if (ac) {
      if (ac.state === "suspended") ac.resume();
      return;
    }
    ac = new AudioContext();
    main = ac.createGain();
    main.gain.value = 0;
    main.connect(ac.destination);
    volume();
    let b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    let a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() - 0.5;
    let src = ac.createBufferSource(),
      filter = ac.createBiquadFilter();
    filter.frequency.value = 740;
    air = ac.createGain();
    air.gain.value = 0.049;
    src.buffer = b;
    src.loop = true;
    src.connect(filter).connect(air).connect(main);
    src.start();
  }
  function tone(key = "up", x = 0) {
    if (!ac || prefs.muted) return;
    const notes = {
      up: [392, 587],
      down: [440, 294],
      shelf: [294, 392, 494],
      storm: [98, 82],
      lava: [110, 73],
      quake: [73, 55, 49],
      win: [294, 392, 494, 587, 784],
      loss: [392, 294, 220, 196],
      peak: [196, 294, 392],
      spring: [587, 784, 880],
      call: [330, 392, 494],
    }[key] || [494, 659];
    notes.forEach((f, i) => {
      let osc = ac.createOscillator(),
        gain = ac.createGain(),
        pan = ac.createStereoPanner?.() || ac.createGain(),
        t = ac.currentTime + 0.11 * i;
      if (pan.pan) pan.pan.value = Math.max(-1, Math.min(1, x));
      osc.type = f < 190 ? "triangle" : "sine";
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.019);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.49);
      osc.connect(gain).connect(pan).connect(main);
      osc.start(t);
      osc.stop(t + 1.54);
    });
  }
  return {
    unlock,
    tone,
    volume,
    waves(h) {
      if (air) air.gain.setTargetAtTime(0.027 + h * 0.04, ac.currentTime, 0.45);
    },
    get ready() {
      return ac?.state === "running";
    },
  };
}
