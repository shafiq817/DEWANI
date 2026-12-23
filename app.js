/* ============================================================
   LOVE EYE — Interactive Cinema, Eyes & Keepsake Script
   ============================================================
   Optional quick personalization:
   1. Edit CONFIG below directly, OR
   2. Share a URL with query params, e.g.:
      index.html?to=Aisha
   ============================================================ */

const CONFIG = {
    recipientName: "",          // e.g. "Aisha" (leave blank for "Your")
    defaultRotation: -90,       // Upright orientation for her-eyes.mp4
};

const SHAYARI = [
    {
        start: 0.0,
        end: 2.0,
        label: "0:00",
        hindi: "उसकी आंखें…",
        roman: "Uski aankhein…",
        en: "“Her eyes…”",
    },
    {
        start: 2.0,
        end: 4.7,
        label: "0:02",
        hindi: "बहुत प्यारी थी…",
        roman: "Bahut pyari thi…",
        en: "“were so impossibly lovely…”",
    },
    {
        start: 4.7,
        end: 7.4,
        label: "0:05",
        hindi: "जब मैंने पहली बार उनमें देखा था",
        roman: "Jab maine pehli baar unme dekha tha",
        en: "“When I looked into them for the very first time,”",
    },
    {
        start: 7.4,
        end: 10.4,
        label: "0:07",
        hindi: "तो ऐसा लगा मानो सारा जहां भूलकर",
        roman: "Toh aisa laga maano sara jahan bhulkar",
        en: "“it felt like forgetting the entire world,”",
    },
    {
        start: 10.4,
        end: 15.0,
        label: "0:10",
        hindi: "बस उन्हें देखता रहूं…",
        roman: "Bas unhe dekhta rahun…",
        en: "“just to keep gazing at them forever…”",
    },
];

(() => {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------
       1. Personalization (CONFIG + URL params)
       ---------------------------------------------------------- */
    function applyPersonalization() {
        const params = new URLSearchParams(window.location.search);
        const to = (params.get("to") || CONFIG.recipientName || "").trim();

        const inlineTarget = document.querySelector("[data-recipient-inline]");
        const eyebrowTarget = document.querySelector("[data-dedication-eyebrow]");

        if (to) {
            if (inlineTarget) inlineTarget.textContent = `${to}’s`;
            if (eyebrowTarget) eyebrowTarget.textContent = `Made Just For ${to}`;
            document.title = `Love Eye — For ${to}`;
        }
    }

    /* ----------------------------------------------------------
       2. Helpers
       ---------------------------------------------------------- */
    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
        const total = Math.floor(seconds);
        const mins = Math.floor(total / 60);
        const secs = total % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    }

    /* ----------------------------------------------------------
       3. Burst particles (tiny crisp SVG hearts & sparkles)
       ---------------------------------------------------------- */
    const burstLayer = document.getElementById("burstLayer");

    function spawnHeartBurst(originX, originY, count = 12) {
        if (!burstLayer || prefersReducedMotion) return;

        for (let i = 0; i < count; i++) {
            const el = document.createElement("span");
            el.className = "burst-particle";

            const isSpark = i % 3 === 0;
            const size = isSpark ? 10 + Math.random() * 8 : 11 + Math.random() * 14;
            el.style.width = `${size}px`;
            el.style.height = `${size}px`;
            el.style.color = isSpark ? "#f5e2c6" : i % 2 === 0 ? "#ff5d84" : "#ffc8d6";

            el.innerHTML = isSpark
                ? `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6L12 1z" fill="currentColor"/></svg>`
                : `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 20.5C12 20.5 1.5 13.8 1.5 7.2 1.5 3.6 4.4 1 7.8 1c2 0 3.5 1.1 4.2 2.7C12.7 2.1 14.2 1 16.2 1c3.4 0 6.3 2.6 6.3 6.2 0 6.6-10.5 13.3-10.5 13.3z" fill="currentColor"/></svg>`;

            burstLayer.appendChild(el);

            const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.9;
            const distance = 65 + Math.random() * 135;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance - 24;
            const rotate = (Math.random() - 0.5) * 90;
            const duration = 900 + Math.random() * 650;

            const anim = el.animate(
                [
                    { transform: `translate3d(${originX - size / 2}px, ${originY - size / 2}px, 0) scale(0.35) rotate(0deg)`, opacity: 0 },
                    { transform: `translate3d(${originX - size / 2 + dx * 0.25}px, ${originY - size / 2 + dy * 0.3}px, 0) scale(1.08) rotate(${rotate * 0.3}deg)`, opacity: 1, offset: 0.22 },
                    { transform: `translate3d(${originX - size / 2 + dx}px, ${originY - size / 2 + dy}px, 0) scale(0.6) rotate(${rotate}deg)`, opacity: 0 },
                ],
                {
                    duration,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    fill: "forwards",
                }
            );

            anim.onfinish = () => el.remove();
        }
    }

    /* ----------------------------------------------------------
       4. Ambient Stardust & Rose Ember Canvas
       ---------------------------------------------------------- */
    function initAmbientCanvas() {
        const canvas = document.getElementById("ambientCanvas");
        if (!canvas || prefersReducedMotion) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let dpr = 1;
        const pointer = { x: 0.5, y: 0.5 };
        const particles = [];

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function seed() {
            particles.length = 0;
            const count = Math.min(58, Math.max(24, Math.floor((width * height) / 26000)));
            for (let i = 0; i < count; i++) {
                const warm = i % 3 === 0;
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: warm ? 0.9 + Math.random() * 1.9 : 0.6 + Math.random() * 1.4,
                    vy: -(0.12 + Math.random() * 0.26),
                    vx: (Math.random() - 0.5) * 0.14,
                    alpha: 0.18 + Math.random() * 0.45,
                    phase: Math.random() * Math.PI * 2,
                    color: warm ? "232, 199, 155" : "255, 162, 188",
                });
            }
        }

        resize();
        seed();

        window.addEventListener("resize", () => {
            resize();
            seed();
        });

        window.addEventListener(
            "pointermove",
            (e) => {
                pointer.x = e.clientX / Math.max(1, width);
                pointer.y = e.clientY / Math.max(1, height);
            },
            { passive: true }
        );

        let lastTime = 0;
        function tick(time) {
            const dt = Math.min(32, time - lastTime || 16) / 16;
            lastTime = time;

            ctx.clearRect(0, 0, width, height);

            const driftX = (pointer.x - 0.5) * 14;
            const driftY = (pointer.y - 0.5) * 10;

            for (const p of particles) {
                p.y += p.vy * dt;
                p.x += p.vx * dt;
                p.phase += 0.018 * dt;

                if (p.y < -12) {
                    p.y = height + 12;
                    p.x = Math.random() * width;
                }
                if (p.x < -12) p.x = width + 12;
                if (p.x > width + 12) p.x = -12;

                const twinkle = 0.6 + 0.4 * Math.sin(p.phase);
                const alpha = p.alpha * twinkle;
                const px = p.x + driftX * (p.r * 0.35);
                const py = p.y + driftY * (p.r * 0.35);

                const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 4.5);
                grad.addColorStop(0, `rgba(${p.color}, ${alpha})`);
                grad.addColorStop(1, `rgba(${p.color}, 0)`);

                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(px, py, p.r * 4.5, 0, Math.PI * 2);
                ctx.fill();
            }

            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    /* ----------------------------------------------------------
       5. Cinema Player + Synchronized Shayari
       ---------------------------------------------------------- */
    const video = document.getElementById("loveVideo");
    const viewport = document.getElementById("videoViewport");
    const stageWrap = document.getElementById("cinemaStageWrap");
    const cinemaFrame = document.getElementById("cinemaFrame");
    const ambilightCanvas = document.getElementById("ambilightCanvas");
    const metaStatusLabel = document.getElementById("metaStatusLabel");
    const metaSpecsLabel = document.getElementById("metaSpecsLabel");
    const tapFeedback = document.getElementById("tapFeedback");
    const centerPlayBtn = document.getElementById("centerPlayBtn");
    const playPauseBtn = document.getElementById("playPauseBtn");
    const muteBtn = document.getElementById("muteBtn");
    const navAudioToggle = document.getElementById("navAudioToggle");
    const unmutePrompt = document.getElementById("unmutePrompt");
    const speedBtn = document.getElementById("speedBtn");
    const gradeBtn = document.getElementById("gradeBtn");
    const gradeLabel = document.getElementById("gradeLabel");
    const restartBtn = document.getElementById("restartBtn");
    const rotateBtn = document.getElementById("rotateBtn");
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    const progressTrack = document.getElementById("progressTrack");
    const progressTicks = document.getElementById("progressTicks");
    const progressFill = document.getElementById("progressFill");
    const progressThumb = document.getElementById("progressThumb");
    const scrubTooltip = document.getElementById("scrubTooltip");
    const currentTimeEl = document.getElementById("currentTime");
    const totalTimeEl = document.getElementById("totalTime");

    const captionWrap = document.getElementById("captionDisplay");
    const captionHindi = document.getElementById("captionHindi");
    const captionRoman = document.getElementById("captionRoman");
    const captionEn = document.getElementById("captionEn");
    const captionCueFill = document.getElementById("captionCueFill");
    const chapterDotsContainer = document.getElementById("chapterDots");
    const versesGrid = document.getElementById("versesGrid");

    const theaterModal = document.getElementById("theaterModal");
    const theaterSlot = document.getElementById("theaterSlot");
    const theaterCaption = document.getElementById("theaterCaption");
    const closeTheaterBtn = document.getElementById("closeTheaterBtn");

    let activeCueIdx = -1;
    let controlsTimer = null;
    const rotations = [-90, 0, 90, 180];
    let rotationIdx = Math.max(0, rotations.indexOf(CONFIG.defaultRotation));
    if (viewport) viewport.dataset.rotation = String(rotations[rotationIdx]);

    // Color grade & slow-mo state
    const grades = [
        { id: "velvet", label: "Velvet" },
        { id: "warm", label: "Warm" },
        { id: "original", label: "Original" },
    ];
    let gradeIdx = 0;
    let slowMo = false;

    function updateMetaSpecs() {
        if (!metaSpecsLabel) return;
        const speedText = slowMo ? "0.75×" : "1×";
        metaSpecsLabel.textContent = `${grades[gradeIdx].label.toUpperCase()} · ${speedText}`;
    }

    function flashTapFeedback(isPlayAction) {
        if (!tapFeedback) return;
        tapFeedback.classList.remove("is-flashing", "flash-play", "flash-pause");
        void tapFeedback.offsetWidth;
        tapFeedback.classList.add(isPlayAction ? "flash-play" : "flash-pause", "is-flashing");
    }

    function renderProgressTicks(durationSec) {
        if (!progressTicks) return;
        const dur = durationSec > 0 ? durationSec : 13.7;
        progressTicks.innerHTML = "";
        SHAYARI.forEach((cue, i) => {
            if (i === 0) return;
            const tick = document.createElement("span");
            tick.className = "progress-tick";
            tick.style.left = `${Math.min(98, (cue.start / dur) * 100)}%`;
            progressTicks.appendChild(tick);
        });
    }
    renderProgressTicks(13.7);

    // Build chapter dots & verse cards
    const dotButtons = [];
    const verseCards = [];

    SHAYARI.forEach((cue, idx) => {
        if (chapterDotsContainer) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "chapter-dot";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", `Jump to ${cue.roman}`);
            dot.addEventListener("click", () => seekAndPlay(cue.start));
            chapterDotsContainer.appendChild(dot);
            dotButtons.push(dot);
        }

        if (versesGrid) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "verse-card";
            card.innerHTML = `
                <span class="verse-meta">
                    <span>0${idx + 1}</span>
                    <span>${cue.label}</span>
                </span>
                <span class="verse-hindi">${cue.hindi}</span>
                <span class="verse-roman">${cue.roman}</span>
                <span class="verse-en">${cue.en}</span>
            `;
            card.addEventListener("click", () => {
                document.getElementById("film")?.scrollIntoView({ behavior: "smooth", block: "center" });
                seekAndPlay(cue.start);
            });
            versesGrid.appendChild(card);
            verseCards.push(card);
        }
    });

    function setActiveCue(idx) {
        if (idx === activeCueIdx || idx < 0 || idx >= SHAYARI.length) return;
        activeCueIdx = idx;
        const cue = SHAYARI[idx];

        dotButtons.forEach((btn, i) => {
            btn.classList.toggle("is-active", i === idx);
            btn.setAttribute("aria-selected", i === idx ? "true" : "false");
        });
        verseCards.forEach((card, i) => {
            card.classList.toggle("is-current", i === idx);
        });

        if (theaterCaption) {
            theaterCaption.textContent = `${cue.roman}  —  ${cue.en.replace(/[“”]/g, "")}`;
        }

        if (!captionWrap) return;
        captionWrap.classList.add("is-swapping");
        window.setTimeout(() => {
            if (captionHindi) captionHindi.textContent = cue.hindi;
            if (captionRoman) captionRoman.textContent = cue.roman;
            if (captionEn) captionEn.textContent = cue.en;
            captionWrap.classList.remove("is-swapping");
        }, 180);
    }

    function updatePlayingUI() {
        if (!video) return;
        const playing = !video.paused && !video.ended;
        viewport?.classList.toggle("is-playing", playing);
        stageWrap?.classList.toggle("is-playing", playing);
        playPauseBtn?.classList.toggle("is-paused", !playing);
        playPauseBtn?.setAttribute("aria-label", playing ? "Pause film" : "Play film");
        if (metaStatusLabel) metaStatusLabel.textContent = playing ? "NOW PLAYING" : "PAUSED";

        if (navAudioToggle) {
            navAudioToggle.classList.toggle("is-playing", playing && !video.muted);
        }
    }

    function updateMuteUI() {
        if (!video) return;
        const muted = video.muted;
        muteBtn?.classList.toggle("is-muted", muted);
        muteBtn?.setAttribute("aria-label", muted ? "Unmute film" : "Mute film");

        if (navAudioToggle) {
            navAudioToggle.classList.toggle("is-muted", muted);
            navAudioToggle.setAttribute("aria-pressed", muted ? "false" : "true");
            const label = navAudioToggle.querySelector(".nav-audio-label");
            if (label) label.textContent = muted ? "Muted" : "Sound";
        }
        if (unmutePrompt) {
            unmutePrompt.hidden = !muted || document.body.classList.contains("is-sealed");
        }
        updatePlayingUI();
    }

    async function startVideo(withSound = true) {
        if (!video) return;
        video.muted = !withSound;
        updateMuteUI();
        try {
            await video.play();
        } catch {
            // Browser blocked unmuted autoplay; fall back gracefully to muted
            video.muted = true;
            updateMuteUI();
            try {
                await video.play();
            } catch {
                // Ready for manual play tap
            }
        }
        updatePlayingUI();
    }

    function togglePlay(withFlash = false) {
        if (!video) return;
        const willPlay = video.paused || video.ended;
        if (willPlay) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
        if (withFlash) flashTapFeedback(willPlay);
        flashControls();
    }

    function toggleMute() {
        if (!video) return;
        video.muted = !video.muted;
        if (!video.muted && video.paused) {
            video.play().catch(() => {});
        }
        updateMuteUI();
        flashControls();
    }

    function seekAndPlay(timeSec) {
        if (!video) return;
        video.currentTime = Math.max(0, Math.min(video.duration || 13.7, timeSec));
        video.play().catch(() => {});
        flashControls();
    }

    function flashControls() {
        if (!viewport) return;
        viewport.classList.add("show-controls");
        window.clearTimeout(controlsTimer);
        controlsTimer = window.setTimeout(() => {
            viewport.classList.remove("show-controls");
        }, 2600);
    }

    if (video) {
        setActiveCue(0);
        updateMetaSpecs();
        updatePlayingUI();

        video.addEventListener("loadedmetadata", () => {
            if (totalTimeEl) totalTimeEl.textContent = formatTime(video.duration);
            renderProgressTicks(video.duration);
        });

        video.addEventListener("play", updatePlayingUI);
        video.addEventListener("pause", updatePlayingUI);
        video.addEventListener("ended", updatePlayingUI);

        video.addEventListener("timeupdate", () => {
            const dur = video.duration || 13.7;
            const cur = video.currentTime || 0;
            const pct = Math.min(100, Math.max(0, (cur / dur) * 100));

            if (progressFill) progressFill.style.width = `${pct}%`;
            if (progressThumb) progressThumb.style.left = `${pct}%`;
            if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(Math.round(pct)));
            if (currentTimeEl) currentTimeEl.textContent = formatTime(cur);

            const cueIdx = SHAYARI.findIndex((c) => cur >= c.start && cur < c.end);
            if (cueIdx !== -1) {
                setActiveCue(cueIdx);
                const cue = SHAYARI[cueIdx];
                const cueEnd = Math.min(dur, cue.end);
                const cuePct = Math.min(100, Math.max(0, ((cur - cue.start) / Math.max(0.2, cueEnd - cue.start)) * 100));
                if (captionCueFill) captionCueFill.style.width = `${cuePct}%`;
            }
        });
    }

    // Real-time Ambilight backlight sampling from live rotated video
    (function initAmbilight() {
        if (!ambilightCanvas || !video || prefersReducedMotion) return;
        const ctx = ambilightCanvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        let lastSample = 0;
        let failed = false;

        function drawAmbilight(ts) {
            if (!failed && ts - lastSample > 55 && !video.paused && video.readyState >= 2) {
                lastSample = ts;
                const w = ambilightCanvas.width;
                const h = ambilightCanvas.height;
                const rot = rotations[rotationIdx];
                try {
                    ctx.save();
                    ctx.translate(w / 2, h / 2);
                    ctx.rotate((rot * Math.PI) / 180);
                    if (rot === -90 || rot === 90) {
                        ctx.drawImage(video, -h / 2, -w / 2, h, w);
                    } else {
                        ctx.drawImage(video, -w / 2, -h / 2, w, h);
                    }
                    ctx.restore();
                    stageWrap?.classList.add("has-ambilight");
                } catch {
                    failed = true;
                }
            }
            requestAnimationFrame(drawAmbilight);
        }

        requestAnimationFrame(drawAmbilight);
    })();

    // Subtle 3D bezel tilt & moving glass specular highlight on desktop
    (function initCinemaTilt() {
        if (!cinemaFrame || prefersReducedMotion) return;
        const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (!canHover) return;

        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;

        cinemaFrame.addEventListener("pointermove", (e) => {
            if (document.body.classList.contains("modal-open")) return;
            const rect = cinemaFrame.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
            const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
            cinemaFrame.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
            cinemaFrame.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
            targetY = (nx - 0.5) * 3.8;
            targetX = (0.5 - ny) * 2.8;
        });

        cinemaFrame.addEventListener("pointerleave", () => {
            targetX = 0;
            targetY = 0;
        });

        function tickTilt() {
            curX += (targetX - curX) * 0.08;
            curY += (targetY - curY) * 0.08;
            if (!document.body.classList.contains("is-sealed") && !document.body.classList.contains("modal-open")) {
                cinemaFrame.style.transform = `rotateX(${curX.toFixed(2)}deg) rotateY(${curY.toFixed(2)}deg)`;
            }
            requestAnimationFrame(tickTilt);
        }
        requestAnimationFrame(tickTilt);
    })();

    viewport?.addEventListener("click", (e) => {
        if (e.target.closest(".video-controls") || e.target.closest(".center-play-btn") || e.target.closest(".unmute-prompt")) return;
        togglePlay(true);
    });

    centerPlayBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePlay(false);
    });
    playPauseBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePlay(false);
    });
    muteBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleMute();
    });
    navAudioToggle?.addEventListener("click", toggleMute);
    unmutePrompt?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!video) return;
        video.muted = false;
        video.play().catch(() => {});
        updateMuteUI();
    });

    speedBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!video) return;
        slowMo = !slowMo;
        video.playbackRate = slowMo ? 0.75 : 1;
        if ("preservesPitch" in video) video.preservesPitch = true;
        if ("webkitPreservesPitch" in video) video.webkitPreservesPitch = true;
        speedBtn.innerHTML = slowMo ? "0.75&times;" : "1&times;";
        speedBtn.classList.toggle("is-active", slowMo);
        updateMetaSpecs();
        flashControls();
    });

    gradeBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        gradeIdx = (gradeIdx + 1) % grades.length;
        const nextGrade = grades[gradeIdx];
        if (viewport) viewport.dataset.grade = nextGrade.id;
        if (gradeLabel) gradeLabel.textContent = nextGrade.label;
        updateMetaSpecs();
        flashControls();
    });

    restartBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        seekAndPlay(0);
    });

    rotateBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        rotationIdx = (rotationIdx + 1) % rotations.length;
        if (viewport) viewport.dataset.rotation = String(rotations[rotationIdx]);
        flashControls();
    });

    // Progress scrubber (click & drag)
    if (progressTrack && video) {
        let dragging = false;

        function seekFromPointer(e) {
            const rect = progressTrack.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
            video.currentTime = ratio * (video.duration || 13.7);
            if (progressFill) progressFill.style.width = `${ratio * 100}%`;
            if (progressThumb) progressThumb.style.left = `${ratio * 100}%`;
        }

        progressTrack.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
            dragging = true;
            progressTrack.setPointerCapture(e.pointerId);
            seekFromPointer(e);
        });

        function updateScrubTooltip(e) {
            if (!scrubTooltip) return;
            const rect = progressTrack.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
            const t = ratio * (video.duration || 13.7);
            const cue = SHAYARI.find((c) => t >= c.start && t < c.end);
            scrubTooltip.style.left = `${Math.min(92, Math.max(8, ratio * 100))}%`;
            scrubTooltip.textContent = cue ? `${formatTime(t)} · ${cue.roman.replace(/…$/, "")}` : formatTime(t);
        }

        progressTrack.addEventListener("pointermove", (e) => {
            updateScrubTooltip(e);
            if (!dragging) return;
            seekFromPointer(e);
        });

        progressTrack.addEventListener("pointerup", (e) => {
            dragging = false;
            try {
                progressTrack.releasePointerCapture(e.pointerId);
            } catch {}
        });

        progressTrack.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") video.currentTime = Math.min(video.duration || 13.7, video.currentTime + 1);
            if (e.key === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - 1);
        });
    }

    // Theater modal (keeps video cleanly rotated across every browser)
    function openTheater() {
        if (!theaterModal || !theaterSlot || !viewport) return;
        theaterSlot.appendChild(viewport);
        theaterModal.hidden = false;
        document.body.classList.add("modal-open");
        const cue = SHAYARI[Math.max(0, activeCueIdx)];
        if (theaterCaption && cue) {
            theaterCaption.textContent = `${cue.roman}  —  ${cue.en.replace(/[“”]/g, "")}`;
        }
        flashControls();
    }

    function closeTheater() {
        if (!theaterModal || !cinemaFrame || !viewport) return;
        const bottomPlate = cinemaFrame.querySelector(".frame-bottom-plate");
        cinemaFrame.insertBefore(viewport, bottomPlate || null);
        theaterModal.hidden = true;
        document.body.classList.remove("modal-open");
    }

    fullscreenBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (theaterModal?.hidden) openTheater();
        else closeTheater();
    });

    closeTheaterBtn?.addEventListener("click", closeTheater);
    theaterModal?.addEventListener("click", (e) => {
        if (e.target === theaterModal) closeTheater();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && theaterModal && !theaterModal.hidden) closeTheater();
        if (e.key === " " && !document.body.classList.contains("is-sealed") && e.target.tagName !== "BUTTON") {
            e.preventDefault();
            togglePlay();
        }
    });

    /* ----------------------------------------------------------
       6. Entry Curtain
       ---------------------------------------------------------- */
    const curtain = document.getElementById("entryCurtain");
    const openWithSoundBtn = document.getElementById("openWithSound");
    const openMutedBtn = document.getElementById("openMuted");

    function dismissCurtain(withSound) {
        if (!curtain) return;
        curtain.classList.add("is-open");
        document.body.classList.remove("is-sealed");
        revealVisibleSections();
        startVideo(withSound);

        const rect = openWithSoundBtn?.getBoundingClientRect();
        if (rect) {
            spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
        }
    }

    openWithSoundBtn?.addEventListener("click", () => dismissCurtain(true));
    openMutedBtn?.addEventListener("click", () => dismissCurtain(false));

    /* ----------------------------------------------------------
       7. Interactive Love Eyes (cursor/touch tracking + blinks)
       ---------------------------------------------------------- */
    const eyes = Array.from(document.querySelectorAll(".luxury-eye"));
    const irises = Array.from(document.querySelectorAll("[data-iris]"));
    const bigHeartBtn = document.getElementById("bigHeartBtn");
    const winkBtn = document.getElementById("winkBtn");
    const showerHeartsBtn = document.getElementById("showerHeartsBtn");
    const heartCountEl = document.getElementById("heartCount");
    let heartSentCount = 0;

    const eyeTarget = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const eyeCurrent = irises.map(() => ({ x: 0, y: 0 }));

    function updateEyePointer(x, y) {
        eyeTarget.x = x;
        eyeTarget.y = y;
    }

    window.addEventListener("pointermove", (e) => updateEyePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
        "touchmove",
        (e) => {
            if (e.touches[0]) updateEyePointer(e.touches[0].clientX, e.touches[0].clientY);
        },
        { passive: true }
    );

    function animateEyes() {
        irises.forEach((iris, i) => {
            const rect = iris.parentElement?.getBoundingClientRect();
            if (!rect) return;
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = eyeTarget.x - cx;
            const dy = eyeTarget.y - cy;
            const maxX = rect.width * 0.14;
            const maxY = rect.height * 0.12;
            const dist = Math.hypot(dx, dy) || 1;
            const strength = Math.min(1, dist / 260);
            const tx = (dx / dist) * maxX * strength;
            const ty = (dy / dist) * maxY * strength;

            eyeCurrent[i].x += (tx - eyeCurrent[i].x) * 0.11;
            eyeCurrent[i].y += (ty - eyeCurrent[i].y) * 0.11;

            iris.style.transform = `translate3d(${eyeCurrent[i].x.toFixed(2)}px, ${eyeCurrent[i].y.toFixed(2)}px, 0)`;
        });

        requestAnimationFrame(animateEyes);
    }

    if (!prefersReducedMotion && irises.length) {
        requestAnimationFrame(animateEyes);
    }

    function blinkEye(eyeEl, duration = 220) {
        if (!eyeEl) return;
        eyeEl.classList.add("is-blinking");
        window.setTimeout(() => eyeEl.classList.remove("is-blinking"), duration);
    }

    function scheduleNaturalBlink() {
        const delay = 3000 + Math.random() * 4200;
        window.setTimeout(() => {
            if (!document.hidden && !document.body.classList.contains("is-sealed")) {
                eyes.forEach((eye) => blinkEye(eye, 190));
            }
            scheduleNaturalBlink();
        }, delay);
    }
    scheduleNaturalBlink();

    function bumpHeartCounter() {
        heartSentCount += 1;
        if (heartCountEl) heartCountEl.textContent = String(heartSentCount);
        if (navigator.vibrate) {
            try {
                navigator.vibrate([18, 45, 22]);
            } catch {}
        }
    }

    eyes.forEach((eye) => {
        eye.addEventListener("click", (e) => {
            blinkEye(eye, 340);
            const rect = eye.getBoundingClientRect();
            spawnHeartBurst(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 10);
            bumpHeartCounter();
        });
    });

    winkBtn?.addEventListener("click", () => {
        const targetEye = eyes[1] || eyes[0];
        blinkEye(targetEye, 440);
        const rect = targetEye?.getBoundingClientRect();
        if (rect) spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    });

    bigHeartBtn?.addEventListener("click", () => {
        const rect = bigHeartBtn.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
        bumpHeartCounter();
    });

    showerHeartsBtn?.addEventListener("click", () => {
        const rect = showerHeartsBtn.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top, 20);
        bumpHeartCounter();
    });

    /* ----------------------------------------------------------
       8. Replay Film Action
       ---------------------------------------------------------- */
    const replayAllBtn = document.getElementById("replayAllBtn");

    replayAllBtn?.addEventListener("click", () => {
        document.getElementById("film")?.scrollIntoView({ behavior: "smooth", block: "center" });
        seekAndPlay(0);
    });

    /* ----------------------------------------------------------
       9. Scroll Reveal + Active Nav Highlight
       ---------------------------------------------------------- */
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    let revealObserver = null;

    function revealVisibleSections() {
        if (!("IntersectionObserver" in window)) {
            reveals.forEach((el) => el.classList.add("is-visible"));
            return;
        }
        if (revealObserver) revealObserver.disconnect();
        revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
        );
        reveals.forEach((el) => revealObserver.observe(el));
    }

    const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
    const sections = navLinks
        .map((a) => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = `#${entry.target.id}`;
                    navLinks.forEach((link) => {
                        link.classList.toggle("is-active", link.getAttribute("href") === id);
                    });
                });
            },
            { threshold: 0.42 }
        );
        sections.forEach((sec) => navObserver.observe(sec));
    }

    /* Init */
    applyPersonalization();
    initAmbientCanvas();
    updateMuteUI();
    revealVisibleSections();
})();
