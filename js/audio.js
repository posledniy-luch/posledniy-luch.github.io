(() => {
  let ctx, master, noise, muted = false;
  const tone = (f, at, d, type = 'sine', v = .2, to = f) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + d);
    o.connect(g).connect(master); o.start(t); o.stop(t + d + .02);
  };
  const hiss = (at, d, f, v = .2, q = 1) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at;
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d);
    s.connect(b).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + d);
  };
  const FX = {
    step: () => hiss(0, .05, 420 + Math.random() * 260, .07, 2),
    tick: () => tone(880, 0, .09, 'triangle', .16, 1200),
    click: () => tone(420, 0, .06, 'triangle', .12, 520),
    task: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .4, 'triangle', .14)),
    kill: () => { hiss(0, .7, 900, .5, .6); tone(320, 0, .8, 'sawtooth', .15, 45); tone(110, .1, 1.2, 'sine', .4, 40); },
    bell: () => [0, .55, 1.1].forEach(t => [440, 881, 1230, 1770].forEach((f, i) => tone(f, t, 1.6 - i * .3, 'sine', .16 / (i + 1)))),
    alarm: () => [0, .5, 1].forEach(t => tone(300, t, .42, 'square', .07, 560)),
    repair: () => [392, 523].forEach((f, i) => tone(f, i * .12, .4, 'triangle', .16)),
    mirror: () => [1400, 1100, 1700, 900].forEach((f, i) => tone(f, i * .05, .4, 'sine', .08, f * .6)),
    flash: () => { hiss(0, .5, 5000, .25, .5); tone(700, 0, .8, 'sine', .15, 2400); },
    chat: () => tone(300 + Math.random() * 260, 0, .07, 'triangle', .09),
    vote: () => tone(200, 0, .12, 'square', .06, 150),
    cap: () => { tone(1900, 0, 1.4, 'sine', .12, 1850); hiss(0, .12, 3000, .3); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .14, 1.4, 'triangle', .14)),
    lose: () => [330, 311, 247, 165].forEach((f, i) => tone(f, i * .28, 1.4, 'sawtooth', .07)),
  };
  G.sfx = n => { if (ctx && !muted) FX[n](); };
  G.audioStart = () => {
    if (ctx) return ctx.resume();
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const sea = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    sea.buffer = noise; sea.loop = true; f.type = 'lowpass'; f.frequency.value = 340; g.gain.value = .07; lfo.frequency.value = .11; lg.gain.value = .045;
    lfo.connect(lg).connect(g.gain); sea.connect(f).connect(g).connect(master); sea.start(); lfo.start();
    const scale = [220, 261.6, 293.7, 329.6, 392, 440, 523.3];
    setInterval(() => {
      if (muted || document.hidden || ctx.state !== 'running') return;
      const n = scale[Math.random() * 7 | 0];
      tone(n, 0, 2.6, 'sine', .05); tone(n * 2, .02, 1.4, 'triangle', .016);
      if (Math.random() < .3) tone(n * 1.5, .5, 2.2, 'sine', .035);
      if (Math.random() < .25) tone(55, 0, 4, 'sine', .13);
    }, 1500);
  };
  G.mute = v => { muted = v; if (master) master.gain.value = v ? 0 : .8; };
})();
