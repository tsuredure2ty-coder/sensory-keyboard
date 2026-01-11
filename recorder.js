let recording = [];
let startTime = 0;
let isRecording = false;
let isPlaying = false;

function startRecording() {
    recording = [];
    startTime = Date.now();
    isRecording = true;
    console.log("Recording started...");
}

function stopRecording() {
    isRecording = false;
    console.log("Recording stopped. Total events:", recording.length);
}

function recordEvent(event) {
    if (!isRecording) return;
    recording.push({
        ...event,
        time: Date.now() - startTime
    });
}

function playRecording(onStartNote, onStopNote, onTriggerVisual) {
    if (isPlaying || recording.length === 0) return;
    isPlaying = true;
    console.log("Playback started...");

    recording.forEach(event => {
        setTimeout(() => {
            if (event.type === 'keydown') {
                onStartNote(event.code, event.freq);
                onTriggerVisual(event.code, event.freq);
            } else if (event.type === 'keyup') {
                onStopNote(event.code);
            }
        }, event.time);
    });

    const lastEventTime = recording[recording.length - 1].time;
    setTimeout(() => {
        isPlaying = false;
        console.log("Playback finished.");
        if (typeof setMode === 'function') setMode('play');
    }, lastEventTime + 500);
}

function getRecording() {
    return recording;
}

function downloadRecording() {
    if (recording.length === 0) {
        console.warn("No recording to download.");
        return;
    }
    const data = JSON.stringify(recording, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance_${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    console.log("Recording downloaded.");
}

function uploadRecording(callback) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (Array.isArray(data)) {
                    recording = data;
                    console.log("Recording loaded. Total events:", recording.length);
                    if (callback) callback();
                } else {
                    console.error("Invalid recording format.");
                }
            } catch (err) {
                console.error("Error parsing JSON:", err);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}
