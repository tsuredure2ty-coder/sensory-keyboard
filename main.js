const MODES = {
    STANDBY: 'standby',
    PLAY: 'play',
    RECORD: 'record',
    PLAYBACK: 'playback'
};

let currentMode = MODES.STANDBY;
const modeIndicator = document.getElementById('mode-indicator');

function setMode(mode) {
    currentMode = mode;
    modeIndicator.textContent = mode.toUpperCase();
    modeIndicator.className = mode;

    if (mode === MODES.STANDBY) {
        document.body.classList.remove('active');
    } else {
        document.body.classList.add('active');
    }
}

// Click to initialize AudioContext
window.addEventListener('click', () => {
    if (currentMode === MODES.STANDBY) {
        initAudio();
        setMode(MODES.PLAY);
    }
}, { once: true });

// Keyboard Handling
const MODIFIER_KEYS = ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'CapsLock', 'Tab'];

window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (MODIFIER_KEYS.includes(e.code)) return;

    // Emergency Exit / Mode Switch
    if (e.key === 'Escape') {
        if (currentMode === MODES.RECORD) stopRecording();
        stopAllNotes();
        setMode(MODES.STANDBY);
        return;
    }

    // Recording, Playback, Save, and Load Triggers
    if (currentMode === MODES.PLAY) {
        if (e.code === 'KeyR') {
            setMode(MODES.RECORD);
            startRecording();
            return;
        }
        if (e.code === 'KeyP') {
            setMode(MODES.PLAYBACK);
            playRecording(startNote, stopNote, triggerVisual);
            return;
        }
        if (e.code === 'KeyS') {
            downloadRecording();
            return;
        }
        if (e.code === 'KeyL') {
            uploadRecording(() => {
                // Flash success or just log
                console.log("Load trigger callback");
            });
            return;
        }
    } else if (currentMode === MODES.RECORD && e.code === 'KeyR') {
        stopRecording();
        setMode(MODES.PLAY);
        return;
    }

    if (e.code === 'Space') {
        if (currentMode === MODES.STANDBY) {
            setMode(MODES.PLAY);
        } else if (currentMode === MODES.PLAY || currentMode === MODES.RECORD) {
            // SPACE triggers explosion
            const freq = 0;
            startNote(e.code, freq);
            triggerVisual(e.code, freq);
            if (currentMode === MODES.RECORD) recordEvent({ type: 'keydown', code: e.code, freq });
        }
        e.preventDefault();
        return;
    }

    // Capture Keys in non-standby modes
    if (currentMode === MODES.PLAY || currentMode === MODES.RECORD) {
        e.preventDefault(); // Suppress normal input

        // Trigger Sound & Visual
        const frequency = keyToFrequency(e.code);
        if (frequency) {
            startNote(e.code, frequency);
            triggerVisual(e.code, frequency);
            if (currentMode === MODES.RECORD) {
                recordEvent({ type: 'keydown', code: e.code, freq: frequency });
            }
        }
    }
});

window.addEventListener('keyup', (e) => {
    if (currentMode === MODES.PLAY || currentMode === MODES.RECORD) {
        stopNote(e.code);
        if (currentMode === MODES.RECORD) {
            recordEvent({ type: 'keyup', code: e.code });
        }
    }
});

// Window Blur Safety
window.addEventListener('blur', () => {
    stopAllNotes();
});
