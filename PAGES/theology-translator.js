/**
 * The Compass of Faith — Theology Translator (EN | PT | ES | FR | IT | DE)
 * Lightweight drop-in script for GitHub Pages (all 41 lessons + hub).
 */
(function () {
    'use strict';

    const SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';
    const STORAGE_KEY = 'preferredTheologyLang';

    const LANGUAGES = [
        { code: 'en', short: 'EN', label: '🌐 EN · English' },
        { code: 'pt', short: 'PT', label: '🇧🇷 PT · Português' },
        { code: 'es', short: 'ES', label: '🇪🇸 ES · Español' },
        { code: 'fr', short: 'FR', label: '🇫🇷 FR · Français' },
        { code: 'it', short: 'IT', label: '🇮🇹 IT · Italiano' },
        { code: 'de', short: 'DE', label: '🇩🇪 DE · Deutsch' }
    ];

    const SUPPORTED_CODES = new Set(LANGUAGES.map(l => l.code));

    const PROTECTED_TERMS = [
        'Soli Deo Gloria',
        'Sola Scriptura',
        'Sola Fide',
        'Sola Gratia',
        'Solus Christus',
        'Creatio ex Nihilo',
        'creatio ex nihilo',
        'Imago Dei',
        'Ezer Kenegdo',
        'ezer kenegdo',
        'Munus Triplex',
        'Missio Dei',
        'Ho Karpos',
        'ho karpos',
        'Tetelestai',
        'Theopneustos',
        'theopneustos',
        'Protoevangelium',
        'Metamorphoo',
        'metamorphoo',
        'Perichoresis',
        'perichoresis',
        'Hypostasis',
        'hypostasis',
        'Parakletos',
        'parakletos',
        'Makrothumia',
        'makrothumia',
        'Chrestotes',
        'chrestotes',
        'Agathosune',
        'agathosune',
        'Egkrateia',
        'egkrateia',
        'Eskenosen',
        'eskenosen',
        'Xenolalia',
        'xenolalia',
        'Glossolalia',
        'glossolalia',
        'Charismata',
        'charismata',
        'Maranatha',
        'Parousia',
        'Metanoia',
        'metanoia',
        'Ekklesia',
        'ekklesia',
        'Concursus',
        'concursus',
        'Kenosis',
        'kenosis',
        'Arrabon',
        'arrabon',
        'Gehenna',
        'Harpazo',
        'harpazo',
        'Baptizo',
        'baptizo',
        'Prautes',
        'prautes',
        'Pneuma',
        'pneuma',
        'Eirene',
        'eirene',
        'Pistis',
        'pistis',
        'Agape',
        'agape',
        'Chara',
        'chara',
        'Bema',
        'Abba',
        'Yom',
        'ESV',
        'NIV',
        'KJV',
        'NLT',
        'NIrV'
    ];

    const GLOSSARY_FIXES = {
        pt: [
            [/\bJantar do Senhor\b/g, 'Ceia do Senhor'],
            [/\bjantar do Senhor\b/g, 'Ceia do Senhor'],
            [/\bMesa do Jantar\b/g, 'Mesa do Senhor'],
            [/\bPortarias\b/g, 'Ordenanças'],
            [/\bportarias\b/g, 'ordenanças'],
            [/\bPortaria\b/g, 'Ordenança'],
            [/\bportaria\b/g, 'ordenança'],
            [/\bSubstituição de pênalti\b/gi, 'Substituição Penal'],
            [/\bsubstituição de pênalti\b/gi, 'substituição penal'],
            [/\bCabeça Federal\b/g, 'Representante Federal'],
            [/\bcabeça federal\b/g, 'representante federal'],
            [/\bpluralidade de mais velhos\b/gi, 'pluralidade de presbíteros'],
            [/\bmais velhos e diáconos\b/gi, 'presbíteros e diáconos'],
            [/\bdesigrejas\b/gi, 'desigrejados'],
            [/\bo êxtase\b/g, 'o Arrebatamento'],
            [/\bdo êxtase\b/g, 'do Arrebatamento'],
            [/\bÊxtase\b/g, 'Arrebatamento'],
            [/\bInerrabilidade\b/g, 'Inerrância'],
            [/\binerrabilidade\b/g, 'inerrância'],
            [/\bBússola de Fé\b/g, 'A Bússola da Fé'],
            [/\bTeologia Sistemática em Inglês\b/gi, 'Curso de Teologia'],
            [/\bTeologia em Inglês\b/gi, 'Curso de Teologia'],
            [/\bCredobatismo\b/gi, 'Credobatismo'],
            [/\bPedobatismo\b/gi, 'Pedobatismo']
        ],
        es: [
            [/\bAlmuerzo del Señor\b/gi, 'Cena del Señor'],
            [/\bComida del Señor\b/gi, 'Cena del Señor'],
            [/\bSustitución de penalti\b/gi, 'Sustitución Penal'],
            [/\bpluralidad de mayores\b/gi, 'pluralidad de ancianos'],
            [/\bmayores y diáconos\b/gi, 'ancianos y diáconos'],
            [/\bel éxtasis\b/g, 'el Arrebatamiento'],
            [/\bdel éxtasis\b/g, 'del Arrebatamiento'],
            [/\bÉxtasis\b/g, 'Arrebatamiento'],
            [/\bInerrabilidad\b/g, 'Inerrancia'],
            [/\binerrabilidad\b/g, 'inerrancia'],
            [/\bLa Brújula de la Fe\b/g, 'La Brújula de la Fe']
        ],
        fr: [
            [/\bDîner du Seigneur\b/gi, 'Cène du Seigneur'],
            [/\bSouper du Seigneur\b/gi, 'Cène du Seigneur'],
            [/\bTable du Dîner\b/gi, 'Table du Seigneur'],
            [/\bSubstitution de pénalité\b/gi, 'Substitution pénale'],
            [/\bRemplacement de pénalité\b/gi, 'Substitution pénale'],
            [/\bTête fédérale\b/g, 'Représentant fédéral'],
            [/\btête fédérale\b/g, 'représentant fédéral'],
            [/\bpluralité d['’]aînés\b/gi, "pluralité d'anciens"],
            [/\baînés et diacres\b/gi, 'anciens et diacres'],
            [/\bpersonnes âgées et diacres\b/gi, 'anciens et diacres'],
            [/\bl['’]extase\b/gi, "l'Enlèvement"],
            [/\bInerrabilité\b/g, 'Inerrance'],
            [/\binerrabilité\b/g, 'inerrance'],
            [/\bLa Boussole de Foi\b/g, 'La Boussole de la Foi']
        ],
        it: [
            [/\bPranzo del Signore\b/gi, 'Cena del Signore'],
            [/\bTavola della Cena\b/gi, 'Mensa del Signore'],
            [/\bSostituzione di rigore\b/gi, 'Sostituzione Penale'],
            [/\bSostituzione della penalità\b/gi, 'Sostituzione Penale'],
            [/\bSostituzione di penalità\b/gi, 'Sostituzione Penale'],
            [/\bTesta federale\b/g, 'Rappresentante federale'],
            [/\btesta federale\b/g, 'rappresentante federale'],
            [/\bpluralità di più grandi\b/gi, 'pluralità di anziani'],
            [/\bpiù grandi e diaconi\b/gi, 'anziani e diaconi'],
            [/\bl['’]estasi\b/gi, 'il Rapimento'],
            [/\bInerrabilità\b/g, 'Inerranza'],
            [/\binerrabilità\b/g, 'inerranza'],
            [/\bLa Bussola di Fede\b/g, 'La Bussola della Fede']
        ],
        de: [
            [/\bAbendessen des Herrn\b/g, 'Abendmahl des Herrn'],
            [/\bTisch des Abendessens\b/g, 'Tisch des Herrn'],
            [/\bElfmeter-Ersatz\b/gi, 'Stellvertretende Strafübernahme'],
            [/\bStrafstoß-Ersatz\b/gi, 'Stellvertretende Strafübernahme'],
            [/\bStrafauswechslung\b/gi, 'Stellvertretende Strafübernahme'],
            [/\bFöderaler Kopf\b/g, 'Bundesrepräsentant'],
            [/\bföderaler Kopf\b/g, 'Bundesrepräsentant'],
            [/\bÄltere und Diakone\b/g, 'Älteste und Diakone'],
            [/\bVielzahl von Älteren\b/gi, 'Vielzahl von Ältesten'],
            [/\bdie Ekstase\b/g, 'die Entrückung'],
            [/\bder Ekstase\b/g, 'der Entrückung'],
            [/\bDer Kompass von Glauben\b/g, 'Der Kompass des Glaubens']
        ]
    };

    function injectFavicon() {
        if (document.querySelector('link[rel*="icon"]')) return;
        const iconUrl = SCRIPT_SRC
            ? new URL('../favicon.png', SCRIPT_SRC).href
            : '../favicon.png';

        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.href = iconUrl;
        document.head.appendChild(link);
    }

    function injectStyles() {
        const style = document.createElement('style');
        style.id = 'theology-translator-styles';
        style.textContent = `
            /* Hide default Google Translate bar, tooltips, and floating spinner */
            .goog-te-banner-frame,
            iframe.goog-te-banner-frame,
            .skiptranslate > iframe,
            #goog-gt-tt,
            .goog-te-balloon-frame,
            .goog-tooltip,
            .goog-tooltip:hover,
            .goog-te-spinner-pos,
            .VIpgJd-ZVi9od-aZ2wEe-wOHMyf,
            .VIpgJd-ZVi9od-aZ2wEe-wOHMyf-ti6hGc,
            .VIpgJd-ZVi9od-ORHb-OEVmcd {
                display: none !important;
                visibility: hidden !important;
            }
            body {
                top: 0 !important;
                position: static !important;
            }
            .goog-text-highlight {
                background-color: transparent !important;
                box-shadow: none !important;
            }

            /* Neo-brutalist Language Select (matches #themeSelect) */
            .lang-controls-wrap {
                display: inline-flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 10px;
            }
            .lang-select {
                font-family: inherit;
                font-size: 13px;
                font-weight: 700;
                background-color: var(--surface, #FFFFFF);
                color: var(--ink, #121212);
                padding: 9px 12px;
                border-radius: 10px;
                border: 2.5px solid var(--ink, #121212);
                box-shadow: 3px 3px 0 var(--ink, #121212);
                cursor: pointer;
                outline: none;
                transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease;
            }
            .lang-select:hover {
                transform: translate(-1px, -1px);
                box-shadow: 4px 4px 0 var(--ink, #121212);
            }
            .lang-select:focus {
                background-color: var(--yellow, #FFD23F);
            }

            body.dark-mode .lang-select {
                background-color: var(--surface, #1C1C22);
                color: var(--ink, #F3F4F6);
                border-color: #52525B;
                box-shadow: 4px 4px 0 #000000;
            }
            body.dark-mode .lang-select:focus {
                background-color: #27272A;
            }
        `;
        document.head.appendChild(style);
    }

    function escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function protectTheologicalTerms() {
        const pattern = new RegExp(
            '\\b(' + PROTECTED_TERMS.map(escapeRegex).join('|') + ')\\b',
            'g'
        );

        const skipTags = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE']);
        const roots = [document.querySelector('header.hero'), document.querySelector('main')].filter(Boolean);

        roots.forEach(root => {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode(node) {
                    if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                    let parent = node.parentElement;
                    while (parent) {
                        if (skipTags.has(parent.tagName) || parent.classList.contains('notranslate')) {
                            return NodeFilter.FILTER_REJECT;
                        }
                        parent = parent.parentElement;
                    }
                    pattern.lastIndex = 0;
                    return pattern.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
                }
            });

            const nodesToReplace = [];
            let current;
            while ((current = walker.nextNode())) {
                nodesToReplace.push(current);
            }

            nodesToReplace.forEach(textNode => {
                pattern.lastIndex = 0;
                const text = textNode.nodeValue;
                const frag = document.createDocumentFragment();
                let lastIdx = 0;
                let match;

                while ((match = pattern.exec(text)) !== null) {
                    if (match.index > lastIdx) {
                        frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
                    }
                    const span = document.createElement('span');
                    span.className = 'notranslate';
                    span.textContent = match[0];
                    frag.appendChild(span);
                    lastIdx = pattern.lastIndex;
                }

                if (lastIdx < text.length) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx)));
                }

                if (textNode.parentNode) {
                    textNode.parentNode.replaceChild(frag, textNode);
                }
            });
        });

        const themeSel = document.getElementById('themeSelect');
        if (themeSel) themeSel.classList.add('notranslate');
        const footer = document.querySelector('footer');
        if (footer) footer.classList.add('notranslate');
    }

    function getCookieLang() {
        const codesPattern = LANGUAGES.filter(l => l.code !== 'en').map(l => l.code).join('|');
        const regex = new RegExp('(?:^|;\\s*)googtrans=\\/en\\/(' + codesPattern + ')(?:;|$)');
        const match = document.cookie.match(regex);
        return match ? match[1] : null;
    }

    function getActiveLang() {
        const candidate = getCookieLang() || localStorage.getItem(STORAGE_KEY) || 'en';
        return SUPPORTED_CODES.has(candidate) ? candidate : 'en';
    }

    function setGoogleCookie(lang) {
        const host = window.location.hostname;
        const expiry = lang === 'en' ? 'Thu, 01 Jan 1970 00:00:00 UTC' : '';
        const value = lang === 'en' ? '' : `/en/${lang}`;

        const parts = [`googtrans=${value}`, 'path=/'];
        if (expiry) parts.push(`expires=${expiry}`);
        document.cookie = parts.join('; ');

        if (host && host.includes('.')) {
            const domainParts = [`googtrans=${value}`, `domain=.${host}`, 'path=/'];
            if (expiry) domainParts.push(`expires=${expiry}`);
            document.cookie = domainParts.join('; ');
        }
    }

    function updateSelector(lang) {
        const select = document.getElementById('theologyLangSelect');
        if (select) {
            select.value = SUPPORTED_CODES.has(lang) ? lang : 'en';
        }
    }

    function applyGlossaryFixes(lang) {
        const rules = GLOSSARY_FIXES[lang];
        if (!rules || !rules.length) return;

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                const parent = node.parentElement;
                if (!parent || parent.closest('.notranslate, script, style, select, input')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        const nodesToUpdate = [];
        let node;
        while ((node = walker.nextNode())) {
            let val = node.nodeValue;
            let changed = false;
            for (const [regex, replacement] of rules) {
                const updated = val.replace(regex, replacement);
                if (updated !== val) {
                    val = updated;
                    changed = true;
                }
            }
            if (changed) {
                nodesToUpdate.push({ node, val });
            }
        }

        nodesToUpdate.forEach(({ node: textNode, val }) => {
            if (!textNode.parentNode) return;
            const span = document.createElement('span');
            span.className = 'notranslate';
            span.textContent = val;
            textNode.parentNode.replaceChild(span, textNode);
        });
    }

    let fixTimer = null;
    let observer = null;

    function startGlossaryObserver(lang) {
        if (observer) observer.disconnect();
        clearTimeout(fixTimer);
        if (lang === 'en') return;

        const runFixAndStop = () => {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
            applyGlossaryFixes(lang);
            fixTimer = setTimeout(() => applyGlossaryFixes(lang), 1200);
        };

        observer = new MutationObserver(() => {
            clearTimeout(fixTimer);
            fixTimer = setTimeout(runFixAndStop, 600);
        });

        observer.observe(document.body, { childList: true, subtree: true });
        fixTimer = setTimeout(runFixAndStop, 1000);
    }

    function triggerGoogleTranslate(lang, retries = 0) {
        const combo = document.querySelector('.goog-te-combo');
        if (combo) {
            if (combo.value !== lang) {
                combo.value = lang;
                combo.dispatchEvent(new Event('change'));
            }
            startGlossaryObserver(lang);
        } else if (retries < 25) {
            setTimeout(() => triggerGoogleTranslate(lang, retries + 1), 200);
        }
    }

    function switchLanguage(lang) {
        if (!SUPPORTED_CODES.has(lang)) lang = 'en';
        const isAlreadyTranslated =
            document.documentElement.classList.contains('translated-ltr') ||
            document.documentElement.classList.contains('translated-rtl');

        localStorage.setItem(STORAGE_KEY, lang);
        setGoogleCookie(lang);
        updateSelector(lang);

        if (lang === 'en' || isAlreadyTranslated) {
            window.location.reload();
            return;
        }

        triggerGoogleTranslate(lang);
    }

    function mountSwitcherUI() {
        const themeSelect = document.getElementById('themeSelect');
        if (!themeSelect) return;

        const select = document.createElement('select');
        select.id = 'theologyLangSelect';
        select.className = 'lang-select notranslate';
        select.setAttribute('aria-label', 'Select language');

        LANGUAGES.forEach(item => {
            const option = document.createElement('option');
            option.value = item.code;
            option.textContent = item.label;
            select.appendChild(option);
        });

        select.addEventListener('change', () => switchLanguage(select.value));

        const parent = themeSelect.parentElement;
        if (parent && parent.classList.contains('topbar-actions')) {
            parent.insertBefore(select, themeSelect);
        } else {
            const wrapper = document.createElement('div');
            wrapper.className = 'lang-controls-wrap';
            parent.insertBefore(wrapper, themeSelect);
            wrapper.appendChild(select);
            wrapper.appendChild(themeSelect);
        }

        updateSelector(getActiveLang());
    }

    function loadGoogleTranslateScript() {
        const savedLang = getActiveLang();
        if (savedLang && savedLang !== 'en') {
            setGoogleCookie(savedLang);
        }

        const holder = document.createElement('div');
        holder.id = 'google_translate_element';
        holder.style.display = 'none';
        document.body.appendChild(holder);

        window.googleTranslateElementInit = function () {
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    includedLanguages: LANGUAGES.map(l => l.code).join(','),
                    autoDisplay: false
                },
                'google_translate_element'
            );

            if (savedLang && savedLang !== 'en') {
                startGlossaryObserver(savedLang);
                setTimeout(() => {
                    if (!document.documentElement.classList.contains('translated-ltr')) {
                        triggerGoogleTranslate(savedLang);
                    }
                }, 400);
            }
        };

        const script = document.createElement('script');
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
    }

    function init() {
        injectFavicon();
        injectStyles();
        protectTheologicalTerms();
        mountSwitcherUI();
        loadGoogleTranslateScript();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();