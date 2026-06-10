(function () {
    const PAGE_TRANSITION_MS = 1500;
    const PAGE_REVEAL_MS = 2300;
    const ENTRY_HOLD_MS = 700;
    const CIRCLE_COUNT = 36;
    const MAX_CIRCLE_DELAY_MS = 260;
    let isTransitioning = false;
    let overlay = null;
    const TRANSITION_PAGES = new Set([
        "index.html",
        "profissional.html",
        "independente.html",
        "formacao.html",
        "vrchat.html",
        "privacy-security-principles.html",
        "termos-de-uso.html",
        "politica-de-privacidade.html",
        "politica-de-cookies.html"
    ]);
    const PAGE_SUBTITLE = {
        "index.html": "Home",
        "profissional.html": "Services",
        "independente.html": "Games",
        "formacao.html": "Assets",
        "vrchat.html": "VRChat",
        "privacy-security-principles.html": "Privacy & Security",
        "termos-de-uso.html": "Terms of Use",
        "politica-de-privacidade.html": "Privacy Policy",
        "politica-de-cookies.html": "Cookie Policy"
    };

    function getFileName(pathname) {
        const segments = pathname.split("/");
        const fileName = segments[segments.length - 1];
        return fileName || "index.html";
    }

    function isTransitionLink(anchorElement, event) {
        if (!anchorElement || !anchorElement.getAttribute) {
            return false;
        }

        const href = anchorElement.getAttribute("href");
        if (!href || href.startsWith("#")) {
            return false;
        }

        if (
            href.startsWith("mailto:") ||
            href.startsWith("tel:") ||
            href.startsWith("javascript:")
        ) {
            return false;
        }

        if (anchorElement.hasAttribute("download")) {
            return false;
        }

        if (anchorElement.target && anchorElement.target.toLowerCase() === "_blank") {
            return false;
        }

        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1) {
            return false;
        }

        const targetUrl = new URL(href, window.location.href);
        if (targetUrl.origin !== window.location.origin) {
            return false;
        }

        const targetFile = getFileName(targetUrl.pathname);
        return TRANSITION_PAGES.has(targetFile);
    }

    function getPageSubtitle(fileName) {
        return PAGE_SUBTITLE[fileName] || "";
    }

    function getInitialSubtitle() {
        const pending = sessionStorage.getItem("transitionNextPageSubtitle");
        if (pending) {
            return pending;
        }

        return getPageSubtitle(getFileName(window.location.pathname));
    }

    function createOverlay() {
        const el = document.createElement("div");
        el.id = "pageTransitionOverlay";
        el.className = "page-transition-overlay is-no-transition is-closed";
        el.innerHTML = ''
            + '<div class="page-transition-solid"></div>'
            + '<div class="page-transition-circles" aria-hidden="true"></div>'
            + '<div class="page-transition-center">'
            + '  <span class="page-transition-brand">Ultra Knight Climax</span>'
            + `  <span class="page-transition-subtitle">${getInitialSubtitle()}</span>`
            + '  <div class="page-transition-dots" aria-hidden="true">'
            + '    <span class="dot dot-1"></span>'
            + '    <span class="dot dot-2"></span>'
            + '    <span class="dot dot-3"></span>'
            + '  </div>'
            + '</div>';
        document.body.appendChild(el);

        const circlesContainer = el.querySelector(".page-transition-circles");
        for (let i = 0; i < CIRCLE_COUNT; i += 1) {
            const node = document.createElement("span");
            node.className = "circle-node";

            const size = Math.floor(140 + Math.random() * 220);
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const delay = Math.floor(Math.random() * MAX_CIRCLE_DELAY_MS);
            const duration = 900 + Math.floor(Math.random() * 650);
            const reverseDelay = MAX_CIRCLE_DELAY_MS - delay;

            node.style.width = `${size}px`;
            node.style.height = `${size}px`;
            node.style.left = `${x}%`;
            node.style.top = `${y}%`;
            node.style.setProperty("--circle-delay", `${delay}ms`);
            node.style.setProperty("--circle-delay-reverse", `${reverseDelay}ms`);
            node.style.setProperty("--circle-duration", `${duration}ms`);
            circlesContainer.appendChild(node);
        }

        return el;
    }

    function setClosedStateInstant() {
        if (!overlay) {
            return;
        }

        overlay.classList.add("is-closed");
        overlay.classList.remove("is-hidden");
        void overlay.offsetWidth;
        overlay.classList.remove("is-no-transition");
    }

    function revealPage() {
        if (!overlay) {
            return;
        }

        overlay.classList.add("is-revealing");
        overlay.classList.remove("is-closed");
        setTimeout(function () {
            overlay.classList.add("is-hidden");
        }, PAGE_REVEAL_MS);
    }

    document.documentElement.classList.add("page-transition-preload");

    document.addEventListener("DOMContentLoaded", function () {
        if (!document.body) {
            return;
        }

        overlay = createOverlay();
        sessionStorage.removeItem("transitionNextPageSubtitle");
        setClosedStateInstant();

        requestAnimationFrame(function () {
            document.documentElement.classList.remove("page-transition-preload");
        });

        const domReadyAt = performance.now();
        const triggerReveal = function () {
            const elapsed = performance.now() - domReadyAt;
            const waitMs = Math.max(0, ENTRY_HOLD_MS - elapsed);
            setTimeout(revealPage, waitMs);
        };

        if (document.readyState === "complete") {
            triggerReveal();
        } else {
            window.addEventListener("load", triggerReveal, { once: true });
        }

        document.addEventListener("click", function (event) {
            const link = event.target.closest("a");
            if (!link) {
                return;
            }

            if (!isTransitionLink(link, event)) {
                return;
            }

            if (isTransitioning) {
                event.preventDefault();
                return;
            }

            event.preventDefault();
            isTransitioning = true;

            const href = link.getAttribute("href");
            const targetUrl = new URL(href, window.location.href);
            const targetFile = getFileName(targetUrl.pathname);
            const targetSubtitle = getPageSubtitle(targetFile);
            sessionStorage.setItem("transitionNextPageSubtitle", targetSubtitle);

            const subtitleNode = overlay.querySelector(".page-transition-subtitle");
            if (subtitleNode) {
                subtitleNode.textContent = targetSubtitle;
            }

            overlay.classList.remove("is-hidden");
            overlay.classList.remove("is-revealing");
            overlay.classList.add("is-closed");
            void overlay.offsetWidth;

            setTimeout(function () {
                window.location.href = targetUrl.href;
            }, PAGE_TRANSITION_MS);
        }, true);
    });
})();
