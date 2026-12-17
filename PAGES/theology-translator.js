/**
 * The Compass of Faith — Theology Translator (EN | PT | ES)
 * Lightweight drop-in script for GitHub Pages (all 41 lessons + hub).
 *
 * Features:
 * 1. Neo-brutalist EN | PT | ES switcher matching Light, Reading, and Dark modes.
 * 2. Protects Greek, Hebrew, Latin, and Bible-version terms with class="notranslate".
 * 3. Post-translation theological glossary fixer for Portuguese and Spanish.
 * 4. Persists chosen language across all 41 lessons via cookie + localStorage.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'preferredTheologyLang';

    // Terms preserved untouched in their original Greek, Hebrew, Latin, or proper form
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

    // Post-translation theological corrections (Google Translate quirks -> accurate theology)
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
            [/\bdesigrejada\b/gi, 'desigrejada'],
            [/\bo êxtase\b/g, 'o Arrebatamento'],
            [/\bdo êxtase\b/g, 'do Arrebatamento'],
            [/\bÊxtase\b/g, 'Arrebatamento'],
            [/\bInerrabilidade\b/g, 'Inerrância'],
            [/\binerrabilidade\b/g, 'inerrância'],
            [/\bA Bússola da Fé\b/g, 'A Bússola da Fé'],
            [/\bBússola de Fé\b/g, 'A Bússola da Fé'],
            [/\bCredobatismo\b/gi, 'Credobatismo'],
            [/\bPedobatismo\b/gi, 'Pedobatismo']
        ],
        es: [
            [/\bAlmuerzo del Señor\b/gi, 'Cena del Señor'],
            [/\bComida del Señor\b/gi, 'Cena del Señor'],
            [/\bSustitución de penalti\b/gi, 'Sustitución Penal'],
            [/\bsustitución de penalti\b/gi, 'sustitución penal'],
            [/\bpluralidad de mayores\b/gi, 'pluralidad de ancianos'],
            [/\bmayores y diáconos\b/gi, 'ancianos y diáconos'],
            [/\bel éxtasis\b/g, 'el Arrebatamiento'],
            [/\bdel éxtasis\b/g, 'del Arrebatamiento'],
            [/\bÉxtasis\b/g, 'Arrebatamiento'],
            [/\bInerrabilidad\b/g, 'Inerrancia'],
            [/\binerrabilidad\b/g, 'inerrancia'],
            [/\bLa Brújula de la Fe\b/g, 'La Brújula de la Fe']
        ]
    };

    function injectStyles() {
        const style = document.createElement('style');
        style.id = 'theology-translator-styles';
        style.textContent = `
            /* Hide default Google Translate bar & tooltips completely */
            .goog-te-banner-frame,
            iframe.goog-te-banner-frame,
            .skiptranslate > iframe,
            #goog-gt-tt,
            .goog-te-balloon-frame,
            .goog-tooltip,
            .goog-tooltip:hover {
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

            /* Neo-brutalist Language Switcher */
            .lang-controls-wrap {
                display: inline-flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 10px;
            }
            .lang-switcher {
                display: inline-flex;
                align-items: center;
                background-color: var(--surface, #FFFFFF);
                border: 2.5px solid var(--ink, #121212);
                border-radius: 10px;
                box-shadow: 3px 3px 0 var(--ink, #121212);
                overflow: hidden;
            }
            .lang-btn {
                font-family: inherit;
                font-size: 12.5px;
                font-weight: 800;
                letter-spacing: 0.03em;
                padding: 8px 11px;
                border: none;
                border-right: 2px solid var(--ink, #121212);
                background: transparent;
                color: var(--ink, #121212);
                cursor: pointer;
                transition: background-color 0.12s ease, color 0.12s ease;
            }
            .lang-btn:last-child {
                border-right: none;
            }
            .lang-btn:hover {
                background-color: var(--yellow, #FFD23F);
            }
            .lang-btn.active {
                background-color: var(--ink, #121212);
                color: var(--yellow, #FFD23F);
            }

            body.dark-mode .lang-switcher {
                border-color: #52525B;
                box-shadow: 4px 4px 0 #000000;
            }
            body.dark-mode .lang-btn {
                border-right-color: #52525B;
            }
            body.dark-mode .lang-btn:hover {
                background-color: #27272A;
            }
            body.dark-mode .lang-btn.active {
                background-color: #FFD23F;
                color: #121212;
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

        // Also protect footer name and theme select
        const themeSel = document.getElementById('themeSelect');
        if (themeSel) themeSel.classList.add('notranslate');
        const footer = document.querySelector('footer');
        if (footer) footer.classList.add('notranslate');
    }

    function getCookieLang() {
        const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/(pt|es)/);
        return match ? match[1] : null;
    }

    function getActiveLang() {
        return getCookieLang() || localStorage.getItem(STORAGE_KEY) || 'en';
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

    function updateButtons(lang) {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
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

        let node;
        while ((node = walker.nextNode())) {
            let val = node.nodeValue;
            let changed = false;
            for (const [regex, replacement] of rules) {
                if (regex.test(val)) {
                    val = val.replace(regex, replacement);
                    changed = true;
                }
            }
            if (changed) {
                node.nodeValue = val;
            }
        }
    }

    let fixTimer = null;
    let observer = null;

    function startGlossaryObserver(lang) {
        if (observer) observer.disconnect();
        if (lang === 'en') return;

        const scheduleFix = () => {
            clearTimeout(fixTimer);
            fixTimer = setTimeout(() => {
                if (observer) observer.disconnect();
                applyGlossaryFixes(lang);
                if (observer) {
                    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
                }
            }, 450);
        };

        observer = new MutationObserver(scheduleFix);
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        scheduleFix();
    }

    function triggerGoogleTranslate(lang, retries = 0) {
        const combo = document.querySelector('.goog-te-combo');
        if (combo) {
            combo.value = lang;
            combo.dispatchEvent(new Event('change'));
            startGlossaryObserver(lang);
        } else if (retries < 25) {
            setTimeout(() => triggerGoogleTranslate(lang, retries + 1), 200);
        }
    }

    function switchLanguage(lang) {
        const current = getActiveLang();
        localStorage.setItem(STORAGE_KEY, lang);
        setGoogleCookie(lang);
        updateButtons(lang);

        if (lang === 'en') {
            if (current !== 'en' || document.documentElement.classList.contains('translated-ltr')) {
                window.location.reload();
            }
            return;
        }

        triggerGoogleTranslate(lang);
    }

    function mountSwitcherUI() {
        const themeSelect = document.getElementById('themeSelect');
        if (!themeSelect) return;

        const switcher = document.createElement('div');
        switcher.className = 'lang-switcher notranslate';
        switcher.setAttribute('role', 'group');
        switcher.setAttribute('aria-label', 'Select language');

        const langs = [
            { code: 'en', label: 'EN', title: 'English (Original)' },
            { code: 'pt', label: 'PT', title: 'Português' },
            { code: 'es', label: 'ES', title: 'Español' }
        ];

        langs.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'lang-btn';
            btn.dataset.lang = item.code;
            btn.textContent = item.label;
            btn.title = item.title;
            btn.addEventListener('click', () => switchLanguage(item.code));
            switcher.appendChild(btn);
        });

        // Insert right next to themeSelect cleanly
        const parent = themeSelect.parentElement;
        if (parent && parent.classList.contains('topbar-actions')) {
            parent.insertBefore(switcher, themeSelect);
        } else {
            const wrapper = document.createElement('div');
            wrapper.className = 'lang-controls-wrap';
            parent.insertBefore(wrapper, themeSelect);
            wrapper.appendChild(switcher);
            wrapper.appendChild(themeSelect);
        }

        updateButtons(getActiveLang());
    }

    function loadGoogleTranslateScript() {
        const holder = document.createElement('div');
        holder.id = 'google_translate_element';
        holder.style.display = 'none';
        document.body.appendChild(holder);

        window.googleTranslateElementInit = function () {
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    includedLanguages: 'en,pt,es',
                    autoDisplay: false
                },
                'google_translate_element'
            );

            const savedLang = getActiveLang();
            if (savedLang && savedLang !== 'en') {
                setGoogleCookie(savedLang);
                triggerGoogleTranslate(savedLang);
            }
        };

        const script = document.createElement('script');
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
    }

    function init() {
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
