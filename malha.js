(function () {
    const canvas = document.getElementById("heroMeshCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let points = [];
    let cols = 0;
    let rows = 0;
    let spacing = 50;
    let time = 0;

    const mouse = {
        x: -9999,
        y: -9999,
        active: false,
        radius: 180,
        strength: 40
    };

    function resizeCanvas() {
        const section = canvas.parentElement;
        width = section.offsetWidth;
        height = section.offsetHeight;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);

        createGrid();
    }

    function createGrid() {
        points = [];
        cols = Math.ceil(width / spacing) + 2;
        rows = Math.ceil(height / spacing) + 2;

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const px = x * spacing - spacing / 2;
                const py = y * spacing - spacing / 2;

                points.push({
                    baseX: px,
                    baseY: py,
                    x: px,
                    y: py,
                    animX: px,
                    animY: py,
                    offsetX: Math.random() * Math.PI * 2,
                    offsetY: Math.random() * Math.PI * 2,
                    amplitudeX: 5 + Math.random() * 6,
                    amplitudeY: 5 + Math.random() * 8,
                    speedX: 0.3 + Math.random() * 0.35,
                    speedY: 0.25 + Math.random() * 0.3,
                    forceX: 0,
                    forceY: 0
                });
            }
        }
    }

    function getIndex(x, y) {
        return y * cols + x;
    }

    function updatePoints(delta) {
        time += delta;

        for (const p of points) {
            p.animX = p.baseX + Math.sin(time * p.speedX + p.offsetX) * p.amplitudeX;
            p.animY = p.baseY + Math.cos(time * p.speedY + p.offsetY) * p.amplitudeY;

            let targetForceX = 0;
            let targetForceY = 0;

            if (mouse.active) {
                const dx = p.animX - mouse.x;
                const dy = p.animY - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < mouse.radius) {
                    const safeDist = Math.max(dist, 0.001);
                    const influence = 1 - dist / mouse.radius;
                    const eased = influence * influence;

                    targetForceX = (dx / safeDist) * mouse.strength * eased;
                    targetForceY = (dy / safeDist) * mouse.strength * eased;
                }
            }

            p.forceX += (targetForceX - p.forceX) * 0.12;
            p.forceY += (targetForceY - p.forceY) * 0.12;

            p.x = p.animX + p.forceX;
            p.y = p.animY + p.forceY;
        }
    }

    function drawMesh() {
        ctx.clearRect(0, 0, width, height);

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const p = points[getIndex(x, y)];
                if (!p) continue;

                if (x < cols - 1) {
                    const right = points[getIndex(x + 1, y)];
                    drawLine(p, right);
                }

                if (y < rows - 1) {
                    const down = points[getIndex(x, y + 1)];
                    drawLine(p, down);
                }

                if (x < cols - 1 && y < rows - 1) {
                    const diag = points[getIndex(x + 1, y + 1)];
                    drawSoftLine(p, diag, 0.04);
                }
            }
        }

        for (const p of points) {
            drawPoint(p);
        }
    }

    function drawLine(a, b) {
        const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gradient.addColorStop(0, "rgba(0, 229, 255, 0.34)");
        gradient.addColorStop(1, "rgba(168, 85, 247, 0.30)");

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.4;
        ctx.stroke();
    }

    function drawSoftLine(a, b, alpha) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(alpha, 0.10)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
    }

    function drawPoint(p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 229, 255, 0.55)";
        ctx.fill();
    }

    function updateMousePosition(event) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
        mouse.active = true;
    }

    canvas.addEventListener("mousemove", updateMousePosition);

    canvas.addEventListener("mouseenter", function (event) {
        updateMousePosition(event);
        mouse.active = true;
    });

    canvas.addEventListener("mouseleave", function () {
        mouse.active = false;
        mouse.x = -9999;
        mouse.y = -9999;
    });

    let lastTime = 0;

    function animate(now) {
        const current = now * 0.001;
        const delta = Math.min(current - lastTime, 0.033);
        lastTime = current;

        updatePoints(delta * 2.2);
        drawMesh();
        requestAnimationFrame(animate);
    }

    resizeCanvas();
    requestAnimationFrame(animate);

    window.addEventListener("resize", resizeCanvas);
})();