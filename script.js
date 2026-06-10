function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, key) => acc && acc[key], obj);
}

let certificatesTotalCount = 0;
let certificatesShownCount = 0;
let certificatesData = [];

function getCurrentLanguage() {
    const languageSwitcher = document.getElementById("languageSwitcher");
    if (languageSwitcher && languageSwitcher.value) {
        return languageSwitcher.value;
    }

    return detectInitialLanguage();
}

function updateCertificatesCounters(totalCount, shownCount) {
    const totalElement = document.getElementById("total-certificados");
    const shownElement = document.getElementById("exibidos-certificados");

    if (!totalElement || !shownElement) {
        return;
    }

    const lang = getCurrentLanguage();
    const totalLabel = getNestedValue(translations[lang], "formation.certifiers_total") || "Total de certificados: ";
    const shownLabel = getNestedValue(translations[lang], "formation.certifiers_shown") || "Mostrados: ";

    totalElement.innerText = `${totalLabel}${totalCount}`;
    shownElement.innerText = `${shownLabel}${shownCount}`;
}

function getCertificateLocalizedValue(cert, baseKey) {
    const lang = getCurrentLanguage();
    const suffix = lang === "pt" ? "pt_br" : "en";
    const localizedKey = `${baseKey}_${suffix}`;

    if (cert[localizedKey]) {
        return cert[localizedKey];
    }

    return cert[baseKey] || "";
}

function renderCertificatesCards() {
    const container = document.getElementById("certificados-container");
    if (!container) {
        return;
    }

    container.innerHTML = "";

    certificatesData.forEach(cert => {
        const certificateTitle = getCertificateLocalizedValue(cert, "titulo_certificado");
        const certificateLink = getCertificateLocalizedValue(cert, "link_certificado");

        const card = `
            <div class="col-md-6 col-lg-3 blog-card">
                <a href="${certificateLink}" target="_blank" style="text-decoration: none;">
                <div class="card h-100 shadow-sm card-hover-black">

                    <img src="${cert.imagem_certificado}" class="card-img-top img-certificado border-bottom" alt="Certificado">

                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-6 d-flex align-items-center mb-0">
                                <img src="${cert.escola_imagem}" width="30" class="border rounded-5 me-2">
                                <strong class="blog-escola">${cert.escola_titulo}</strong>
                            </div>
                            <div class="col-md-6 align-items-center mb-0 text-end">
                                <span class="text-end small align-items-center blog-data" style="color: rgba(0, 229, 255, 0.85) !important;">${cert.data_certificado}</span>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <h6 class="card-title blog-title">${certificateTitle}</h6>
                        </div>
                    </div>
                </div>
                </a>
            </div>
        `;

        container.innerHTML += card;
    });
}

function applyTranslations(lang) {
    const elements = document.querySelectorAll("[data-i18n]");

    elements.forEach(element => {
        const key = element.getAttribute("data-i18n");
        const translation = getNestedValue(translations[lang], key);

        if (translation) {
            const tagName = element.tagName.toLowerCase();

            if (tagName === "input" || tagName === "textarea") {
                element.setAttribute("placeholder", translation);
            } else {
                element.textContent = translation;
            }
        }
    });

    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    localStorage.setItem("siteLanguage", lang);
}

function animateLanguageChange(lang) {
    const elements = document.querySelectorAll("[data-i18n]");

    elements.forEach(element => {
        element.classList.add("i18n-fade");
        element.classList.remove("i18n-fade-in");
        element.classList.add("i18n-fade-out");
    });

    setTimeout(() => {
        applyTranslations(lang);

        elements.forEach(element => {
            element.classList.remove("i18n-fade-out");
            element.classList.add("i18n-fade-in");
        });
    }, 220);
}

function detectInitialLanguage() {
    const savedLanguage = localStorage.getItem("siteLanguage");
    if (savedLanguage) {
        return savedLanguage;
    }

    const browserLanguage = navigator.language || navigator.userLanguage;

    if (browserLanguage && browserLanguage.toLowerCase() === "pt-br") {
        return "pt";
    }

    return "en";
}

fetch('certificados.json')
    .then(response => response.json())
    .then(data => {
        const container = document.getElementById("certificados-container");
        if (!container) {
            return;
        }

        certificatesData = data;
        certificatesTotalCount = data.length;
        certificatesShownCount = data.length;
        updateCertificatesCounters(certificatesTotalCount, certificatesShownCount);
        renderCertificatesCards();
    })
    .catch(error => console.error('Erro ao carregar certificados:', error));
/*
document.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');

        if (href && !href.startsWith('#')) {
            e.preventDefault();

            document.body.classList.add('fade-out');

            setTimeout(() => {
                window.location.href = href;
            }, 400);
        }
    });
});

const content = document.getElementById('app-content');

// Função para carregar páginas
async function loadPage(page) {
    try {
        const response = await fetch(`pages/${page}.html`);
        const html = await response.text();

        content.innerHTML = html;

        // Atualiza URL sem recarregar
        history.pushState({}, '', `#${page}`);
    } catch (error) {
        content.innerHTML = "<h2>Página não encontrada</h2>";
    }
}

// Clique nos links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.getAttribute('href');
        loadPage(page);
    });
});

// Voltar/avançar do navegador
window.addEventListener('popstate', () => {
    const page = location.hash.replace('#', '') || 'home';
    loadPage(page);
});

// Carregar página inicial
window.addEventListener('load', () => {
    const page = location.hash.replace('#', '') || 'home';
    loadPage(page);
});

content.classList.remove('loaded');

setTimeout(() => {
    content.innerHTML = html;
    content.classList.add('loaded');
}, 200);
*/

document.addEventListener("DOMContentLoaded", function () {
    const languageSwitcher = document.getElementById("languageSwitcher");
    const backToTopButton = document.getElementById("backToTop");

    const initialLanguage = detectInitialLanguage();

    languageSwitcher.value = initialLanguage;
    applyTranslations(initialLanguage);

    document.querySelectorAll("[data-i18n]").forEach(element => {
        element.classList.add("i18n-fade", "i18n-fade-in");
    });

    languageSwitcher.addEventListener("change", function () {
        animateLanguageChange(this.value);
        renderCertificatesCards();
        updateCertificatesCounters(certificatesTotalCount, certificatesShownCount);
        $('#search-input').trigger('keyup');
    });

    function toggleBackToTop() {
        if (window.scrollY > 120) {
            backToTopButton.classList.add("show");
        } else {
            backToTopButton.classList.remove("show");
        }
    }

    window.addEventListener("scroll", toggleBackToTop);

    backToTopButton.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    toggleBackToTop();
});

$(document).ready(function () {

    // Busca nos cards
    $('#search-input').on('keyup', function () {
        let termo = $(this).val().toLowerCase().trim();
        let contador = 0;
        
        $('.blog-card').each(function () {

            let titulo = $(this).find('.blog-title').text().toLowerCase();
            let data = $(this).find('.blog-data').text().toLowerCase();
            let escola = $(this).find('.blog-escola').text().toLowerCase();

            // Verifica se o termo está NO TÍTULO ou NAS TAGS
            if (titulo.includes(termo) || data.includes(termo) || escola.includes(termo) || termo === '') {
                $(this).show();
                contador++; // ✅ conta só os visíveis
            } else {
                $(this).hide();
            }
        });
        certificatesShownCount = contador;
        updateCertificatesCounters(certificatesTotalCount, certificatesShownCount);
    });
});