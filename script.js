const envelopeWrapper = document.getElementById("envelopeWrapper");
const sealButton = document.getElementById("sealButton");
const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");

const MAX_PLAYS = 2;
const SCRIPT_URL = "https://script.google.com/macros/s/TU_URL_DE_APPS_SCRIPT/exec";
let isNavigating = false;

function getPlayCount() {
    return parseInt(localStorage.getItem("gradMusicPlays") || "0", 10) || 0;
}

function setPlayCount(count) {
    localStorage.setItem("gradMusicPlays", String(count));
}

function updateMusicButton() {
    if (!musicToggle || !bgMusic) return;
    musicToggle.textContent = bgMusic.paused ? "♪ Música (Pausa)" : "♪ Música (Activa)";
}

function startMusic() {
    if (!bgMusic) return Promise.resolve();
    bgMusic.volume = 0.65;
    setPlayCount(0);
    localStorage.setItem("gradMusicTime", "0");
    localStorage.setItem("gradMusicPlaying", "true");

    return bgMusic.play()
        .then(() => {
            updateMusicButton();
        })
        .catch(() => {
            updateMusicButton();
        });
}

if (bgMusic) {
    bgMusic.addEventListener("ended", () => {
        const nextCount = getPlayCount() + 1;
        setPlayCount(nextCount);

        if (nextCount < MAX_PLAYS) {
            bgMusic.currentTime = 0;
            bgMusic.play().then(updateMusicButton).catch(updateMusicButton);
        } else {
            localStorage.setItem("gradMusicPlaying", "false");
            localStorage.setItem("gradMusicTime", "0");
            updateMusicButton();
        }
    });
}

if (musicToggle && bgMusic) {
    musicToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        if (bgMusic.paused) {
            if (getPlayCount() >= MAX_PLAYS) {
                setPlayCount(0);
                bgMusic.currentTime = 0;
            }
            localStorage.setItem("gradMusicPlaying", "true");
            bgMusic.play().then(updateMusicButton).catch(updateMusicButton);
        } else {
            localStorage.setItem("gradMusicPlaying", "false");
            bgMusic.pause();
            updateMusicButton();
        }
    });
}

if (sealButton && envelopeWrapper) {
    sealButton.addEventListener("click", () => {
        if (isNavigating) return;
        isNavigating = true;

        startMusic();
        envelopeWrapper.classList.add("open");

        setTimeout(() => {
            if (bgMusic && !bgMusic.paused) {
                localStorage.setItem("gradMusicTime", String(bgMusic.currentTime || 0));
                localStorage.setItem("gradMusicPlaying", "true");
            }
            window.location.href = "componentes/invitacion-final.html";
        }, 2400);
    });
}

function initVisitCounter() {
    const counterEl = document.getElementById("visit-counter");
    if (!counterEl) return;

    if (!SCRIPT_URL || SCRIPT_URL.includes("TU_URL_DE_APPS_SCRIPT")) {
        counterEl.textContent = "Visitas totales: —";
        return;
    }

    fetch(SCRIPT_URL)
        .then((res) => {
            if (!res.ok) throw new Error("Error al consultar visitas");
            return res.json();
        })
        .then((data) => {
            if (typeof data.count === "number") {
                counterEl.textContent = `Visitas totales: ${data.count}`;
            } else {
                counterEl.textContent = "Visitas totales: 0";
            }
        })
        .catch(() => {
            counterEl.textContent = "Visitas totales: no disponible";
        });
}

updateMusicButton();
initVisitCounter();