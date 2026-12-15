(function () {
    const scriptTag = document.currentScript;
    const audioSrc = scriptTag?.getAttribute('data-audio');
    const customLabel = scriptTag?.getAttribute('data-label') || 'Estude ouvindo · Explicação em Áudio (IA)';

    if (!audioSrc) return;

    function initAudioLesson() {
        const heroInner = document.querySelector('.hero-inner') || document.querySelector('header');
        if (!heroInner) return;

        const lessonTitle = document.querySelector('.hero h1')?.textContent.trim() || document.title;

        // 1. Injeta o CSS no padrão visual da página (Claro, Leitura e Escuro)
        const style = document.createElement('style');
        style.textContent = `
            .ai-audio-trigger {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                margin-top: 20px;
                background-color: var(--purple-bg, #E5D4FF);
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
            .ai-audio-trigger:hover {
                transform: translate(-2px, -2px);
                box-shadow: 6px 6px 0 var(--ink, #121212);
            }
            .ai-audio-trigger:active {
                transform: translate(2px, 2px);
                box-shadow: 2px 2px 0 var(--ink, #121212);
            }
            .ai-audio-trigger.is-playing {
                background-color: var(--green-bg, #C8F7DC);
            }
            .ai-audio-badge {
                background-color: var(--purple-strong, #7C3AED);
                color: #FFFFFF;
                font-size: 11px;
                font-weight: 800;
                text-transform: uppercase;
                padding: 3px 7px;
                border-radius: 6px;
                border: 1.5px solid var(--ink, #121212);
            }
            .ai-audio-trigger.is-playing .ai-audio-badge {
                background-color: var(--green-strong, #10B981);
            }

            /* Mini-player fixo no rodapé */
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
                z-index: 9999;
                transition: transform 0.25s ease;
            }
            .ai-audio-dock.open {
                transform: translateX(-50%) translateY(0);
            }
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
            .ai-dock-middle {
                flex: 1;
                min-width: 0;
            }
            .ai-dock-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                font-size: 13px;
                font-weight: 800;
                margin-bottom: 4px;
            }
            .ai-dock-title {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .ai-dock-time {
                font-size: 12px;
                font-weight: 700;
                opacity: 0.8;
                flex-shrink: 0;
            }
            .ai-dock-range {
                width: 100%;
                accent-color: var(--purple-strong, #7C3AED);
                cursor: pointer;
            }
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
            .ai-dock-close {
                padding: 6px 9px;
            }

            /* Ajustes para Modo Escuro */
            body.dark-mode .ai-audio-trigger,
            body.dark-mode .ai-audio-dock,
            body.dark-mode .ai-dock-play,
            body.dark-mode .ai-dock-speed,
            body.dark-mode .ai-dock-close,
            body.dark-mode .ai-audio-badge {
                border-color: #52525B;
                box-shadow: 4px 4px 0 #000000;
            }
            body.dark-mode .ai-dock-play {
                background-color: #FFD23F;
                color: #121212;
                box-shadow: 2px 2px 0 #000000;
            }

            body.audio-dock-active {
                padding-bottom: 92px;
            }

            @media (max-width: 600px) {
                .ai-audio-dock {
                    padding: 10px 12px;
                    gap: 10px;
                }
                .ai-audio-trigger {
                    width: 100%;
                    justify-content: center;
                }
            }
        `;
        document.head.appendChild(style);

        // 2. Cria o botão no cabeçalho
        const triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.className = 'ai-audio-trigger';
        triggerBtn.innerHTML = `
            <i class="fa-solid fa-headphones"></i>
            <span class="ai-trigger-text">${customLabel}</span>
            <span class="ai-audio-badge">IA</span>
        `;
        heroInner.appendChild(triggerBtn);

        // 3. Cria o mini-player fixo e o elemento <audio>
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
                <input type="range" class="ai-dock-range" min="0" max="100" value="0" step="0.1" aria-label="Progresso do áudio">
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

        function formatTime(sec) {
            if (!isFinite(sec)) return '00:00';
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }

        function syncUI() {
            const playing = !audio.paused;
            playIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
            triggerIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-headphones';
            triggerText.textContent = playing ? 'Ouvindo explicação da aula...' : customLabel;
            triggerBtn.classList.toggle('is-playing', playing);
        }

        function togglePlay() {
            dock.classList.add('open');
            document.body.classList.add('audio-dock-active');
            if (audio.paused) {
                audio.play();
            } else {
                audio.pause();
            }
        }

        triggerBtn.addEventListener('click', togglePlay);
        playBtn.addEventListener('click', togglePlay);

        audio.addEventListener('play', syncUI);
        audio.addEventListener('pause', syncUI);
        audio.addEventListener('ended', syncUI);

        audio.addEventListener('loadedmetadata', () => {
            timeEl.textContent = `00:00 / ${formatTime(audio.duration)}`;
        });

        audio.addEventListener('timeupdate', () => {
            if (!audio.duration) return;
            rangeEl.value = (audio.currentTime / audio.duration) * 100;
            timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
        });

        rangeEl.addEventListener('input', () => {
            if (audio.duration) {
                audio.currentTime = (rangeEl.value / 100) * audio.duration;
            }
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

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAudioLesson);
    } else {
        initAudioLesson();
    }
})();
