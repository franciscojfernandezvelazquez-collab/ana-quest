/* ANA QUEST · Sonido sintetizado (sin archivos) y voz del dispositivo. */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  let ctx = null, master, music = null;
  const set = () => (AQ.state ? AQ.state.set : { sfx: true, voice: true, rate: 0.95 });
  function ac() { if (!ctx) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  function note(c, out, f, t, d, v, type) { const o = c.createOscillator(), g = c.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05); }
  const FX = {
    tap: (c, o, t) => note(c, o, 520, t, 0.09, 0.12, 'sine'),
    place: (c, o, t) => { note(c, o, 220, t, 0.14, 0.25, 'sine'); note(c, o, 330, t, 0.08, 0.08); },
    good: (c, o, t) => [523, 659, 784].forEach((f, i) => note(c, o, f, t + i * 0.08, 0.5, 0.16)),
    soft: (c, o, t) => [392, 349].forEach((f, i) => note(c, o, f, t + i * 0.13, 0.4, 0.09, 'sine')),
    open: (c, o, t) => [392, 523, 659, 784, 1047].forEach((f, i) => note(c, o, f, t + i * 0.07, 0.7, 0.13)),
    hop: (c, o, t) => { const q = c.createOscillator(), g = c.createGain(); q.type = 'sine'; q.frequency.setValueAtTime(320, t); q.frequency.exponentialRampToValueAtTime(640, t + 0.13); g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); q.connect(g); g.connect(o); q.start(t); q.stop(t + 0.2); },
    light: (c, o, t) => [659, 988, 1319].forEach((f, i) => note(c, o, f, t + i * 0.1, 1.1, 0.09, 'sine')),
    level: (c, o, t) => [392, 494, 587, 784, 988, 1175].forEach((f, i) => note(c, o, f, t + i * 0.09, 0.9, 0.13))
  };
  function sfx(k) { if (!set().sfx) return; try { const c = ac(); if (c) FX[k](c, master, c.currentTime + 0.01); } catch (e) { /* sin audio */ } }

  /* Música generativa suave: escala pentatónica distinta en cada mundo. */
  const SCALES = [[196, 220, 262, 294, 330, 392], [220, 247, 294, 330, 370, 440], [175, 208, 233, 262, 311, 349], [185, 220, 247, 277, 330, 370]];
  function musicStop() { if (music) { clearInterval(music.h); try { music.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6); } catch (e) {} music = null; } }
  function musicPlay(w) {
    if (!set().music) return musicStop();
    if (music && music.w === w) return; musicStop();
    const c = ac(); if (!c) return;
    const g = c.createGain(); g.gain.value = 0.22; g.connect(master); let i = 2, n = 0; const S = SCALES[w || 0];
    const step = () => { if (document.hidden) return; const t = c.currentTime + 0.05; i = Math.max(0, Math.min(5, i + [-2, -1, 1, 1, 2, -1][Math.floor(Math.random() * 6)])); if (n % 4 === 0) { note(c, g, S[0] / 2, t, 3.4, 0.35, 'sine'); note(c, g, S[2], t, 3, 0.1, 'sine'); } if (Math.random() < 0.75) note(c, g, S[i] * 2, t, 1.6, 0.16, 'sine'); n++; };
    music = { w, g, h: setInterval(step, 620) }; step();
  }

  /* Voz: solo voces instaladas en el dispositivo (localService). Las voces "en la nube" enviarían el texto fuera. */
  let voices = [], last = '';
  function load() { try { voices = root.speechSynthesis.getVoices().filter((v) => v.localService !== false && /^es/i.test(v.lang)); } catch (e) { voices = []; } }
  if (root.speechSynthesis) { load(); try { root.speechSynthesis.addEventListener('voiceschanged', load); } catch (e) { root.speechSynthesis.onvoiceschanged = load; } }
  const pick = () => voices.find((v) => v.voiceURI === set().voiceURI) || voices.find((v) => /es[-_]ES/i.test(v.lang) && /m[oó]nica|marisol|helena|laura|elvira/i.test(v.name)) || voices.find((v) => /es[-_]ES/i.test(v.lang)) || voices[0];
  const spoken = (t) => t.replace(/<[^>]+>/g, '').replace(/(\d+)\s*×\s*(\d+)/g, '$1 por $2').replace(/×\s*\?/g, 'por cuánto').replace(/×/g, 'por').replace(/−/g, 'menos').replace(/\+/g, 'más').replace(/(\d)\s*:\s*(\d)/g, '$1 entre $2').replace(/=\s*\?/g, '').replace(/=/g, 'igual a').replace(/[«»]/g, '');
  function speak(t, force) {
    last = t || last; const s = root.speechSynthesis;
    if (!s || !last || (!set().voice && !force)) return false;
    if (!voices.length) load(); const v = pick(); if (!v) return false;
    try { s.cancel(); const u = new SpeechSynthesisUtterance(spoken(last)); u.voice = v; u.lang = v.lang; u.rate = set().rate || 0.95; u.pitch = 1.05; s.speak(u); return true; } catch (e) { return false; }
  }
  const hush = () => { try { root.speechSynthesis.cancel(); } catch (e) {} };
  AQ.audio = { sfx, FX, speak, hush, spoken, voices: () => voices, repeat: () => speak(last, true), musicPlay, musicStop };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
