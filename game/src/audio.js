// Tiny synthesized sound: scan pings and discovery chimes from oscillators, no audio files.
let audioContext = null;

function tone(freq, seconds, type, gainValue) {
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + seconds);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + seconds);
  } catch (err) {
    // Sound is decoration; a browser that refuses it still plays the game.
  }
}

export function playScanPing() { tone(880, 0.18, 'sine', 0.06); }
export function playDiscoveryChime() { tone(660, 0.25, 'triangle', 0.07); setTimeout(() => tone(990, 0.3, 'triangle', 0.06), 120); }
export function playSampleClink() { tone(1240, 0.12, 'square', 0.03); }
