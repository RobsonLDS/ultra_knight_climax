(function () {
    const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const STORAGE_KEY = "ultraknight-mouse-effects";

    if (REDUCED_MOTION) {
        return;
    }

    let effectsEnabled = localStorage.getItem(STORAGE_KEY) !== "false";

    const COLORS = ["#00e5ff", "#3b82f6", "#a855f7", "#d946ef", "#7c3aed"];
    const MAX_TRAIL = 120;
    const MAX_FIREWORK = 200;

    const canvas = document.createElement("canvas");
    canvas.id = "mouse-effects-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    const pointer = {
        x: -9999,
        y: -9999,
        smoothX: -9999,
        smoothY: -9999,
        active: false
    };

    const trailParticles = [];
    const fireworkParticles = [];
    let lastTrailX = -9999;
    let lastTrailY = -9999;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pickColor() {
        return COLORS[Math.floor(Math.random() * COLORS.length)];
    }

    function hexToRgb(hex) {
        const value = hex.replace("#", "");
        const bigint = parseInt(value, 16);
        return {
            r: (bigint >> 16) & 255,
            g: (bigint >> 8) & 255,
            b: bigint & 255
        };
    }

    function clearEffects() {
        trailParticles.length = 0;
        fireworkParticles.length = 0;
        ctx.clearRect(0, 0, width, height);
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
        pointer.smoothX = -9999;
        pointer.smoothY = -9999;
        lastTrailX = -9999;
        lastTrailY = -9999;
    }

    function setCanvasVisible(visible) {
        canvas.style.display = visible ? "" : "none";
    }

    function applyEnabledState(enabled) {
        effectsEnabled = enabled;
        localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
        setCanvasVisible(enabled);
        if (!enabled) {
            clearEffects();
        }
        const switchEl = document.getElementById("mouseEffectsSwitcher");
        if (switchEl) {
            switchEl.checked = enabled;
        }
        updateToggleLabels();
    }

    function getCurrentLanguage() {
        const languageSwitcher = document.getElementById("languageSwitcher");
        if (languageSwitcher) {
            return languageSwitcher.value;
        }
        return localStorage.getItem("language") || "pt";
    }

    function updateToggleLabels() {
        const switchEl = document.getElementById("mouseEffectsSwitcher");
        const toggle = document.querySelector(".mouse-effects-toggle");
        if (!switchEl || typeof translations === "undefined") {
            return;
        }

        const texts = translations[getCurrentLanguage()]?.home?.mouseEffects;
        if (!texts) {
            return;
        }

        switchEl.setAttribute("aria-label", texts.label);
        if (toggle) {
            toggle.setAttribute("title", effectsEnabled ? texts.on : texts.off);
        }
    }

    function initToggle() {
        const switchEl = document.getElementById("mouseEffectsSwitcher");
        if (!switchEl) {
            return;
        }

        switchEl.checked = effectsEnabled;
        updateToggleLabels();

        switchEl.addEventListener("change", function () {
            applyEnabledState(this.checked);
        });

        const languageSwitcher = document.getElementById("languageSwitcher");
        if (languageSwitcher) {
            languageSwitcher.addEventListener("change", updateToggleLabels);
        }
    }

    function spawnTrailParticle(x, y) {
        if (trailParticles.length >= MAX_TRAIL) {
            trailParticles.shift();
        }

        trailParticles.push({
            x: x + (Math.random() - 0.5) * 6,
            y: y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            life: 1,
            decay: 0.025 + Math.random() * 0.02,
            size: 1.5 + Math.random() * 2.5,
            color: pickColor()
        });
    }

    function spawnFirework(x, y) {
        const burstCount = 48 + Math.floor(Math.random() * 24);

        for (let i = 0; i < burstCount; i++) {
            if (fireworkParticles.length >= MAX_FIREWORK) {
                fireworkParticles.shift();
            }

            const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
            const speed = 2.5 + Math.random() * 5.5;
            const color = pickColor();

            fireworkParticles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.01 + Math.random() * 0.012,
                size: 2 + Math.random() * 2.5,
                color,
                gravity: 0.04 + Math.random() * 0.03,
                friction: 0.98
            });
        }
    }

    function updatePointer(clientX, clientY) {
        if (!effectsEnabled) {
            return;
        }

        pointer.x = clientX;
        pointer.y = clientY;
        pointer.active = true;

        const dist = Math.hypot(clientX - lastTrailX, clientY - lastTrailY);
        if (dist > 8) {
            const steps = Math.min(Math.floor(dist / 6), 4);
            for (let i = 0; i <= steps; i++) {
                const t = steps === 0 ? 1 : i / steps;
                const px = lastTrailX + (clientX - lastTrailX) * t;
                const py = lastTrailY + (clientY - lastTrailY) * t;
                spawnTrailParticle(px, py);
            }
            lastTrailX = clientX;
            lastTrailY = clientY;
        }
    }

    function drawGlow(x, y) {
        const outer = ctx.createRadialGradient(x, y, 0, x, y, 140);
        outer.addColorStop(0, "rgba(0, 229, 255, 0.22)");
        outer.addColorStop(0.35, "rgba(168, 85, 247, 0.14)");
        outer.addColorStop(0.7, "rgba(217, 70, 239, 0.06)");
        outer.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.beginPath();
        ctx.arc(x, y, 140, 0, Math.PI * 2);
        ctx.fillStyle = outer;
        ctx.fill();

        const inner = ctx.createRadialGradient(x, y, 0, x, y, 36);
        inner.addColorStop(0, "rgba(0, 229, 255, 0.35)");
        inner.addColorStop(0.5, "rgba(168, 85, 247, 0.18)");
        inner.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.beginPath();
        ctx.arc(x, y, 36, 0, Math.PI * 2);
        ctx.fillStyle = inner;
        ctx.fill();
    }

    function drawParticle(particle) {
        const rgb = hexToRgb(particle.color);
        const alpha = particle.life;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * particle.life * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha * 0.25})`;
        ctx.fill();
    }

    function updateTrailParticles() {
        for (let i = trailParticles.length - 1; i >= 0; i--) {
            const p = trailParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                trailParticles.splice(i, 1);
            }
        }
    }

    function updateFireworkParticles() {
        for (let i = fireworkParticles.length - 1; i >= 0; i--) {
            const p = fireworkParticles[i];
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                fireworkParticles.splice(i, 1);
            }
        }
    }

    function animate() {
        if (!effectsEnabled) {
            requestAnimationFrame(animate);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;

        if (pointer.active) {
            drawGlow(pointer.smoothX, pointer.smoothY);
        }

        updateTrailParticles();
        updateFireworkParticles();

        for (const particle of trailParticles) {
            drawParticle(particle);
        }

        for (const particle of fireworkParticles) {
            drawParticle(particle);
        }

        requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);

    document.addEventListener("mousemove", function (event) {
        updatePointer(event.clientX, event.clientY);
    });

    document.addEventListener("mouseenter", function () {
        if (effectsEnabled) {
            pointer.active = true;
        }
    }, true);

    document.addEventListener("mouseleave", function () {
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
    });

    document.addEventListener("click", function (event) {
        if (!effectsEnabled || event.button !== 0) {
            return;
        }
        spawnFirework(event.clientX, event.clientY);
    });

    setCanvasVisible(effectsEnabled);
    resize();
    requestAnimationFrame(animate);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initToggle);
    } else {
        initToggle();
    }
})();
