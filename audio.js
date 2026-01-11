let audioCtx = null;
const activeOscillators = new Map();

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

const KEY_MAP = {
    // 1-8: Sub Bass
    'Digit1': 65.41, 'Digit2': 73.42, 'Digit3': 82.41, 'Digit4': 87.31, 'Digit5': 98.00, 'Digit6': 110.00, 'Digit7': 123.47, 'Digit8': 130.81,
    // Q-I: Pluck Lead
    'KeyQ': 523.25, 'KeyW': 587.33, 'KeyE': 659.25, 'KeyR': 698.46, 'KeyT': 783.99, 'KeyY': 880.00, 'KeyU': 987.77, 'KeyI': 1046.50,
    // A-K: Ambient Pad
    'KeyA': 261.63, 'KeyS': 293.66, 'KeyD': 329.63, 'KeyF': 349.23, 'KeyG': 392.00, 'KeyH': 440.00, 'KeyJ': 493.88, 'KeyK': 523.25,
};

function keyToFrequency(code) {
    // If not in map, generate a deterministic frequency based on string hash
    if (KEY_MAP[code]) return KEY_MAP[code];

    let hash = 0;
    for (let i = 0; i < code.length; i++) {
        hash = code.charCodeAt(i) + ((hash << 5) - hash);
    }
    return 200 + (Math.abs(hash) % 800);
}

function startNote(key, freq) {
    if (!audioCtx) return;

    // Special: SPACE = Confetti Explosion
    if (key === 'Space') return playExplosion();

    // Percussion
    if (key === 'KeyZ') return playKick();
    if (key === 'KeyX') return playSnare();
    if (key === 'KeyC') return playHiHat(0.05);
    if (key === 'KeyV') return playHiHat(0.3);
    if (key === 'KeyB') return playClap();
    if (key === 'KeyN') return playTom(100);
    if (key === 'KeyM') return playTom(200);

    // DJ Scratches (now on O, P for layout)
    if (key === 'KeyO') return playScratch(1);
    if (key === 'KeyP') return playScratch(1.5);

    if (activeOscillators.has(key)) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    // Sound Design based on Row
    if (key.startsWith('Digit')) {
        // Sub Bass: Triangle wave + Lowpass
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1);
    } else if (['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'].includes(key)) {
        // Pluck Lead: Sawtooth + Fast Decay
        osc.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, audioCtx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(500, audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    } else {
        // Ambient Pad: Sine + Slow Attack
        osc.type = 'sine';
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.5);
    }

    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    activeOscillators.set(key, { osc, gain, type: key.startsWith('Digit') ? 'bass' : (['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'].includes(key) ? 'pluck' : 'pad') });
}

function stopNote(key) {
    const note = activeOscillators.get(key);
    if (note) {
        const { osc, gain, type } = note;
        const releaseTime = type === 'pad' ? 1.0 : 0.2;
        gain.gain.cancelScheduledValues(audioCtx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + releaseTime);
        setTimeout(() => { try { osc.stop(); osc.disconnect(); } catch (e) { } }, releaseTime * 1000);
        activeOscillators.delete(key);
    }
}

function stopAllNotes() {
    activeOscillators.forEach((val, key) => stopNote(key));
}

// Drum & Percussion & SFX
function playExplosion() {
    initAudio();
    const now = audioCtx.currentTime;

    // Low Boom
    const osc = audioCtx.createOscillator();
    const g1 = audioCtx.createGain();
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 2);
    g1.gain.setValueAtTime(1, now);
    g1.gain.exponentialRampToValueAtTime(0.01, now + 2);
    osc.connect(g1); g1.connect(audioCtx.destination);
    osc.start(); osc.stop(now + 2);

    // Sparkling Noise (Confetti)
    const noise = audioCtx.createBufferSource();
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.5, now);
    g2.gain.exponentialRampToValueAtTime(0.01, now + 1.5);
    noise.connect(g2); g2.connect(audioCtx.destination);
    noise.start(); noise.stop(now + 2);
}

function playKick() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    gain.gain.setValueAtTime(1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.5);
}

function playSnare() {
    initAudio();
    const noise = audioCtx.createBufferSource();
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(1, audioCtx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
    noise.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(audioCtx.destination);
    noise.start(); noise.stop(audioCtx.currentTime + 0.2);
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.frequency.setValueAtTime(250, audioCtx.currentTime);
    oscGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(oscGain); oscGain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.1);
}

function playHiHat(duration) {
    initAudio();
    const noise = audioCtx.createBufferSource();
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * duration, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass'; filter.frequency.value = 7000;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    noise.start(); noise.stop(audioCtx.currentTime + duration);
}

function playClap() {
    initAudio();
    const noise = audioCtx.createBufferSource();
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.3, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = 1200; filter.Q.value = 1;
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.01);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.03);
    gain.gain.linearRampToValueAtTime(0.8, now + 0.04);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    noise.start(); noise.stop(now + 0.3);
}

function playTom(freq) {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq / 2, audioCtx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.7, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.4);
}

function playScratch(rate) {
    initAudio();
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100 * rate, now);
    osc.frequency.linearRampToValueAtTime(400 * rate, now + 0.1);
    osc.frequency.linearRampToValueAtTime(50 * rate, now + 0.2);
    filter.type = 'lowpass'; filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.2); filter.Q.value = 15;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(now + 0.2);
}
