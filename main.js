/* ==========================================================================
   BLACK DOSSIER — MAIN APPLICATION LOGIC
   Vanilla JS only. No frameworks, no build step.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     STATE
     --------------------------------------------------------------------- */
  const state = {
    currentCase: null,   // the active case object from CASE_DATABASE
  };

  /* ---------------------------------------------------------------------
     DOM REFERENCES
     --------------------------------------------------------------------- */
  const screens = {
    gate: document.getElementById("screen-gate"),
    dashboard: document.getElementById("screen-dashboard"),
    certificate: document.getElementById("screen-certificate"),
  };

  const gateForm = document.getElementById("gate-form");
  const caseIdInput = document.getElementById("case-id-input");
  const verifyBtn = document.getElementById("verify-btn");
  const gateError = document.getElementById("gate-error");

  const submitPanel = document.getElementById("submit-panel");
  const submitForm = document.getElementById("submit-form");
  const killerInput = document.getElementById("killer-input");
  const playerNameInput = document.getElementById("player-name-input");

  const evidenceModal = document.getElementById("evidence-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");

  const overlayDenied = document.getElementById("overlay-denied");
  const overlayGranted = document.getElementById("overlay-granted");
  const deniedContinueBtn = document.getElementById("denied-continue-btn");

  const loadingOverlay = document.getElementById("loading-overlay");

  const logoutBtn = document.getElementById("logout-btn");
  const downloadCertBtn = document.getElementById("download-cert-btn");
  const newCaseBtn = document.getElementById("new-case-btn");

  /* ---------------------------------------------------------------------
     UTILITIES
     --------------------------------------------------------------------- */
  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove("is-active"));
    screens[name].classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function showLoading(text) {
    loadingOverlay.querySelector(".loading-overlay__text").textContent = text || "Decrypting case file…";
    loadingOverlay.classList.add("is-open");
    loadingOverlay.setAttribute("aria-hidden", "false");
  }

  function hideLoading() {
    loadingOverlay.classList.remove("is-open");
    loadingOverlay.setAttribute("aria-hidden", "true");
  }

  // Normalizes user input like " bd001 " / "bd 001" / "Bd-001" -> "BD-001"
  function normalizeCaseId(raw) {
    const cleaned = raw.trim().toUpperCase().replace(/\s+/g, "");
    const match = cleaned.match(/^BD-?(\d+)$/);
    if (!match) return cleaned;
    const digits = match[1].padStart(3, "0");
    return `BD-${digits}`;
  }

  // Loose name comparison: case-insensitive, ignores extra whitespace and
  // simple honorifics, so "mrs margaret hawthorne" still matches.
  function normalizeName(raw) {
    return raw
      .trim()
      .toLowerCase()
      .replace(/\b(mr|mrs|ms|miss|dr|detective)\b\.?/g, "")
      .replace(/[^a-z\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------------------------------------------------------------------
     GATE — CASE ID VERIFICATION
     --------------------------------------------------------------------- */
  gateForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const rawValue = caseIdInput.value;
    if (!rawValue.trim()) return;

    verifyBtn.classList.add("is-verifying");
    verifyBtn.disabled = true;
    gateError.classList.remove("is-visible");

    const caseId = normalizeCaseId(rawValue);

    // simulate a brief secure lookup for atmosphere
    setTimeout(() => {
      const caseData = CASE_DATABASE[caseId];
      verifyBtn.classList.remove("is-verifying");
      verifyBtn.disabled = false;

      if (!caseData) {
        gateError.textContent = `No investigation found for "${rawValue.trim()}". Check the ID printed inside your dossier.`;
        gateError.classList.add("is-visible");
        return;
      }

      loadCase(caseData);
    }, 650);
  });

  /* ---------------------------------------------------------------------
     LOAD A CASE INTO THE DASHBOARD
     --------------------------------------------------------------------- */
  function loadCase(caseData) {
    state.currentCase = caseData;

    showLoading("Decrypting case file…");

    setTimeout(() => {
      document.getElementById("dash-case-name").textContent = caseData.caseName;
      document.getElementById("dash-case-id").textContent = caseData.caseId;
      document.getElementById("dash-case-location").textContent = caseData.location || "—";
      document.getElementById("dash-case-difficulty").textContent = caseData.difficulty || "—";
      document.getElementById("dash-briefing-text").textContent = caseData.briefing || "";

      document.getElementById("count-photos").textContent = countLabel(caseData.photos);
      document.getElementById("count-maps").textContent = countLabel(caseData.maps);
      document.getElementById("count-cctv").textContent = countLabel(caseData.cctv);
      document.getElementById("count-phone_calls").textContent = countLabel(caseData.phoneCalls);
      document.getElementById("count-audio").textContent = countLabel(caseData.audio);

      // reset submit panel + form each time a case loads
      submitPanel.classList.remove("is-open");
      submitForm.reset();

      hideLoading();
      showScreen("dashboard");
    }, 900);
  }

  function countLabel(list) {
    const n = (list || []).length;
    return `${n} file${n === 1 ? "" : "s"}`;
  }

  /* ---------------------------------------------------------------------
     EVIDENCE CARD CLICKS -> OPEN MODAL OR SUBMIT PANEL
     --------------------------------------------------------------------- */
  document.querySelectorAll(".evidence-card").forEach((card) => {
    card.addEventListener("click", () => {
      const section = card.dataset.section;
      if (section === "submit") {
        submitPanel.classList.add("is-open");
        submitPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        killerInput.focus();
        return;
      }
      openEvidenceModal(section);
    });
  });

  function openEvidenceModal(section) {
    const c = state.currentCase;
    if (!c) return;

    const titles = {
      photos: "Crime Scene Photos",
      maps: "Maps",
      cctv: "CCTV Footage",
      phone_calls: "Phone Call Recordings",
      audio: "Audio Recordings",
    };
    modalTitle.textContent = titles[section] || "Evidence";
    modalBody.innerHTML = "";

    if (section === "photos") {
      renderPhotoGrid(c.photos);
    } else if (section === "maps") {
      renderMaps(c.maps);
    } else if (section === "cctv") {
      renderCctv(c.cctv);
    } else if (section === "phone_calls") {
      renderAudioList(c.phoneCalls, "phone");
    } else if (section === "audio") {
      renderAudioList(c.audio, "audio");
    }

    evidenceModal.classList.add("is-open");
    evidenceModal.setAttribute("aria-hidden", "false");
  }

  function closeEvidenceModal() {
    evidenceModal.classList.remove("is-open");
    evidenceModal.setAttribute("aria-hidden", "true");
    // stop any playing audio/video inside the modal
    modalBody.querySelectorAll("audio,video").forEach((m) => m.pause());
  }

  document.querySelectorAll("[data-close-modal]").forEach((el) =>
    el.addEventListener("click", closeEvidenceModal)
  );

  /* ---------------------------------------------------------------------
     RENDER: PHOTO GRID
     --------------------------------------------------------------------- */
  function renderPhotoGrid(photos) {
    const grid = document.createElement("div");
    grid.className = "media-grid";

    (photos || []).forEach((p) => {
      const tile = document.createElement("div");
      tile.className = "media-tile";
      tile.innerHTML = `
        <img src="${p.file}" alt="${escapeHtml(p.caption || "")}" loading="lazy">
        <div class="media-tile__caption">${escapeHtml(p.caption || "")}</div>
      `;
      tile.addEventListener("click", () => openLightbox(p.file, p.caption));
      grid.appendChild(tile);
    });

    if (!photos || !photos.length) grid.appendChild(emptyState("No photos filed for this case yet."));
    modalBody.appendChild(grid);
  }

  /* ---------------------------------------------------------------------
     RENDER: MAPS
     --------------------------------------------------------------------- */
  function renderMaps(maps) {
    (maps || []).forEach((m) => {
      const wrap = document.createElement("div");
      wrap.className = "single-media";
      wrap.innerHTML = `<img src="${m.file}" alt="${escapeHtml(m.caption || "")}">`;
      wrap.addEventListener("click", () => openLightbox(m.file, m.caption));
      modalBody.appendChild(wrap);

      const cap = document.createElement("p");
      cap.className = "single-media-caption";
      cap.textContent = m.caption || "";
      modalBody.appendChild(cap);
    });

    if (!maps || !maps.length) modalBody.appendChild(emptyState("No maps filed for this case yet."));
  }

  /* ---------------------------------------------------------------------
     RENDER: CCTV
     --------------------------------------------------------------------- */
  function renderCctv(clips) {
    (clips || []).forEach((clip) => {
      const block = document.createElement("div");
      block.className = "video-block";
      block.innerHTML = `
        <video controls preload="metadata" poster="${clip.poster || ""}">
          <source src="${clip.file}">
          Your browser does not support embedded video.
        </video>
        <p class="video-block__caption">${escapeHtml(clip.caption || "")}</p>
      `;
      modalBody.appendChild(block);
    });

    if (!clips || !clips.length) modalBody.appendChild(emptyState("No CCTV footage filed for this case yet."));
  }

  /* ---------------------------------------------------------------------
     RENDER: AUDIO / PHONE CALLS (custom player with waveform)
     --------------------------------------------------------------------- */
  function renderAudioList(items, kind) {
    (items || []).forEach((item, idx) => {
      const block = document.createElement("div");
      block.className = "audio-block";

      const barCount = 46;
      let bars = "";
      // deterministic pseudo-random bar heights per clip, purely decorative
      let seed = hashCode((item.file || "") + idx);
      for (let i = 0; i < barCount; i++) {
        seed = (seed * 9301 + 49297) % 233280;
        const h = 20 + Math.floor((seed / 233280) * 80);
        bars += `<span style="height:${h}%"></span>`;
      }

      block.innerHTML = `
        <p class="audio-block__caption">${escapeHtml(item.caption || "")}</p>
        <div class="audio-player">
          <button class="audio-player__btn" aria-label="Play">▶</button>
          <div class="audio-player__timeline">
            <div class="audio-player__wave">${bars}</div>
          </div>
          <span class="audio-player__time">0:00 / ${item.duration || "--:--"}</span>
          <input type="range" class="audio-player__volume" min="0" max="1" step="0.01" value="1" aria-label="Volume">
        </div>
        <audio src="${item.file}" preload="metadata"></audio>
      `;
      modalBody.appendChild(block);
      wireAudioPlayer(block);
    });

    if (!items || !items.length) {
      modalBody.appendChild(emptyState(kind === "phone" ? "No phone call recordings filed for this case yet." : "No audio recordings filed for this case yet."));
    }
  }

  function wireAudioPlayer(block) {
    const audio = block.querySelector("audio");
    const btn = block.querySelector(".audio-player__btn");
    const wave = block.querySelector(".audio-player__wave");
    const bars = Array.from(wave.children);
    const timeLabel = block.querySelector(".audio-player__time");
    const volume = block.querySelector(".audio-player__volume");
    const timeline = block.querySelector(".audio-player__timeline");

    function formatTime(sec) {
      if (!isFinite(sec)) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60).toString().padStart(2, "0");
      return `${m}:${s}`;
    }

    btn.addEventListener("click", () => {
      // pause every other audio/video currently playing in the modal
      modalBody.querySelectorAll("audio,video").forEach((m) => {
        if (m !== audio) m.pause();
      });
      if (audio.paused) {
        audio.play();
        btn.textContent = "❚❚";
      } else {
        audio.pause();
        btn.textContent = "▶";
      }
    });

    audio.addEventListener("ended", () => {
      btn.textContent = "▶";
      bars.forEach((b) => b.classList.remove("is-played"));
    });

    audio.addEventListener("timeupdate", () => {
      const pct = audio.duration ? audio.currentTime / audio.duration : 0;
      const activeCount = Math.floor(pct * bars.length);
      bars.forEach((b, i) => b.classList.toggle("is-played", i < activeCount));
      const total = audio.duration ? formatTime(audio.duration) : (block.querySelector(".audio-block__caption") ? undefined : undefined);
      timeLabel.textContent = `${formatTime(audio.currentTime)} / ${isFinite(audio.duration) ? formatTime(audio.duration) : "--:--"}`;
    });

    timeline.addEventListener("click", (e) => {
      if (!audio.duration) return;
      const rect = timeline.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      audio.currentTime = pct * audio.duration;
    });

    volume.addEventListener("input", () => {
      audio.volume = parseFloat(volume.value);
    });
  }

  function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) || 1;
  }

  function emptyState(text) {
    const p = document.createElement("p");
    p.style.color = "var(--paper-dim)";
    p.style.fontSize = "14px";
    p.textContent = text;
    return p;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------------------------------------------------------------------
     LIGHTBOX (fullscreen zoom for photos & maps)
     --------------------------------------------------------------------- */
  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.src = "";
  }
  document.querySelectorAll("[data-close-lightbox]").forEach((el) =>
    el.addEventListener("click", closeLightbox)
  );
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (lightbox.classList.contains("is-open")) closeLightbox();
    else if (evidenceModal.classList.contains("is-open")) closeEvidenceModal();
  });

  /* ---------------------------------------------------------------------
     SUBMIT INVESTIGATION — VALIDATION
     --------------------------------------------------------------------- */
  submitForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const c = state.currentCase;
    if (!c) return;

    const guess = normalizeName(killerInput.value);
    const correct = normalizeName(c.killer);
    const playerName = playerNameInput.value.trim() || "Anonymous Detective";

    if (guess && guess === correct) {
      showGranted(playerName);
    } else {
      showDenied();
    }
  });

  function showDenied() {
    overlayDenied.classList.add("is-open");
    overlayDenied.setAttribute("aria-hidden", "false");
  }
  deniedContinueBtn.addEventListener("click", () => {
    overlayDenied.classList.remove("is-open");
    overlayDenied.setAttribute("aria-hidden", "true");
    killerInput.value = "";
    killerInput.focus();
  });

  function showGranted(playerName) {
    overlayGranted.classList.add("is-open");
    overlayGranted.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      overlayGranted.classList.remove("is-open");
      overlayGranted.setAttribute("aria-hidden", "true");
      buildCertificate(playerName);
      showScreen("certificate");
    }, 1900);
  }

  /* ---------------------------------------------------------------------
     CERTIFICATE
     --------------------------------------------------------------------- */
  function buildCertificate(playerName) {
    const c = state.currentCase;

    document.getElementById("cert-player-name").textContent = playerName;
    document.getElementById("cert-case-name").textContent = c.caseName;
    document.getElementById("cert-case-id").textContent = c.caseId;

    const certNumber = `BD-${c.caseId.replace("BD-", "")}-${Date.now().toString().slice(-6)}`;
    document.getElementById("cert-number").textContent = certNumber;

    const today = new Date();
    document.getElementById("cert-date").textContent = today.toLocaleDateString(undefined, {
      year: "numeric", month: "long", day: "numeric",
    });

    document.getElementById("cert-signature-hash").textContent = generateSignatureHash(playerName, c.caseId);
  }

  function generateSignatureHash(playerName, caseId) {
    const raw = `${playerName}-${caseId}-${Date.now()}`;
    const h = Math.abs(hashCode(raw)).toString(16).toUpperCase().padStart(8, "0");
    return `${h.slice(0, 4)}-${h.slice(4, 8)}-BD`;
  }

  /* ---------------------------------------------------------------------
     CERTIFICATE ACTIONS
     --------------------------------------------------------------------- */
  downloadCertBtn.addEventListener("click", () => {
    // Vanilla, dependency-free "download as PDF": use the browser's native
    // print dialog, scoped to the certificate only via @media print rules
    // in style.css. The user chooses "Save as PDF" as the destination.
    window.print();
  });

  newCaseBtn.addEventListener("click", () => {
    resetToGate();
  });

  logoutBtn.addEventListener("click", () => {
    resetToGate();
  });

  function resetToGate() {
    state.currentCase = null;
    caseIdInput.value = "";
    gateError.classList.remove("is-visible");
    submitForm.reset();
    submitPanel.classList.remove("is-open");
    showScreen("gate");
    setTimeout(() => caseIdInput.focus(), 300);
  }

  /* ---------------------------------------------------------------------
     INIT
     --------------------------------------------------------------------- */
  showScreen("gate");
  caseIdInput.focus();
})();
