(function () {
    // Sábado 12 de diciembre de 2026 a las 08:30 AM (Año, Mes 0-11, Día, Hora, Minuto)
    const TARGET_DATE = new Date(2026, 11, 12, 8, 30, 0).getTime();
    const MAX_PLAYS = 2;

    function pad(n) {
        return String(n).padStart(2, "0");
    }

    function initCountdown() {
        const statusEl = document.getElementById("countdown-status");
        const daysEl = document.getElementById("cd-days");
        const hoursEl = document.getElementById("cd-hours");
        const minutesEl = document.getElementById("cd-minutes");
        const secondsEl = document.getElementById("cd-seconds");
        if (!statusEl || !daysEl || !hoursEl || !minutesEl || !secondsEl) return;

        function tick() {
            const diff = TARGET_DATE - Date.now();
            const abs = Math.abs(diff);

            daysEl.textContent = pad(Math.floor(abs / 86400000));
            hoursEl.textContent = pad(Math.floor((abs / 3600000) % 24));
            minutesEl.textContent = pad(Math.floor((abs / 60000) % 60));
            secondsEl.textContent = pad(Math.floor((abs / 1000) % 60));

            statusEl.textContent = diff >= 0 ? "Faltan para el gran día" : "La graduación comenzó hace";
        }

        tick();
        setInterval(tick, 1000);
    }

    function initAudio() {
        const audio = document.getElementById("bg-music");
        const btn = document.getElementById("music-toggle");
        if (!audio) return;

        audio.volume = 0.65;

        function getPlayCount() {
            return parseInt(localStorage.getItem("gradMusicPlays") || "0", 10) || 0;
        }

        function setPlayCount(count) {
            localStorage.setItem("gradMusicPlays", String(count));
        }

        const shouldPlay =
            localStorage.getItem("gradMusicPlaying") === "true" &&
            getPlayCount() < MAX_PLAYS;
        const savedTime = parseFloat(localStorage.getItem("gradMusicTime") || "0");

        function updateBtn() {
            if (btn) btn.textContent = audio.paused ? "♪ Música (Pausa)" : "♪ Música (Activa)";
        }

        audio.addEventListener("ended", () => {
            const nextCount = getPlayCount() + 1;
            setPlayCount(nextCount);

            if (nextCount < MAX_PLAYS) {
                audio.currentTime = 0;
                audio.play().then(updateBtn).catch(updateBtn);
            } else {
                localStorage.setItem("gradMusicPlaying", "false");
                localStorage.setItem("gradMusicTime", "0");
                updateBtn();
            }
        });

        const setTime = () => {
            if (!Number.isNaN(savedTime) && savedTime > 0) {
                try { audio.currentTime = savedTime; } catch (_) {}
            }
        };

        if (audio.readyState >= 1) setTime();
        else audio.addEventListener("loadedmetadata", setTime, { once: true });

        if (shouldPlay) audio.play().then(updateBtn).catch(updateBtn);

        function unlock() {
            if (localStorage.getItem("gradMusicPlaying") !== "true" || getPlayCount() >= MAX_PLAYS) return;
            if (!audio.paused) return;

            audio.play().then(() => {
                updateBtn();
                document.removeEventListener("pointerdown", unlock);
                document.removeEventListener("click", unlock);
            }).catch(updateBtn);
        }

        document.addEventListener("pointerdown", unlock, { passive: true });
        document.addEventListener("click", unlock);

        if (btn) {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (audio.paused) {
                    if (getPlayCount() >= MAX_PLAYS) {
                        setPlayCount(0);
                        audio.currentTime = 0;
                    }
                    localStorage.setItem("gradMusicPlaying", "true");
                    audio.play().then(updateBtn).catch(updateBtn);
                } else {
                    localStorage.setItem("gradMusicPlaying", "false");
                    audio.pause();
                    updateBtn();
                }
            });
        }

        setInterval(() => {
            if (!audio.paused) localStorage.setItem("gradMusicTime", String(audio.currentTime || 0));
        }, 1000);

        updateBtn();
    }

    function initRsvpForm() {
        const form = document.getElementById("rsvp-form");
        const input = document.getElementById("guest-fullname");
        const submitBtn = document.getElementById("rsvp-submit");
        const feedback = document.getElementById("rsvp-feedback");
        if (!form || !input || !submitBtn || !feedback) return;

        input.value = "";

        const savedName = localStorage.getItem("gradRsvpName");
        if (savedName) {
            feedback.textContent = `¡Gracias, ${savedName}! Tu asistencia ya quedó registrada.`;
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const fullName = input.value.trim().replace(/\s+/g, " ");

            const words = fullName.split(" ").filter(Boolean);
            if (fullName.length < 4 || words.length < 2) {
                feedback.textContent = "Por favor, escribe tu nombre y apellido completos.";
                input.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = "Registrando...";
            feedback.textContent = "";

            try {
                const formData = new URLSearchParams();
                formData.append(input.name, fullName);

                await fetch(form.action, {
                    method: "POST",
                    mode: "no-cors",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: formData.toString()
                });

                localStorage.setItem("gradRsvpName", fullName);
                input.value = "";
                feedback.textContent = `¡Gracias, ${fullName}! Tu asistencia quedó registrada.`;
            } catch (_) {
                feedback.textContent = "No se pudo enviar en este momento. Intenta nuevamente.";
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "✍️ Registrar mi asistencia";
            }
        });
    }

    initCountdown();
    initAudio();
    initRsvpForm();
})();