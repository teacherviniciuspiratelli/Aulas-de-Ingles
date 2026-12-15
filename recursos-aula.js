(function () {
    const scriptTag = document.currentScript;
    if (!scriptTag) return;

    // Configurações de Áudio
    const audioSrc = scriptTag.getAttribute('data-audio');
    const audioLabel = scriptTag.getAttribute('data-audio-label') || 'Ouvir Explicação (IA)';

    // Configurações de Quadrinhos (HQ)
    const comicPrefix = scriptTag.getAttribute('data-comic-prefix');
    const comicPages = parseInt(scriptTag.getAttribute('data-comic-pages') || '0', 10);
    const comicExt = scriptTag.getAttribute('data-comic-ext') || 'png';
    const comicLabel = scriptTag.getAttribute('data-comic-label') || 'Ler em Quadrinhos';

    if (!audioSrc && (!comicPrefix || !comicPages)) return;

    function initRecursos() {
        const heroInner = document.querySelector('.hero-inner') || document.querySelector('header');
        if (!heroInner) return;

        const lessonTitle = document.querySelector('.hero h1')?.textContent.trim() || document.title;

        // 1. Injeta o CSS unificado
        const style = document.createElement('style');
        style.textContent = `
            .ai-tools-bar {
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
                margin-top: 20px;
            }
            .ai-tool-btn {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                color: var(--ink, #121212);
                font-family: inherit;
                font-size: 14px;
                font-weight: 800;
                padding: 11px 18px;
                border: 2.5px solid var(--ink, #121212);
                border-radius: 12px;
                box-shadow: 4px 4px 0 var(--ink, #121212);
                cursor: pointer;
                transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.2s ease;
            }
            .ai-tool-btn:hover {
                transform: translate(-2px, -2px);
                box-shadow: 6px 6px 0 var(--ink, #121212);
            }
            .ai-tool-btn:active {
                transform: translate(2px, 2px);
                box-shadow: 2px 2px 0 var(--ink, #121212);
            }
            .ai-audio-trigger { background-color: var(--purple-bg, #E5D4FF); }
            .ai-audio-trigger.is-playing { background-color: var(--green-bg, #C8F7DC); }
            .ai-comic-trigger { background-color: var(--blue-bg, #CDE8FF); }

            .ai-tool-badge {
                color: #FFFFFF;
                font-size: 11px;
                font-weight: 800;
                text-transform: uppercase;
                padding: 3px 7px;
                border-radius: 6px;
                border: 1.5px solid var(--ink, #121212);
            }
            .badge-audio { background-color: var(--purple-strong, #7C3AED); }
            .ai-audio-trigger.is-playing .badge-audio { background-color: var(--green-strong, #10B981); }
            .badge-comic { background-color: var(--blue-strong, #2563EB); }

            /* Mini-player de Áudio */
            .ai-audio-dock {
                position: fixed;
                bottom: 16px;
                left: 50%;
                transform: translateX(-50%) translateY(140%);
                width: min(920px, calc(100% - 24px));
                background-color: var(--surface, #FFFFFF);
                color: var(--ink, #121212);
                border: 2.5px solid var(--ink, #121212);
                border-radius: 16px;
                box-shadow: 5px 5px 0 var(--ink, #121212);
                padding: 12px 16px;
                display: flex;
                align-items: center;
                gap: 14px;
                z-index: 9998;
                transition: transform 0.25s ease;
            }
            .ai-audio-dock.open { transform: translateX(-50%) translateY(0); }
            .ai-dock-play {
                width: 42px;
                height: 42px;
                flex-shrink: 0;
                border-radius: 10px;
                border: 2px solid var(--ink, #121212);
                background-color: var(--yellow, #FFD23F);
                color: var(--ink, #121212);
                font-size: 16px;
                cursor: pointer;
                display: grid;
                place-items: center;
                box-shadow: 2px 2px 0 var(--ink, #121212);
            }
            .ai-dock-middle { flex: 1; min-width: 0; }
            .ai-dock-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                font-size: 13px;
                font-weight: 800;
                margin-bottom: 4px;
            }
            .ai-dock-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .ai-dock-time { font-size: 12px; font-weight: 700; opacity: 0.8; flex-shrink: 0; }
            .ai-dock-range { width: 100%; accent-color: var(--purple-strong, #7C3AED); cursor: pointer; }
            .ai-dock-speed, .ai-dock-close {
                background-color: var(--bg, #FFF9EB);
                color: var(--ink, #121212);
                border: 2px solid var(--ink, #121212);
                border-radius: 8px;
                font-family: inherit;
                font-weight: 800;
                font-size: 12px;
                padding: 6px 10px;
                cursor: pointer;
                flex-shrink: 0;
            }
            body.audio-dock-active { padding-bottom: 92px; }

            /* Modal do Leitor de Quadrinhos */
            .comic-modal {
                position: fixed;
                inset: 0;
                background-color: rgba(18, 18, 22, 0.88);
                backdrop-filter: blur(4px);
                display: none;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 16px;
                z-index: 10000;
            }
            .comic-modal.open { display: flex; }
            .comic-dialog {
                width: min(1040px, 100%);
                max-height: 94vh;
                background-color: var(--surface, #FFFFFF);
                color: var(--ink, #121212);
                border: 3px solid var(--ink, #121212);
                border-radius: 18px;
                box-shadow: 7px 7px 0 #000000;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }
            .comic-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 12px 18px;
                background-color: var(--yellow, #FFD23F);
                border-bottom: 2.5px solid var(--ink, #121212);
            }
            .comic-header-title {
                font-family: 'Fredoka', sans-serif;
                font-size: 18px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .comic-close-btn {
                background-color: var(--coral, #FF595E);
                color: #FFFFFF;
                border: 2px solid var(--ink, #121212);
                border-radius: 8px;
                box-shadow: 2px 2px 0 var(--ink, #121212);
                width: 34px;
                height: 34px;
                font-size: 16px;
                cursor: pointer;
                display: grid;
                place-items: center;
            }
            .comic-stage {
                position: relative;
                flex: 1;
                background-color: #18181B;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                min-height: 260px;
                padding: 10px;
            }
            .comic-stage img {
                max-width: 100%;
                max-height: 70vh;
                width: auto;
                height: auto;
                border-radius: 8px;
                object-fit: contain;
                user-select: none;
            }
            .comic-controls {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 12px 18px;
                background-color: var(--bg, #FFF9EB);
                border-top: 2.5px solid var(--ink, #121212);
            }
            .comic-nav-btn {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                background-color: var(--surface, #FFFFFF);
                color: var(--ink, #121212);
                border: 2px solid var(--ink, #121212);
                border-radius: 10px;
                box-shadow: 3px 3px 0 var(--ink, #121212);
                font-family: inherit;
                font-size: 14px;
                font-weight: 800;
                padding: 9px 16px;
                cursor: pointer;
            }
            .comic-nav-btn:disabled {
                opacity: 0.4;
                cursor: not-allowed;
                box-shadow: none;
            }
            .comic-counter {
                font-size: 14px;
                font-weight: 800;
            }

            /* Modo Escuro */
            body.dark-mode .ai-tool-btn,
            body.dark-mode .ai-tool-badge,
            body.dark-mode .ai-audio-dock,
            body.dark-mode .ai-dock-speed,
            body.dark-mode .ai-dock-close,
            body.dark-mode .comic-dialog,
            body.dark-mode .comic-nav-btn,
            body.dark-mode .comic-close-btn {
                border-color: #52525B;
                box-shadow: 4px 4px 0 #000000;
            }
            body.dark-mode .ai-dock-play {
                background-color: #FFD23F;
                color: #121212;
                border-color: #52525B;
                box-shadow: 2px 2px 0 #000000;
            }
            body.dark-mode .comic-header,
            body.dark-mode .comic-controls {
                border-color: #3F3F46;
            }

            @media (max-width: 600px) {
                .ai-tool-btn { flex: 1 1 100%; justify-content: center; }
                .comic-nav-btn span { display: none; }
                .comic-stage img { max-height: 62vh; }
            }
        `;
        document.head.appendChild(style);

        const toolsBar = document.createElement('div');
        toolsBar.className = 'ai-tools-bar';
        heroInner.appendChild(toolsBar);

        // 2. MÓDULO DE ÁUDIO
        if (audioSrc) {
            const triggerBtn = document.createElement('button');
            triggerBtn.type = 'button';
            triggerBtn.className = 'ai-tool-btn ai-audio-trigger';
            triggerBtn.innerHTML = `
                <i class="fa-solid fa-headphones"></i>
                <span class="ai-trigger-text">${audioLabel}</span>
                <span class="ai-tool-badge badge-audio">Áudio</span>
            `;
            toolsBar.appendChild(triggerBtn);

            const audio = new Audio(audioSrc);
            audio.preload = 'metadata';

            const dock = document.createElement('div');
            dock.className = 'ai-audio-dock';
            dock.innerHTML = `
                <button type="button" class="ai-dock-play" aria-label="Tocar ou pausar">
                    <i class="fa-solid fa-play"></i>
                </button>
                <div class="ai-dock-middle">
                    <div class="ai-dock-header">
                        <span class="ai-dock-title">🎧 Áudio IA · ${lessonTitle}</span>
                        <span class="ai-dock-time">00:00 / 00:00</span>
                    </div>
                    <input type="range" class="ai-dock-range" min="0" max="100" value="0" step="0.1" aria-label="Progresso">
                </div>
                <button type="button" class="ai-dock-speed" title="Velocidade">1x</button>
                <button type="button" class="ai-dock-close" aria-label="Fechar player">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
            document.body.appendChild(dock);

            const playBtn = dock.querySelector('.ai-dock-play');
            const playIcon = playBtn.querySelector('i');
            const timeEl = dock.querySelector('.ai-dock-time');
            const rangeEl = dock.querySelector('.ai-dock-range');
            const speedBtn = dock.querySelector('.ai-dock-speed');
            const closeBtn = dock.querySelector('.ai-dock-close');
            const triggerText = triggerBtn.querySelector('.ai-trigger-text');
            const triggerIcon = triggerBtn.querySelector('i');

            const speeds = [1, 1.25, 1.5, 2];
            let speedIndex = 0;

            const fmt = (sec) => {
                if (!isFinite(sec)) return '00:00';
                return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
            };

            const syncUI = () => {
                const playing = !audio.paused;
                playIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
                triggerIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-headphones';
                triggerText.textContent = playing ? 'Ouvindo explicação...' : audioLabel;
                triggerBtn.classList.toggle('is-playing', playing);
            };

            const togglePlay = () => {
                dock.classList.add('open');
                document.body.classList.add('audio-dock-active');
                audio.paused ? audio.play() : audio.pause();
            };

            triggerBtn.addEventListener('click', togglePlay);
            playBtn.addEventListener('click', togglePlay);
            audio.addEventListener('play', syncUI);
            audio.addEventListener('pause', syncUI);
            audio.addEventListener('ended', syncUI);
            audio.addEventListener('loadedmetadata', () => {
                timeEl.textContent = `00:00 / ${fmt(audio.duration)}`;
            });
            audio.addEventListener('timeupdate', () => {
                if (!audio.duration) return;
                rangeEl.value = (audio.currentTime / audio.duration) * 100;
                timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
            });
            rangeEl.addEventListener('input', () => {
                if (audio.duration) audio.currentTime = (rangeEl.value / 100) * audio.duration;
            });
            speedBtn.addEventListener('click', () => {
                speedIndex = (speedIndex + 1) % speeds.length;
                audio.playbackRate = speeds[speedIndex];
                speedBtn.textContent = speeds[speedIndex] + 'x';
            });
            closeBtn.addEventListener('click', () => {
                audio.pause();
                dock.classList.remove('open');
                document.body.classList.remove('audio-dock-active');
            });
        }

        // 3. MÓDULO DE QUADRINHOS (HQ)
        if (comicPrefix && comicPages > 0) {
            const comicBtn = document.createElement('button');
            comicBtn.type = 'button';
            comicBtn.className = 'ai-tool-btn ai-comic-trigger';
            comicBtn.innerHTML = `
                <i class="fa-solid fa-book-open"></i>
                <span>${comicLabel}</span>
                <span class="ai-tool-badge badge-comic">HQ · ${comicPages} págs</span>
            `;
            toolsBar.appendChild(comicBtn);

            const modal = document.createElement('div');
            modal.className = 'comic-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.innerHTML = `
                <div class="comic-dialog">
                    <div class="comic-header">
                        <div class="comic-header-title">
                            <i class="fa-solid fa-book-open"></i>
                            <span>HQ · ${lessonTitle}</span>
                        </div>
                        <button type="button" class="comic-close-btn" aria-label="Fechar quadrinho">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    <div class="comic-stage">
                        <img src="" alt="Página do quadrinho">
                    </div>
                    <div class="comic-controls">
                        <button type="button" class="comic-nav-btn comic-prev">
                            <i class="fa-solid fa-chevron-left"></i>
                            <span>Anterior</span>
                        </button>
                        <div class="comic-counter">Página 1 de ${comicPages}</div>
                        <button type="button" class="comic-nav-btn comic-next">
                            <span>Próxima</span>
                            <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            const imgEl = modal.querySelector('.comic-stage img');
            const prevBtn = modal.querySelector('.comic-prev');
            const nextBtn = modal.querySelector('.comic-next');
            const counterEl = modal.querySelector('.comic-counter');
            const closeBtn = modal.querySelector('.comic-close-btn');
            const stageEl = modal.querySelector('.comic-stage');

            let currentPage = 1;

            function getPageUrl(num) {
                return `${comicPrefix}${num}.${comicExt}`;
            }

            function renderPage(num) {
                currentPage = Math.max(1, Math.min(comicPages, num));
                imgEl.src = getPageUrl(currentPage);
                imgEl.alt = `${lessonTitle} - Quadrinho página ${currentPage} de ${comicPages}`;
                counterEl.textContent = `Página ${currentPage} de ${comicPages}`;
                prevBtn.disabled = currentPage === 1;
                nextBtn.disabled = currentPage === comicPages;

                // Pré-carrega a próxima página em segundo plano para ficar instantâneo
                if (currentPage < comicPages) {
                    const preload = new Image();
                    preload.src = getPageUrl(currentPage + 1);
                }
            }

            function openComic() {
                modal.classList.add('open');
                document.body.style.overflow = 'hidden';
                renderPage(currentPage);
            }

            function closeComic() {
                modal.classList.remove('open');
                document.body.style.overflow = '';
            }

            comicBtn.addEventListener('click', openComic);
            closeBtn.addEventListener('click', closeComic);
            prevBtn.addEventListener('click', () => renderPage(currentPage - 1));
            nextBtn.addEventListener('click', () => renderPage(currentPage + 1));

            // Fecha ao clicar fora do card
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeComic();
            });

            // Navegação pelo teclado
            document.addEventListener('keydown', (e) => {
                if (!modal.classList.contains('open')) return;
                if (e.key === 'Escape') closeComic();
                if (e.key === 'ArrowRight') renderPage(currentPage + 1);
                if (e.key === 'ArrowLeft') renderPage(currentPage - 1);
            });

            // Navegação por swipe (arrastar o dedo no celular)
            let touchStartX = 0;
            stageEl.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });
            stageEl.addEventListener('touchend', (e) => {
                const diff = e.changedTouches[0].screenX - touchStartX;
                if (Math.abs(diff) > 50) {
                    diff < 0 ? renderPage(currentPage + 1) : renderPage(currentPage - 1);
                }
            }, { passive: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRecursos);
    } else {
        initRecursos();
    }
})();
