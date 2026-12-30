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
            [/\bPedobatismo\b/gi, 'Pedobatismo'],
            [/\bmas a (_{2,}) edifica/gi, 'mas o $1 edifica'],
            [/\ba (_{2,}) edifica/gi, 'o $1 edifica']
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

    const EX3_UI = {
        en: { ok: '✓ Correct', bad: '✗ Expected: ', empty: '⚠️ Type your answer' },
        pt: { ok: '✓ Correto', bad: '✗ Esperado: ', empty: '⚠️ Digite sua resposta' },
        es: { ok: '✓ Correcto', bad: '✗ Esperado: ', empty: '⚠️ Escribe tu respuesta' },
        fr: { ok: '✓ Correct', bad: '✗ Attendu : ', empty: '⚠️ Saisissez votre réponse' },
        it: { ok: '✓ Corretto', bad: '✗ Atteso: ', empty: '⚠️ Scrivi la tua risposta' },
        de: { ok: '✓ Richtig', bad: '✗ Erwartet: ', empty: '⚠️ Antwort eingeben' }
    };

    const EX3_BANK = {
        '01': [
            { en: 'theos and logos', pt: 'theos e logos', es: 'theos y logos', accept: ['theos and logos', 'theos logos', 'theos e logos', 'theos y logos', 'theos et logos', 'theos und logos', 'theos + logos', 'theos, logos'] },
            { en: 'Systematic Theology', pt: 'Teologia Sistemática', es: 'Teología Sistemática', accept: ['systematic theology', 'teologia sistematica', 'theologie systematique', 'systematische theologie'] },
            { en: 'love', pt: 'amor', es: 'amor', fr: 'amour', it: 'amore', de: 'Liebe', accept: ['love', 'amor', 'o amor', 'el amor', 'amour', 'amore', 'liebe', 'caridade', 'charity'] },
            { en: 'orthopraxy', pt: 'ortopraxia', es: 'ortopraxia', accept: ['orthopraxy', 'ortopraxia', 'orthopraxie', 'ortoprassi', 'ortopraxis'] },
            { en: 'Plato', pt: 'Platão', es: 'Platón', fr: 'Platon', it: 'Platone', de: 'Platon', accept: ['plato', 'platao', 'platon', 'platone'] }
        ],
        '02': [
            { en: 'theopneustos', pt: 'theopneustos', accept: ['theopneustos', 'teopneustos'] },
            { en: 'inerrancy', pt: 'inerrância', es: 'inerrancia', accept: ['inerrancy', 'inerrancia', 'inerrance', 'inerranza', 'irrtumslosigkeit', 'inerrabilidade'] },
            { en: 'organic inspiration', pt: 'inspiração orgânica', es: 'inspiración orgánica', accept: ['organic inspiration', 'inspiracao organica', 'inspiracion organica', 'inspiration organique', 'ispirazione organica', 'organische inspiration'] },
            { en: 'autographs', pt: 'autógrafos', es: 'autógrafos', accept: ['autographs', 'autograph', 'autografos', 'autografo', 'autographes', 'autografi', 'autographen'] },
            { en: 'tradition', pt: 'tradição', es: 'tradición', accept: ['tradition', 'tradicao', 'tradicion', 'tradizione'] }
        ],
        '03': [
            { en: 'perspicuity', pt: 'perspicuidade', es: 'perspicuidad', accept: ['perspicuity', 'perspicuidade', 'perspicuidad', 'perspicuite', 'perspicuita', 'perspikuitat', 'clareza', 'clarity'] },
            { en: 'Sola Scriptura', pt: 'Sola Scriptura', accept: ['sola scriptura', 'somente a escritura', 'somente as escrituras'] },
            { en: 'illumination', pt: 'iluminação', es: 'iluminación', accept: ['illumination', 'iluminacao', 'iluminacion', 'illuminazione', 'erleuchtung'] },
            { en: 'Magisterium', pt: 'Magistério', es: 'Magisterio', accept: ['magisterium', 'magisterio', 'magistere', 'lehramt'] },
            { en: 'equipped', pt: 'habilitado', es: 'preparado', accept: ['equipped', 'habilitado', 'preparado', 'equipado', 'capacitado', 'equipe', 'attrezzato', 'ausgerustet'] }
        ],
        '04': [
            { en: 'Canon', pt: 'Cânon', es: 'Canon', accept: ['canon', 'the canon', 'kanon', 'o canon', 'el canon', 'canone'] },
            { en: 'hermeneutics', pt: 'hermenêutica', es: 'hermenéutica', accept: ['hermeneutics', 'hermeneutica', 'hermeneutique', 'ermeneutica', 'hermeneutik'] },
            { en: 'context', pt: 'contexto', es: 'contexto', accept: ['context', 'contexto', 'contexte', 'contesto', 'kontext'] },
            { en: 'Arianism', pt: 'Arianismo', es: 'Arrianismo', accept: ['arianism', 'arianismo', 'arrianismo', 'arianisme', 'arianesimo', 'arianismus'] },
            { en: '66', pt: '66', accept: ['66', 'sixty six', 'sessenta e seis', 'sesenta y seis', 'soixante six', 'sessantasei', 'sechsundsechzig'] }
        ],
        '05': [
            { en: 'aseity', pt: 'asseidade', es: 'aseidad', accept: ['aseity', 'asseidade', 'aseidade', 'aseidad', 'aseite', 'aseita', 'aseitat', 'autoexistencia', 'self existence'] },
            { en: 'immutability', pt: 'imutabilidade', es: 'inmutabilidad', accept: ['immutability', 'imutabilidade', 'inmutabilidad', 'immutabilite', 'immutabilita', 'unveranderlichkeit'] },
            { en: 'immanence', pt: 'imanência', es: 'inmanencia', accept: ['immanence', 'imanencia', 'inmanencia', 'immanenza', 'immanenz'] },
            { en: 'omniscience', pt: 'onisciência', es: 'omnisciencia', accept: ['omniscience', 'onisciencia', 'omnisciencia', 'onniscienza', 'allwissenheit'] },
            { en: 'Shema', pt: 'Shemá', accept: ['shema', 'chema', 'schema'] }
        ],
        '06': [
            { en: 'Modalism', pt: 'Modalismo', accept: ['modalism', 'sabellianism', 'modalismo', 'sabelianismo', 'modalisme', 'modalismus'] },
            { en: 'Arianism', pt: 'Arianismo', accept: ['arianism', 'arianismo', 'arrianismo', 'arianisme', 'arianesimo', 'arianismus'] },
            { en: 'essence', pt: 'essência', es: 'esencia', accept: ['essence', 'being', 'substance', 'essencia', 'ser', 'substancia', 'esencia', 'sustancia', 'essenza', 'sostanza', 'wesen', 'substanz'] },
            { en: 'Partialism', pt: 'Parcialismo', accept: ['partialism', 'parcialismo', 'partialisme', 'parzialismo', 'partialismus'] },
            { en: 'Tertullian', pt: 'Tertuliano', accept: ['tertullian', 'tertuliano', 'tertullien', 'tertulliano'] }
        ],
        '07': [
            { en: 'providence', pt: 'providência', es: 'providencia', accept: ['providence', 'providencia', 'provvidenza', 'vorsehung'] },
            { en: 'sovereignty', pt: 'soberania', es: 'soberanía', accept: ['sovereignty', 'soberania', 'souverainete', 'sovranita', 'souveranitat'] },
            { en: 'theodicy', pt: 'teodiceia', es: 'teodicea', accept: ['theodicy', 'teodiceia', 'teodicea', 'theodicee', 'theodizee'] },
            { en: 'corruption', pt: 'corrupção', es: 'corrupción', accept: ['corruption', 'corrupcao', 'corrupcion', 'corruzione', 'verderbnis', 'korruption'] },
            { en: 'Open Theism', pt: 'Teísmo Aberto', es: 'Teísmo Abierto', accept: ['open theism', 'teismo aberto', 'teismo abierto', 'theisme ouvert', 'teismo aperto', 'offener theismus'] }
        ],
        '08': [
            { en: 'concursus', pt: 'concursus', accept: ['concursus', 'concurso'] },
            { en: 'intercession', pt: 'intercessão', es: 'intercesión', accept: ['intercession', 'intercessao', 'intercesion', 'intercessione', 'furbitte'] },
            { en: 'ask', pt: 'pedis', es: 'pedís', accept: ['ask', 'pedis', 'pedem', 'pedimos', 'pede', 'pedir', 'demander', 'chiedete', 'bittet'] },
            { en: 'fatalism', pt: 'fatalismo', accept: ['fatalism', 'fatalismo', 'fatalisme', 'fatalismus'] },
            { en: 'ambassador', pt: 'embaixador', es: 'embajador', accept: ['ambassador', 'embaixador', 'embajador', 'ambassadeur', 'ambasciatore', 'botschafter'] }
        ],
        '09': [
            { en: 'messenger', pt: 'mensageiro', es: 'mensajero', accept: ['messenger', 'mensageiro', 'mensajero', 'messager', 'messaggero', 'bote'] },
            { en: 'angelology', pt: 'angelologia', accept: ['angelology', 'angelologia', 'angelologie', 'engelologie'] },
            { en: 'demonology', pt: 'demonologia', accept: ['demonology', 'demonologia', 'demonologie', 'damonologie'] },
            { en: 'flesh', pt: 'carne', accept: ['flesh', 'carne', 'chair', 'fleisch'] },
            { en: 'dualism', pt: 'dualismo', accept: ['dualism', 'dualismo', 'dualisme', 'dualismus'] }
        ],
        '10': [
            { en: 'Creatio ex Nihilo', pt: 'Creatio ex Nihilo', accept: ['creatio ex nihilo', 'criacao do nada', 'creation from nothing'] },
            { en: 'typology', pt: 'tipologia', accept: ['typology', 'tipologia', 'typologie'] },
            { en: 'yom', pt: 'yom', accept: ['yom'] },
            { en: 'Adam', pt: 'Adão', es: 'Adán', accept: ['adam', 'adao', 'adan', 'adamo'] },
            { en: 'Eve', pt: 'Eva', accept: ['eve', 'eva'] }
        ],
        '11': [
            { en: 'Imago Dei', pt: 'Imago Dei', accept: ['imago dei', 'imagem de deus', 'image of god'] },
            { en: 'anthropology', pt: 'antropologia', accept: ['anthropology', 'biblical anthropology', 'antropologia', 'antropologia biblica', 'anthropologie'] },
            { en: 'glory', pt: 'glória', accept: ['glory', 'gloria', 'gloire', 'herrlichkeit'] },
            { en: 'cultural mandate', pt: 'mandato cultural', accept: ['cultural mandate', 'mandato cultural', 'mandat culturel', 'mandato culturale', 'kulturauftrag'] },
            { en: 'likeness', pt: 'semelhança', es: 'semejanza', accept: ['likeness', 'semelhanca', 'semejanza', 'ressemblance', 'somiglianza', 'ahnlichkeit'] }
        ],
        '12': [
            { en: 'ezer', pt: 'ezer', accept: ['ezer', 'ezer kenegdo'] },
            { en: 'complementarianism', pt: 'complementarianismo', accept: ['complementarianism', 'complementarianismo', 'complementarismo', 'complementarianisme', 'komplementarianismus'] },
            { en: 'transformed', pt: 'transformados', accept: ['transformed', 'transformados', 'transformado', 'transformes', 'trasformati', 'verwandelt'] },
            { en: 'love', pt: 'amor', accept: ['love', 'amor', 'amar', 'amem', 'amour', 'amore', 'liebe'] },
            { en: 'elder', pt: 'presbítero', es: 'anciano', accept: ['elder', 'pastor', 'presbyter', 'presbitero', 'anciao', 'anciano', 'ancien', 'anziano', 'altester'] }
        ],
        '13': [
            { en: 'total depravity', pt: 'depravação total', es: 'depravación total', accept: ['total depravity', 'depravacao total', 'depravacion total', 'depravation totale', 'depravazione totale', 'totale verdorbenheit'] },
            { en: 'Pelagianism', pt: 'Pelagianismo', accept: ['pelagianism', 'pelagianismo', 'pelagianisme', 'pelagianesimo', 'pelagianismus'] },
            { en: 'Protoevangelium', pt: 'Protoevangelho', accept: ['protoevangelium', 'protoevangelho', 'protoevangelio', 'protoevangile', 'protovangelo', 'protevangelium'] },
            { en: 'glory', pt: 'glória', accept: ['glory', 'gloria', 'gloire', 'herrlichkeit'] },
            { en: 'federal headship', pt: 'representante federal', accept: ['federal headship', 'federal head', 'covenant head', 'representante federal', 'cabeca federal', 'lideranca federal', 'jefatura federal', 'representant federal'] }
        ],
        '14': [
            { en: 'hamartiology', pt: 'hamartiologia', accept: ['hamartiology', 'hamartiologia', 'hamartiologie', 'amartiologia'] },
            { en: 'advocate', pt: 'advogado', es: 'abogado', accept: ['advocate', 'parakletos', 'advogado', 'abogado', 'avocat', 'avvocato', 'fursprecher'] },
            { en: 'dominion', pt: 'domínio', accept: ['dominion', 'reign', 'rule', 'dominio', 'reinado', 'reine', 'domine', 'domination', 'herrschaft'] },
            { en: 'freedom', pt: 'liberdade', es: 'libertad', accept: ['freedom', 'liberty', 'liberdade', 'libertad', 'liberte', 'liberta', 'freiheit'] },
            { en: 'disciplines', pt: 'disciplina', accept: ['disciplines', 'chastens', 'disciplina', 'corrige', 'castiga', 'discipline', 'zuchtigt'] }
        ],
        '15': [
            { en: 'idolatry', pt: 'idolatria', accept: ['idolatry', 'idolatria', 'idolatrie', 'gotzendienst'] },
            { en: 'John Calvin', pt: 'João Calvino', es: 'Juan Calvino', accept: ['john calvin', 'calvin', 'joao calvino', 'calvino', 'juan calvino', 'jean calvin', 'giovanni calvino', 'johannes calvin'] },
            { en: 'pet sins', pt: 'pecados de estimação', accept: ['pet sins', 'pet sin', 'pecados de estimacao', 'pecado de estimacao', 'pecados favoritos', 'peches mignons'] },
            { en: 'self-deception', pt: 'autoengano', accept: ['self deception', 'self-deception', 'autoengano', 'auto engano', 'autodecepcion', 'autoillusion', 'autoinganno', 'selbsttauschung'] },
            { en: 'vine', pt: 'trepadeira', accept: ['vine', 'creeper', 'trepadeira', 'hera', 'vinha', 'enredadera', 'liane', 'rampicante', 'ranke'] }
        ],
        '16': [
            { en: 'Christology', pt: 'Cristologia', accept: ['christology', 'cristologia', 'christologie'] },
            { en: 'hypostatic union', pt: 'união hipostática', es: 'unión hipostática', accept: ['hypostatic union', 'uniao hipostatica', 'union hipostatica', 'union hypostatique', 'unione ipostatica', 'hypostatische union'] },
            { en: 'Docetism', pt: 'Docetismo', accept: ['docetism', 'docetismo', 'docetisme', 'doketismus'] },
            { en: 'mediator', pt: 'mediador', accept: ['mediator', 'mediador', 'mediateur', 'mediatore', 'mittler'] },
            { en: 'Chalcedon', pt: 'Calcedônia', accept: ['chalcedon', 'calcedonia', 'chalcedoine', 'chalkedon'] }
        ],
        '17': [
            { en: 'Incarnation', pt: 'Encarnação', es: 'Encarnación', accept: ['incarnation', 'the incarnation', 'encarnacao', 'a encarnacao', 'encarnacion', 'incarnazione', 'menschwerdung'] },
            { en: 'kenosis', pt: 'kenosis', accept: ['kenosis', 'quenose', 'esvaziamento'] },
            { en: 'addition', pt: 'adição', es: 'adición', accept: ['addition', 'adicao', 'adicion', 'addizione', 'hinzufugung'] },
            { en: 'Immanuel', pt: 'Emanuel', accept: ['immanuel', 'emmanuel', 'emanuel'] },
            { en: 'flesh', pt: 'carne', accept: ['flesh', 'carne', 'chair', 'fleisch'] }
        ],
        '18': [
            { en: 'active obedience', pt: 'obediência ativa', es: 'obediencia activa', accept: ['active obedience', 'obediencia ativa', 'obediencia activa', 'obeissance active', 'obbedienza attiva', 'aktiver gehorsam'] },
            { en: 'impeccability', pt: 'impecabilidade', accept: ['impeccability', 'impecabilidade', 'impecabilidad', 'impeccabilite', 'impeccabilita', 'sundlosigkeit'] },
            { en: 'righteousness', pt: 'justiça', es: 'justicia', accept: ['righteousness', 'justica', 'justicia', 'justice', 'giustizia', 'gerechtigkeit'] },
            { en: 'Nazareth', pt: 'Nazaré', accept: ['nazareth', 'nazare', 'nazaret'] },
            { en: 'written', pt: 'escrito', accept: ['written', 'escrito', 'esta escrito', 'ecrit', 'scritto', 'geschrieben'] }
        ],
        '19': [
            { en: 'Tetelestai', pt: 'Tetelestai', accept: ['tetelestai', 'esta consumado'] },
            { en: 'propitiation', pt: 'propiciação', es: 'propiciación', accept: ['propitiation', 'propiciacao', 'propiciacion', 'propiziazione', 'suhne'] },
            { en: 'Onesimus', pt: 'Onésimo', accept: ['onesimus', 'onesimo', 'onesime'] },
            { en: 'atonement', pt: 'expiação', es: 'expiación', accept: ['atonement', 'the atonement', 'expiacao', 'expiacion', 'expiation', 'espiazione', 'suhne'] },
            { en: 'penal substitution', pt: 'substituição penal', es: 'sustitución penal', accept: ['penal substitution', 'substituicao penal', 'sustitucion penal', 'substitution penale', 'sostituzione penale', 'stellvertretende strafubernahme'] }
        ],
        '20': [
            { en: 'firstfruits', pt: 'primícias', es: 'primicias', accept: ['firstfruits', 'first fruits', 'primicias', 'premices', 'primizie', 'erstling', 'erstlingsfrucht'] },
            { en: 'Ascension', pt: 'Ascensão', es: 'Ascensión', accept: ['ascension', 'the ascension', 'ascensao', 'a ascensao', 'ascensione', 'himmelfahrt'] },
            { en: 'King', pt: 'Rei', es: 'Rey', accept: ['king', 'rei', 'rey', 'roi', 're', 'konig'] },
            { en: 'intercession', pt: 'intercessão', es: 'intercesión', accept: ['intercession', 'intercessao', 'intercesion', 'intercessione', 'furbitte'] },
            { en: 'vain', pt: 'vã', es: 'vana', accept: ['vain', 'va', 'vao', 'vano', 'vana', 'vaine', 'vergeblich', 'eitel'] }
        ],
        '21': [
            { en: 'pneumatology', pt: 'pneumatologia', accept: ['pneumatology', 'pneumatologia', 'pneumatologie'] },
            { en: 'pneuma', pt: 'pneuma', accept: ['pneuma'] },
            { en: 'Ananias', pt: 'Ananias', accept: ['ananias', 'anania', 'hananias'] },
            { en: 'temple', pt: 'templo', accept: ['temple', 'sanctuary', 'templo', 'santuario', 'tempio', 'tempel'] },
            { en: 'grieve', pt: 'entristeçais', accept: ['grieve', 'entristecais', 'entristecam', 'entristecer', 'entristezcais', 'entristezcan', 'attristez', 'rattristate', 'betrubt'] }
        ],
        '22': [
            { en: 'Pentecost', pt: 'Pentecostes', accept: ['pentecost', 'pentecostes', 'pentecote', 'pentecoste', 'pfingsten'] },
            { en: 'regeneration', pt: 'regeneração', es: 'regeneración', accept: ['regeneration', 'regeneracao', 'regeneracion', 'rigenerazione', 'wiedergeburt'] },
            { en: 'Abba', pt: 'Aba', accept: ['abba', 'aba'] },
            { en: 'sealed', pt: 'selados', accept: ['sealed', 'selados', 'selado', 'sellados', 'scelles', 'sigillati', 'versiegelt'] },
            { en: 'Joel', pt: 'Joel', accept: ['joel', 'gioele'] }
        ],
        '23': [
            { en: 'filled', pt: 'cheios', accept: ['filled', 'cheios', 'cheio', 'llenos', 'remplis', 'ripieni', 'erfullt'] },
            { en: 'witnesses', pt: 'testemunhas', es: 'testigos', accept: ['witnesses', 'testemunhas', 'testigos', 'temoins', 'testimoni', 'zeugen'] },
            { en: 'thermometer', pt: 'termômetro', accept: ['thermometer', 'biblical thermometer', 'termometro', 'termometro biblico', 'thermometre'] },
            { en: 'conviction', pt: 'convicção', es: 'convicción', accept: ['conviction', 'conviccao', 'convencimento', 'conviccion', 'convinzione', 'uberfuhrung'] },
            { en: 'discernment', pt: 'discernimento', accept: ['discernment', 'spiritual discernment', 'discernimento', 'discernimento espiritual', 'discernimiento', 'discernement', 'unterscheidung'] }
        ],
        '24': [
            { en: 'charismata', pt: 'charismata', accept: ['charismata', 'charisma', 'carismata', 'carisma'] },
            { en: 'xenolalia', pt: 'xenolalia', accept: ['xenolalia', 'xenolalie'] },
            { en: 'continuationism', pt: 'continuísmo', accept: ['continuationism', 'continuismo', 'continuacionismo', 'continuationnisme', 'kontinuismus'] },
            { en: 'common', pt: 'comum', accept: ['common', 'comum', 'comun', 'commun', 'comune', 'gemeinsam', 'allgemein'] },
            { en: 'maturity', pt: 'maturidade', es: 'madurez', accept: ['maturity', 'maturidade', 'madurez', 'maturite', 'maturita', 'reife'] }
        ],
        '25': [
            { en: 'agape', pt: 'ágape', accept: ['agape'] },
            { en: 'nothing', pt: 'nada', accept: ['nothing', 'nada', 'rien', 'nulla', 'niente', 'nichts'] },
            { en: 'strength', pt: 'força', es: 'fuerza', accept: ['strength', 'power', 'forca', 'poder', 'fuerza', 'force', 'forza', 'kraft', 'starke'] },
            { en: 'maturity', pt: 'maturidade', es: 'madurez', accept: ['maturity', 'maturidade', 'madurez', 'maturite', 'maturita', 'reife'] },
            { en: 'eirene', pt: 'eirene', accept: ['eirene'] }
        ],
        '26': [
            { en: 'soteriology', pt: 'soteriologia', accept: ['soteriology', 'soteriologia', 'soteriologie'] },
            { en: 'mystery', pt: 'mistério', accept: ['mystery', 'misterio', 'mystere', 'mistero', 'geheimnis'] },
            { en: 'efficient', pt: 'eficiente', accept: ['efficient', 'effective', 'eficiente', 'eficaz', 'efficace', 'wirksam', 'effizient'] },
            { en: 'persuasive', pt: 'persuasiva', accept: ['persuasive', 'persuasiva', 'persuasivo', 'persuasif', 'uberzeugend'] },
            { en: 'loved', pt: 'amou', accept: ['loved', 'amou', 'amo', 'aime', 'amato', 'geliebt'] }
        ],
        '27': [
            { en: 'metanoia', pt: 'metanoia', accept: ['metanoia'] },
            { en: 'conversion', pt: 'conversão', es: 'conversión', accept: ['conversion', 'conversao', 'conversione', 'bekehrung'] },
            { en: 'trust', pt: 'confiança', es: 'confianza', accept: ['trust', 'fiducia', 'confianca', 'confianza', 'confiance', 'vertrauen'] },
            { en: 'repent', pt: 'arrepender', accept: ['repent', 'arrepender', 'arrependam', 'arrependei', 'arrepentirse', 'repentir', 'pentirsi', 'busse tun'] },
            { en: 'glory', pt: 'glória', accept: ['glory', 'gloria', 'gloire', 'herrlichkeit'] }
        ],
        '28': [
            { en: 'justification', pt: 'justificação', es: 'justificación', accept: ['justification', 'justificacao', 'justificacion', 'giustificazione', 'rechtfertigung'] },
            { en: 'imputation', pt: 'imputação', es: 'imputación', accept: ['imputation', 'imputacao', 'imputacion', 'imputazione', 'zurechnung'] },
            { en: 'Sola Fide', pt: 'Sola Fide', accept: ['sola fide', 'somente a fe', 'somente pela fe'] },
            { en: 'Abba', pt: 'Aba', accept: ['abba', 'aba'] },
            { en: 'adoption', pt: 'adoção', es: 'adopción', accept: ['adoption', 'adocao', 'adopcion', 'adozione'] }
        ],
        '29': [
            { en: 'sanctification', pt: 'santificação', es: 'santificación', accept: ['sanctification', 'santificacao', 'santificacion', 'santificazione', 'heiligung'] },
            { en: 'consecration', pt: 'consagração', es: 'consagración', accept: ['consecration', 'consagracao', 'consagracion', 'consacrazione', 'weihe'] },
            { en: 'glorification', pt: 'glorificação', es: 'glorificación', accept: ['glorification', 'glorificacao', 'glorificacion', 'glorificazione', 'verherrlichung'] },
            { en: 'perfectionism', pt: 'perfeccionismo', accept: ['perfectionism', 'perfeccionismo', 'perfectionnisme', 'perfezionismo', 'perfektionismus'] },
            { en: 'joy', pt: 'alegria', accept: ['joy', 'alegria', 'gozo', 'joie', 'gioia', 'freude'] }
        ],
        '30': [
            { en: 'stewardship', pt: 'mordomia', es: 'mayordomía', accept: ['stewardship', 'steward', 'mordomia', 'mordomo', 'mayordomia', 'intendance', 'amministrazione', 'haushalterschaft'] },
            { en: 'legalism', pt: 'legalismo', accept: ['legalism', 'legalismo', 'legalisme', 'gesetzlichkeit'] },
            { en: 'grace', pt: 'graça', es: 'gracia', accept: ['grace', 'graca', 'gracia', 'grazia', 'gnade'] },
            { en: 'bread', pt: 'pão', es: 'pan', accept: ['bread', 'pao', 'pan', 'pain', 'pane', 'brot'] },
            { en: 'cheerful', pt: 'alegria', es: 'alegre', accept: ['cheerful', 'alegria', 'alegre', 'com alegria', 'alegremente', 'joyeux', 'lieto', 'frohlich'] }
        ],
        '31': [
            { en: 'preservation', pt: 'preservação', es: 'preservación', accept: ['preservation', 'preservacao', 'preservacion', 'preservazione', 'bewahrung'] },
            { en: 'arrabon', pt: 'arrabon', accept: ['arrabon', 'penhor', 'garantia'] },
            { en: 'joy', pt: 'alegria', accept: ['joy', 'alegria', 'gozo', 'joie', 'gioia', 'freude'] },
            { en: 'faithful', pt: 'fiel', accept: ['faithful', 'fiel', 'fidele', 'fedele', 'treu'] },
            { en: 'know', pt: 'saibam', accept: ['know', 'saibam', 'saibais', 'saber', 'sepan', 'sachiez', 'sappiate', 'wisst'] }
        ],
        '32': [
            { en: 'ecclesiology', pt: 'eclesiologia', accept: ['ecclesiology', 'eclesiologia', 'ecclesiologie', 'ekklesiologie'] },
            { en: 'ekklesia', pt: 'ekklesia', accept: ['ekklesia', 'eclesia'] },
            { en: 'body', pt: 'corpo', es: 'cuerpo', accept: ['body', 'corpo', 'cuerpo', 'corps', 'leib', 'korper'] },
            { en: 'love', pt: 'amor', accept: ['love', 'amor', 'amour', 'amore', 'liebe'] },
            { en: 'Jerusalem', pt: 'Jerusalém', accept: ['jerusalem', 'gerusalemme'] }
        ],
        '33': [
            { en: 'Hegai', pt: 'Hegai', accept: ['hegai'] },
            { en: 'servant', pt: 'servo', es: 'siervo', accept: ['servant', 'servo', 'siervo', 'serviteur', 'diener'] },
            { en: 'order', pt: 'ordem', es: 'orden', accept: ['order', 'ordem', 'orden', 'ordre', 'ordine', 'ordnung'] },
            { en: 'restoration', pt: 'restauração', es: 'restauración', accept: ['restoration', 'repentance', 'restauracao', 'arrependimento', 'restauracion', 'restauration', 'restauro', 'wiederherstellung'] },
            { en: 'poimen', pt: 'poimen', accept: ['poimen'] }
        ],
        '34': [
            { en: 'eis', pt: 'eis', accept: ['eis'] },
            { en: 'remembrance', pt: 'memória', es: 'memoria', accept: ['remembrance', 'memory', 'memoria', 'lembranca', 'recuerdo', 'souvenir', 'ricordo', 'gedachtnis'] },
            { en: 'two', pt: 'duas', es: 'dos', accept: ['two', '2', 'duas', 'dois', 'dos', 'deux', 'due', 'zwei'] },
            { en: 'superstition', pt: 'superstição', es: 'superstición', accept: ['superstition', 'supersticao', 'supersticion', 'superstizione', 'aberglaube'] },
            { en: 'death', pt: 'morte', es: 'muerte', accept: ['death', 'morte', 'muerte', 'mort', 'tod'] }
        ],
        '35': [
            { en: 'beholding', pt: 'contemplando', accept: ['beholding', 'contemplating', 'contemplando', 'contemplar', 'mirando', 'contemplant', 'anschauen'] },
            { en: 'hospitality', pt: 'hospitalidade', es: 'hospitalidad', accept: ['hospitality', 'hospitalidade', 'hospitalidad', 'hospitalite', 'ospitalita', 'gastfreundschaft'] },
            { en: 'heart', pt: 'coração', es: 'corazón', accept: ['heart', 'coracao', 'corazon', 'coeur', 'cuore', 'herz'] },
            { en: 'delight', pt: 'prazer', es: 'deleite', accept: ['delight', 'prazer', 'deleite', 'plaisir', 'diletto', 'freude', 'lust'] },
            { en: 'sanctuary', pt: 'santuário', es: 'santuario', accept: ['sanctuary', 'santuario', 'sanctuaire', 'heiligtum'] }
        ],
        '36': [
            { en: 'liturgy', pt: 'liturgia', accept: ['liturgy', 'liturgia', 'liturgie'] },
            { en: 'doxology', pt: 'doxologia', accept: ['doxology', 'doxologia', 'doxologie', 'dossologia'] },
            { en: 'truth', pt: 'verdade', es: 'verdad', accept: ['truth', 'verdade', 'verdad', 'verite', 'verita', 'wahrheit'] },
            { en: 'awe', pt: 'reverência', es: 'reverencia', accept: ['awe', 'reverencia', 'temor', 'asombro', 'crainte', 'timore', 'ehrfurcht'] },
            { en: 'Amos', pt: 'Amós', accept: ['amos'] }
        ],
        '37': [
            { en: 'today', pt: 'hoje', es: 'hoy', accept: ['today', 'hoje', 'hoy', 'aujourd hui', 'oggi', 'heute'] },
            { en: 'home', pt: 'lar', es: 'hogar', accept: ['home', 'lar', 'casa', 'hogar', 'maison', 'heimat', 'zuhause'] },
            { en: 'once', pt: 'uma vez', es: 'una vez', accept: ['once', 'uma vez', 'uma so vez', 'una vez', 'une fois', 'una volta', 'einmal'] },
            { en: 'soul sleep', pt: 'sono da alma', es: 'sueño del alma', accept: ['soul sleep', 'sono da alma', 'sueno del alma', 'sommeil de l ame', 'sonno dell anima', 'seelenschlaf'] },
            { en: 'purgatory', pt: 'purgatório', es: 'purgatorio', accept: ['purgatory', 'purgatorio', 'purgatoire', 'fegefeuer'] }
        ],
        '38': [
            { en: 'harpazo', pt: 'harpazo', accept: ['harpazo'] },
            { en: 'Maranatha', pt: 'Maranata', accept: ['maranatha', 'maranata'] },
            { en: 'wrath', pt: 'ira', accept: ['wrath', 'ira', 'colere', 'zorn'] },
            { en: 'eye', pt: 'olhos', es: 'ojos', accept: ['eye', 'olhos', 'olho', 'ojo', 'ojos', 'oeil', 'occhio', 'auge'] },
            { en: 'purifies', pt: 'purifica', accept: ['purifies', 'purifica', 'purifie', 'reinigt'] }
        ],
        '39': [
            { en: 'ambassadors', pt: 'embaixadores', es: 'embajadores', accept: ['ambassadors', 'embaixadores', 'embajadores', 'ambassadeurs', 'ambasciatori', 'botschafter'] },
            { en: '7', pt: '7', accept: ['7', 'seven', 'sete', 'siete', 'sept', 'sette', 'sieben'] },
            { en: 'Daniel', pt: 'Daniel', accept: ['daniel', 'daniele'] },
            { en: '360', pt: '360', accept: ['360', 'trezentos e sessenta'] },
            { en: 'restrainer', pt: 'o que detém', es: 'el que detiene', accept: ['restrainer', 'o que detem', 'aquele que detem', 'detentor', 'represador', 'el que detiene', 'celui qui retient', 'chi trattiene', 'der aufhalter'] }
        ],
        '40': [
            { en: 'Mount of Olives', pt: 'Monte das Oliveiras', es: 'Monte de los Olivos', accept: ['olives', 'mount of olives', 'oliveiras', 'monte das oliveiras', 'monte de los olivos', 'mont des oliviers', 'monte degli ulivi', 'olberg'] },
            { en: 'Millennium', pt: 'Milênio', es: 'Milenio', accept: ['millennium', 'the millennium', 'milenio', 'o milenio', 'millenium', 'millennio', 'tausendjahriges reich'] },
            { en: 'premillennialism', pt: 'pré-milenismo', es: 'premilenarismo', accept: ['premillennialism', 'pre milenismo', 'premilenismo', 'premilenarismo', 'premillenarisme', 'premillenarismo', 'pramillenarismus'] },
            { en: 'breath', pt: 'sopro', es: 'aliento', accept: ['breath', 'sopro', 'aliento', 'souffle', 'soffio', 'hauch', 'atem'] },
            { en: 'Sabbath', pt: 'Sábado', accept: ['sabbath', 'sabado', 'sabat', 'sabbat', 'sabato'] }
        ],
        '41': [
            { en: 'Book of Life', pt: 'Livro da Vida', es: 'Libro de la Vida', accept: ['life', 'book of life', 'vida', 'livro da vida', 'libro de la vida', 'livre de vie', 'libro della vita', 'buch des lebens'] },
            { en: 'earth', pt: 'terra', es: 'tierra', accept: ['earth', 'terra', 'tierra', 'terre', 'erde'] },
            { en: 'tear', pt: 'lágrima', accept: ['tear', 'lagrima', 'larme', 'lacrima', 'trane'] },
            { en: 'gold', pt: 'ouro', es: 'oro', accept: ['gold', 'ouro', 'oro', 'or'] },
            { en: 'Come', pt: 'Vem', es: 'Ven', accept: ['come', 'vem', 'ven', 'viens', 'vieni', 'komm'] }
        ]
    };

    function normalizeAnswer(text) {
        return String(text || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[?.!,"'\u2018\u2019\u201c\u201d\-_]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function detectChapterNumber() {
        const sc = document.querySelector('script[data-teologia-cap]');
        if (sc) {
            const cap = sc.getAttribute('data-teologia-cap');
            if (cap) return cap.padStart(2, '0');
        }
        const m = decodeURIComponent(window.location.pathname || '').match(/\/(\d{2})-/);
        return m ? m[1] : null;
    }

    function patchExercise3() {
        const cap = detectChapterNumber();
        const bank = cap ? EX3_BANK[cap] : null;
        if (!bank || typeof window.checkSec3 !== 'function') return;

        window.normalize = normalizeAnswer;
        window.checkSec3 = function () {
            const lang = getActiveLang();
            const ui = EX3_UI[lang] || EX3_UI.en;
            let correct = 0;

            for (let i = 11; i <= 15; i++) {
                const input = document.querySelector(`.q${i}`);
                const fb = document.getElementById(`fb${i}`);
                if (!input || !fb) continue;

                const val = normalizeAnswer(input.value);
                const item = bank[i - 11];
                if (val === '') {
                    fb.textContent = ui.empty;
                    fb.className = 'feedback waiting notranslate';
                } else {
                    const ok = item.accept.some(acc => val === normalizeAnswer(acc));
                    const expectedLabel = item[lang] || item.en;
                    fb.textContent = ok ? ui.ok : `${ui.bad}"${expectedLabel}"`;
                    fb.className = `feedback ${ok ? 'correct' : 'incorrect'} notranslate`;
                    if (ok) correct++;
                }
            }

            if (typeof window.showSectionResult === 'function') {
                window.showSectionResult('res3', correct, 5);
            }
        };
    }

    function init() {
        injectFavicon();
        injectStyles();
        protectTheologicalTerms();
        mountSwitcherUI();
        patchExercise3();
        loadGoogleTranslateScript();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();