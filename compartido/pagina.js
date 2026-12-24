// Lo que comparten todas las páginas de materias: modo claro/oscuro, sonidos y fondo animado.
// Va al final del <body>. Los botones aparecen dentro de <span id="page-controls"></span>.
// El modo y el sonido elegidos son los mismos que en la página principal.

/* ---- Botones ---- */
const THEME_KEY = 'joulescod_unlp_theme';
const SOUND_KEY = 'joulescod_unlp_sound';
const controlIcons = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
};

function addControl(onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', onClick);
    document.getElementById('page-controls').append(button);
    return button;
}

function updateControl(button, icon, label) {
    button.innerHTML = controlIcons[icon];
    button.title = label;
    button.setAttribute('aria-label', label);
}

function readSetting(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* sin almacenamiento */ }
}

/* ---- Modo claro / oscuro ---- */
function setTheme(theme) {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    updateControl(themeButton, theme === 'light' ? 'moon' : 'sun', theme === 'light' ? 'Pasar a modo oscuro' : 'Pasar a modo claro');
}

const themeButton = addControl(() => {
    const theme = document.documentElement.classList.contains('light') ? 'dark' : 'light';
    setTheme(theme);
    saveSetting(THEME_KEY, theme);
});

/* ---- Sonidos ---- */
const SOUND_VOLUME = 0.06; // volumen general, de 0 a 1
// Cada sonido es una lista de notas: [frecuencia, duración en segundos, fuerza de 0 a 1, retraso]
const sounds = {
    // Tarjetas grandes: carpeta de GitHub y módulos
    cardHover: [[294, 0.16, 0.35, 0]],
    cardPress: [[294, 0.35, 0.8, 0], [440, 0.45, 0.5, 0.08]],
    // Links dentro de la reseña
    readmeHover: [[392, 0.14, 0.3, 0]],
    readmePress: [[392, 0.35, 0.8, 0]],
    // Resto de los botones
    generalHover: [[262, 0.14, 0.3, 0]],
    generalPress: [[330, 0.35, 0.8, 0]]
};
let soundOn = readSetting(SOUND_KEY) !== 'off';
let audioContext = null;
let lastHovered = null;

// Los navegadores solo permiten audio después del primer clic o tecla
function unlockAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!soundOn || !AudioContextClass) return;
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === 'suspended') audioContext.resume();
}

function playNotes(notes) {
    if (!soundOn || !audioContext) return;
    notes.forEach(([frequency, duration, strength, delay]) => {
        const start = audioContext.currentTime + delay;
        const oscillator = audioContext.createOscillator();
        const softener = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        softener.type = 'lowpass';
        softener.frequency.value = 800;
        // Entra de a poco, sin golpe, y se desvanece
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(SOUND_VOLUME * strength, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(softener).connect(gain).connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
    });
}

function soundZone(el) {
    if (el.closest('#readme-content')) return 'readme';
    if (el.matches('a.bg-cyberCard')) return 'card';
    return 'general';
}

function setSound(isOn) {
    soundOn = isOn;
    updateControl(soundButton, isOn ? 'soundOn' : 'soundOff', isOn ? 'Silenciar sonidos' : 'Activar sonidos');
}

// Mientras se desplaza la página no suena lo que pasa por debajo del cursor
let lastScroll = -1000;
let lastHoverSound = -1000;
document.addEventListener('scroll', () => { lastScroll = performance.now(); }, { capture: true, passive: true });

// Al pasar por encima (solo con mouse; en pantallas táctiles no aplica)
document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('a, button');
    const isScrolling = performance.now() - lastScroll < 150;
    const isReady = audioContext && audioContext.state === 'running';
    // Al cruzar varios botones rápido no se amontonan los sonidos
    const isTooSoon = performance.now() - lastHoverSound < 120;
    if (el && el !== lastHovered && !isScrolling && !isTooSoon && isReady) {
        lastHoverSound = performance.now();
        playNotes(sounds[`${soundZone(el)}Hover`]);
    }
    lastHovered = el;
});

['pointerdown', 'keydown'].forEach(type => document.addEventListener(type, unlockAudio, true));

// Al presionar (mouse, táctil o teclado)
document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el) return;
    unlockAudio();
    playNotes(sounds[`${soundZone(el)}Press`]);
}, true);

const soundButton = addControl(() => {
    setSound(!soundOn);
    saveSetting(SOUND_KEY, soundOn ? 'on' : 'off');
    if (soundOn) {
        unlockAudio();
        playNotes(sounds.generalPress);
    }
});

function applySettings() {
    setTheme(readSetting(THEME_KEY) === 'light' ? 'light' : 'dark');
    setSound(readSetting(SOUND_KEY) !== 'off');
}
applySettings();
// Al volver con la flecha del navegador, por si se cambió algo en otra página
window.addEventListener('pageshow', (e) => { if (e.persisted) applySettings(); });

/* ---- Fondo: cuadrillé con agua. Clic = onda; arrastrar = estela y dos carpas que siguen el mouse ---- */
(() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'fondo';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    const CELL = 32;          // tamaño del cuadrillé
    const STEP = 12;          // cada cuántos píxeles se curva una línea
    const REACH = 34;         // ancho de la zona que mueve cada onda
    const MAX_RIPPLES = 26;
    const AMBIENT_MS = 1800;  // cada cuánto cae una gota sola
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const koiBody = new Path2D('M105.6 226.6C106.1 223.4 107.5 215.4 109.0 207.5C110.5 199.6 113.0 188.8 114.6 179.4C116.1 170.1 117.4 160.8 118.4 151.6C119.4 142.4 120.0 132.2 120.5 124.0C121.0 115.8 121.3 109.2 121.3 102.6C121.3 96.0 121.1 90.2 120.6 84.4C120.2 78.6 119.5 72.8 118.8 67.9C118.2 62.9 117.5 58.6 116.6 54.7C115.7 50.9 114.6 47.6 113.5 44.9C112.3 42.2 111.1 40.3 109.6 38.7C108.2 37.2 106.5 36.4 104.9 35.6C103.3 34.8 101.7 34.1 100.0 34.0C98.3 33.9 96.6 34.2 94.9 34.7C93.2 35.2 91.4 35.7 89.7 36.9C88.0 38.2 86.4 39.8 84.8 42.3C83.2 44.7 81.4 47.8 79.9 51.6C78.4 55.5 76.9 60.1 75.7 65.4C74.5 70.7 73.3 77.1 72.7 83.5C72.1 89.9 71.6 96.3 72.1 103.8C72.6 111.3 73.8 120.0 75.7 128.5C77.6 136.9 80.9 145.8 83.5 154.5C86.0 163.2 89.1 171.8 91.0 180.4C92.9 189.1 94.5 198.7 95.1 206.2C95.7 213.7 94.5 222.2 94.4 225.4Z');
    const koiFins = new Path2D('M118.0 79.7Q139.6 92.8 163.4 87.1C162.8 88.7 161.6 93.6 160.1 96.5C158.7 99.4 156.8 102.1 154.7 104.4C152.6 106.7 150.1 108.7 147.6 110.1C145.0 111.5 142.2 112.5 139.5 113.0C136.8 113.4 133.9 113.3 131.4 112.7C128.9 112.1 125.6 109.8 124.5 109.2Q117.3 100.5 118.4 88.9M118.0 133.7Q127.8 142.5 139.6 144.1C139.3 144.7 138.5 146.7 137.8 147.8C137.0 148.9 136.1 149.9 135.2 150.8C134.3 151.6 133.2 152.4 132.1 152.9C131.0 153.5 129.8 153.8 128.7 154.0C127.5 154.2 126.4 154.3 125.3 154.1C124.2 153.9 122.6 153.2 122.1 153.0Q118.1 147.9 117.5 140.6M75.5 78.5Q53.4 90.7 29.9 83.9C30.3 85.5 31.4 90.6 32.7 93.6C34.0 96.5 35.7 99.4 37.7 101.8C39.7 104.2 42.1 106.4 44.6 107.9C47.1 109.5 49.9 110.7 52.6 111.3C55.2 111.9 58.1 112.0 60.6 111.5C63.2 111.1 66.6 109.0 67.8 108.5Q75.3 100.2 74.8 88.5M80.4 137.9Q72.7 148.6 61.6 152.8C62.0 153.3 63.2 155.0 64.1 155.9C65.1 156.8 66.2 157.7 67.3 158.3C68.4 158.9 69.6 159.4 70.8 159.7C72.0 159.9 73.2 160.1 74.4 160.0C75.5 159.9 76.7 159.7 77.7 159.2C78.7 158.8 80.1 157.8 80.5 157.5Q83.4 151.6 82.3 144.4');
    const koiTail = new Path2D('M94.4 225.4Q71.3 247.4 52.4 265.4C54.1 265.4 59.0 265.7 62.1 265.6C65.1 265.5 68.1 265.1 70.9 264.7C73.7 264.2 76.3 263.5 78.8 262.8C81.3 262.2 83.6 261.3 85.7 260.5C87.9 259.7 89.8 258.7 91.7 257.9C93.5 257.2 95.1 255.8 96.7 256.0C98.2 256.1 99.5 257.8 101.1 259.0C102.7 260.1 104.4 261.5 106.3 262.8C108.2 264.0 110.3 265.4 112.6 266.6C114.8 267.8 117.3 269.0 119.9 270.1C122.5 271.2 125.3 272.2 128.3 273.0C131.2 273.8 136.1 274.6 137.7 274.9Q123.2 253.2 105.6 226.6');

    let width = 0, height = 0, colors = {};
    let ripples = [], koi = [];
    let pointer = null;       // { x, y, lastX, lastY, moved } mientras se mantiene presionado el fondo
    let running = false, lastTime = 0;

    function readColors() {
        const style = getComputedStyle(document.documentElement);
        ['grid', 'ring', 'koi-1', 'koi-2'].forEach(name => {
            colors[name] = `rgb(${style.getPropertyValue(`--${name}`).trim()})`;
        });
    }

    function resize() {
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        draw();
    }

    // size: hasta dónde llega; force: cuántos píxeles mueve el cuadrillé
    function addRipple(x, y, size, force) {
        if (reducedMotion.matches) return;
        if (ripples.length >= MAX_RIPPLES) ripples.shift();
        ripples.push({ x, y, size, force, age: 0, life: size / 75 });
        start();
    }

    /* ---- Dibujo ---- */
    function gridLine(vertical, position) {
        const length = vertical ? height : width;
        const near = ripples.filter(r => Math.abs((vertical ? r.x : r.y) - position) < r.radius + REACH);
        if (!near.length) {
            ctx.moveTo(vertical ? position : 0, vertical ? 0 : position);
            ctx.lineTo(vertical ? position : length, vertical ? length : position);
            return;
        }
        for (let along = 0; along <= length + STEP; along += STEP) {
            let x = vertical ? position : along, y = vertical ? along : position;
            const px = x, py = y;
            for (const r of near) {
                const dx = px - r.x, dy = py - r.y;
                const distance = Math.hypot(dx, dy) || 1;
                const offset = distance - r.radius;
                if (offset > REACH || offset < -REACH) continue;
                const push = r.force * r.fade * Math.sin(offset / REACH * Math.PI) * Math.min(1, distance / 20);
                x += dx / distance * push;
                y += dy / distance * push;
            }
            if (along === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
    }

    function drawKoi(fish, time) {
        const swim = Math.sin(time * 9 + fish.phase);
        ctx.save();
        ctx.globalAlpha = fish.alpha;
        ctx.fillStyle = colors[fish.color];
        ctx.translate(fish.x, fish.y);
        ctx.rotate(fish.angle + Math.PI / 2 + swim * 0.07);
        ctx.scale(fish.scale, fish.scale);
        ctx.translate(-100, -60);
        ctx.fill(koiBody);
        ctx.globalAlpha = fish.alpha * 0.6;
        ctx.fill(koiFins);
        ctx.translate(100, 222);
        ctx.rotate(-swim * 0.32);
        ctx.translate(-100, -222);
        ctx.fill(koiTail);
        ctx.restore();
    }

    function draw(time = 0) {
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1;
        ctx.strokeStyle = colors.grid;
        ctx.beginPath();
        for (let x = 0.5; x < width; x += CELL) gridLine(true, x);
        for (let y = 0.5; y < height; y += CELL) gridLine(false, y);
        ctx.stroke();

        ctx.strokeStyle = colors.ring;
        ctx.lineWidth = 1.5;
        ripples.forEach(r => {
            [0, 16, 34].forEach((gap, i) => {
                if (r.radius <= gap) return;
                ctx.globalAlpha = r.fade * (1 - i * 0.28);
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.radius - gap, 0, Math.PI * 2);
                ctx.stroke();
            });
        });
        ctx.globalAlpha = 1;
        koi.forEach(fish => drawKoi(fish, time));
    }

    /* ---- Movimiento ---- */
    function moveKoi(dt) {
        koi.forEach((fish, i) => {
            let speed = 240;
            if (!fish.leaving) {
                // La primera sigue al mouse; la segunda, a la cola de la primera
                const lead = koi[0];
                const goal = i === 0 ? pointer : {
                    x: lead.x - Math.cos(lead.angle) * 62 - Math.sin(lead.angle) * 26,
                    y: lead.y - Math.sin(lead.angle) * 62 + Math.cos(lead.angle) * 26
                };
                const dx = goal.x - fish.x, dy = goal.y - fish.y;
                const distance = Math.hypot(dx, dy);
                speed = Math.min(distance * 5, 1100);
                if (distance > 10) {
                    const turn = Math.atan2(dy, dx) - fish.angle;
                    fish.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 8);
                }
            }
            fish.x += Math.cos(fish.angle) * speed * dt;
            fish.y += Math.sin(fish.angle) * speed * dt;
            fish.alpha = fish.leaving ? fish.alpha - dt / 1.6 : Math.min(1, fish.alpha + dt * 4);
        });
        koi = koi.filter(fish => fish.alpha > 0);
    }

    function frame(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        ripples.forEach(r => {
            r.age += dt;
            const progress = Math.min(1, r.age / r.life);
            r.radius = r.size * (1 - (1 - progress) ** 1.6);
            r.fade = (1 - progress) ** 1.3;
        });
        ripples = ripples.filter(r => r.age < r.life);
        moveKoi(dt);
        draw(now / 1000);
        if (ripples.length || koi.length) requestAnimationFrame(frame);
        else running = false;
    }

    function start() {
        ripples.forEach(r => { r.radius ??= 0; r.fade ??= 1; });
        if (running) return;
        running = true;
        lastTime = performance.now();
        requestAnimationFrame(frame);
    }

    /* ---- Mouse y dedo ---- */
    const isBackground = (el) => el instanceof Element && !el.closest('a, button, input, label, dialog, .bg-cyberCard');

    document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || !isBackground(e.target) || reducedMotion.matches) return;
        if (e.clientX >= document.documentElement.clientWidth) return; // barra de desplazamiento
        addRipple(e.clientX, e.clientY, 190, 9);
        setTimeout(() => addRipple(e.clientX, e.clientY, 120, 5), 170);
        if (e.pointerType !== 'mouse') return;
        pointer = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, following: false };
        document.documentElement.classList.add('jugando-fondo');
    });

    document.addEventListener('pointermove', (e) => {
        if (!pointer) return;
        if (!(e.buttons & 1)) return release();
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        const dx = pointer.x - pointer.lastX, dy = pointer.y - pointer.lastY;
        if (Math.hypot(dx, dy) < 48) return;
        if (!pointer.following) {
            pointer.following = true;
            const angle = Math.atan2(dy, dx);
            const newKoi = (color, scale, back) => ({
                color, scale, angle, alpha: 0, phase: back, leaving: false,
                x: pointer.lastX - Math.cos(angle) * back, y: pointer.lastY - Math.sin(angle) * back
            });
            koi = [newKoi('koi-1', 0.4, 0), newKoi('koi-2', 0.28, 50)];
        }
        pointer.lastX = pointer.x;
        pointer.lastY = pointer.y;
        addRipple(pointer.x, pointer.y, 75, 5);
    });

    function release() {
        if (!pointer) return;
        pointer = null;
        koi.forEach(fish => { fish.leaving = true; });
        document.documentElement.classList.remove('jugando-fondo');
    }
    ['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, release));
    window.addEventListener('blur', release);

    /* ---- Gotas solas, sobre todo a los costados, donde se ve el fondo ---- */
    setInterval(() => {
        if (document.hidden || (width < 1000 && Math.random() < 0.6)) return; // menos gotas en el celular
        const margin = (width - 896) / 2;
        const x = margin > 60 ? (Math.random() < 0.5 ? 0 : width - margin) + Math.random() * margin : Math.random() * width;
        addRipple(x, Math.random() * height, 100 + Math.random() * 50, 5);
    }, AMBIENT_MS);

    // Al cambiar de modo, se vuelven a leer los colores
    new MutationObserver(() => { readColors(); if (!running) draw(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', resize);
    readColors();
    resize();
})();
