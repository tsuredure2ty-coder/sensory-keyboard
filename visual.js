const canvas = document.getElementById('visual-canvas');
const ctx = canvas.getContext('2d');

let width, height;
const ripples = [];

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}

window.addEventListener('resize', resize);
resize();

const particles = [];

function triggerVisual(key, freq) {
    // Frequency-to-Hue: Low (60Hz, Red/0) -> High (1000Hz+, Blue/240)
    // Using log scale for more natural distribution
    const minFreq = 60;
    const maxFreq = 1200;
    const logMin = Math.log(minFreq);
    const logMax = Math.log(maxFreq);
    const logFreq = Math.log(Math.max(minFreq, Math.min(maxFreq, freq || 440)));
    const hue = ((logFreq - logMin) / (logMax - logMin)) * 240; // 0 to 240 (Red to Blue)

    let type = 'circle';
    let sizeMultiplier = 1;

    // Spatial Mapping: 
    // Y-axis = Frequency (Low: Bottom, High: Top)
    // X-axis = Keyboard Position (Simulated)
    let visualX = Math.random() * width;
    let visualY = height - ((logFreq - logMin) / (logMax - logMin)) * height;

    // Row-based Types & X-tuning
    if (key === 'Space') {
        return createExplosionVisual();
    } else if (key.startsWith('Digit')) {
        type = 'bass';
        sizeMultiplier = 3;
        visualY = height * 0.9; // Fast bass always bottom
        const num = parseInt(key.replace('Digit', ''));
        visualX = (num / 9) * width;
    } else if (['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'].includes(key)) {
        type = 'pluck';
        sizeMultiplier = 0.8;
        const keys = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'];
        visualX = ((keys.indexOf(key) + 1) / 9) * width;
    } else if (['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'].includes(key)) {
        // Percussions
        if (key === 'KeyZ') { type = 'kick'; visualX = width * 0.5; visualY = height * 0.8; }
        else if (key === 'KeyX') { type = 'snare'; visualX = width * 0.4; }
        else if (key === 'KeyC' || key === 'KeyV') { type = 'hihat'; visualX = width * 0.6; }
        else if (key === 'KeyB') { type = 'clap'; visualX = width * 0.7; }
        else { type = 'tom'; visualX = width * 0.3; }
    } else if (key === 'KeyO' || key === 'KeyP') {
        type = 'scratch';
        visualY = height * 0.5;
        visualX = (key === 'KeyO') ? width * 0.2 : width * 0.8;
    } else {
        // Ambient Pad (ASDF row)
        const keys = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'];
        if (keys.includes(key)) {
            visualX = ((keys.indexOf(key) + 1) / 9) * width;
        }
    }

    ripples.push({
        x: visualX,
        y: visualY,
        r: 0,
        maxR: (200 + Math.random() * 300) * sizeMultiplier,
        hue: hue,
        alpha: 0.8,
        type: type,
        rotation: Math.random() * Math.PI,
        life: 1.0
    });
}

function createExplosionVisual() {
    const count = 100;
    for (let i = 0; i < count; i++) {
        particles.push({
            x: width / 2,
            y: height / 2,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 20 - 5,
            size: Math.random() * 10 + 5,
            hue: Math.random() * 360,
            alpha: 1,
            gravity: 0.2
        });
    }
}

function animate() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(5, 5, 5, 0.25)';
    ctx.fillRect(0, 0, width, height);

    // Additive blending for glow
    ctx.globalCompositeOperation = 'lighter';

    // Update Particles (Explosion)
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha *= 0.96;

        ctx.shadowBlur = 15 * p.alpha;
        ctx.shadowColor = `hsla(${p.hue}, 100%, 60%, ${p.alpha})`;
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);

        if (p.alpha < 0.01) particles.splice(i, 1);
    }

    // Reset shadow for ripples
    ctx.shadowBlur = 0;

    // Update Ripples/Shapes
    for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.r += (r.maxR - r.r) * 0.12;
        r.alpha *= 0.94;
        r.life *= 0.94;

        ctx.save();
        ctx.translate(r.x, r.y);

        const color = `hsla(${r.hue}, 80%, 60%, ${r.alpha})`;
        ctx.strokeStyle = color;
        ctx.shadowBlur = 20 * r.life;
        ctx.shadowColor = color;
        ctx.lineWidth = 3;

        if (r.type === 'bass') {
            ctx.lineWidth = 15 * r.life;
            ctx.beginPath();
            ctx.moveTo(-width, Math.sin(Date.now() * 0.02) * 30);
            ctx.lineTo(width, Math.sin(Date.now() * 0.02) * 30);
            ctx.stroke();
        } else if (r.type === 'pluck') {
            ctx.rotate(r.rotation + Date.now() * 0.01);
            ctx.beginPath();
            for (let j = 0; j < 3; j++) {
                ctx.rotate((Math.PI * 2) / 3);
                ctx.moveTo(0, -r.r * 0.5);
                ctx.lineTo(0, r.r * 0.5);
            }
            ctx.stroke();
        } else if (r.type === 'snare') {
            ctx.rotate(r.rotation);
            ctx.strokeRect(-r.r / 2, -r.r / 2, r.r, r.r);
        } else if (r.type === 'hihat') {
            ctx.beginPath();
            ctx.moveTo(-20, 0); ctx.lineTo(20, 0);
            ctx.moveTo(0, -20); ctx.lineTo(0, 20);
            ctx.stroke();
        } else if (r.type === 'clap') {
            for (let j = 0; j < 12; j++) {
                ctx.rotate(Math.PI / 6);
                ctx.beginPath();
                ctx.moveTo(r.r * 0.4, 0); ctx.lineTo(r.r * 0.8, 0);
                ctx.stroke();
            }
        } else if (r.type === 'scratch') {
            ctx.beginPath();
            ctx.moveTo(-width, 0); ctx.lineTo(width, 0);
            ctx.lineWidth = 10 * r.life;
            ctx.stroke();
        } else if (r.type === 'kick') {
            ctx.beginPath();
            ctx.arc(0, 0, r.r, 0, Math.PI * 2);
            ctx.lineWidth = 10 * r.life;
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, r.r, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();

        if (r.alpha < 0.01) ripples.splice(i, 1);
    }

    requestAnimationFrame(animate);
}

animate();
