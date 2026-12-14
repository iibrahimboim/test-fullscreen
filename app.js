/**
 * Main Application Logic — Ujian Rekayasa Perangkat Lunak (RPL)
 * Mengelola alur ujian, acak soal & opsi, timer, navigasi soal,
 * penegakan fullscreen & 3x pelanggaran, laporan audit, dan reset pengawas.
 */

(function () {
  "use strict";

  const CONFIG = window.RPL_EXAM_CONFIG;
  const RAW_QUESTIONS = window.RPL_QUESTIONS;
  const STORAGE_KEY = "rpl_cbt_strict_exam_v1";
  const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

  // =========================================================================
  // DOM References
  // =========================================================================
  const views = {
    landing: document.getElementById("view-landing"),
    exam: document.getElementById("view-exam"),
    result: document.getElementById("view-result")
  };

  const els = {
    // Landing
    infoTotalQuestions: document.getElementById("info-total-questions"),
    infoDuration: document.getElementById("info-duration"),
    startForm: document.getElementById("start-exam-form"),
    inputName: document.getElementById("input-name"),
    inputNim: document.getElementById("input-nim"),
    inputClass: document.getElementById("input-class"),
    inputConsent: document.getElementById("input-consent"),
    formError: document.getElementById("form-error"),
    btnOpenProctorLanding: document.getElementById("btn-open-proctor-landing"),

    // Exam
    examParticipantInfo: document.getElementById("exam-participant-info"),
    securityPill: document.getElementById("security-pill"),
    securityPillText: document.getElementById("security-pill-text"),
    timerBox: document.getElementById("timer-box"),
    timerDisplay: document.getElementById("timer-display"),
    btnFinishExam: document.getElementById("btn-finish-exam"),

    questionNumberBadge: document.getElementById("question-number-badge"),
    questionTopicBadge: document.getElementById("question-topic-badge"),
    questionFlagIndicator: document.getElementById("question-flag-indicator"),
    questionText: document.getElementById("question-text"),
    optionsContainer: document.getElementById("options-container"),
    btnPrev: document.getElementById("btn-prev"),
    btnToggleDoubt: document.getElementById("btn-toggle-doubt"),
    btnNext: document.getElementById("btn-next"),

    progressText: document.getElementById("progress-text"),
    progressBarFill: document.getElementById("progress-bar-fill"),
    questionNavGrid: document.getElementById("question-nav-grid"),
    fullscreenBadge: document.getElementById("fullscreen-badge"),
    strikeMeter: document.getElementById("strike-meter"),

    // Result
    resultBanner: document.getElementById("result-banner"),
    resultBannerIcon: document.getElementById("result-banner-icon"),
    resultStatusTag: document.getElementById("result-status-tag"),
    resultHeadline: document.getElementById("result-headline"),
    resultSubtext: document.getElementById("result-subtext"),
    resScore: document.getElementById("res-score"),
    resGradeBadge: document.getElementById("res-grade-badge"),
    resCorrect: document.getElementById("res-correct"),
    resWrongEmpty: document.getElementById("res-wrong-empty"),
    resDuration: document.getElementById("res-duration"),
    resSubmittedAt: document.getElementById("res-submitted-at"),
    resViolationsCount: document.getElementById("res-violations-count"),
    resIntegrityLabel: document.getElementById("res-integrity-label"),
    resName: document.getElementById("res-name"),
    resNim: document.getElementById("res-nim"),
    resClass: document.getElementById("res-class"),
    resReason: document.getElementById("res-reason"),
    logCountPill: document.getElementById("log-count-pill"),
    violationLogEmpty: document.getElementById("violation-log-empty"),
    violationTableWrap: document.getElementById("violation-table-wrap"),
    violationLogTbody: document.getElementById("violation-log-tbody"),
    btnToggleReview: document.getElementById("btn-toggle-review"),
    reviewList: document.getElementById("review-list"),
    btnPrintReport: document.getElementById("btn-print-report"),
    btnDownloadJson: document.getElementById("btn-download-json"),
    btnOpenProctorResult: document.getElementById("btn-open-proctor-result"),

    // Modals
    modalViolation: document.getElementById("modal-violation"),
    violationStrikeBadge: document.getElementById("violation-strike-badge"),
    violationModalCategory: document.getElementById("violation-modal-category"),
    violationModalDetail: document.getElementById("violation-modal-detail"),
    violationRemainingText: document.getElementById("violation-remaining-text"),
    violationResumeError: document.getElementById("violation-resume-error"),
    btnResumeFullscreen: document.getElementById("btn-resume-fullscreen"),

    modalConfirmFinish: document.getElementById("modal-confirm-finish"),
    confirmAnswered: document.getElementById("confirm-answered"),
    confirmDoubt: document.getElementById("confirm-doubt"),
    confirmUnanswered: document.getElementById("confirm-unanswered"),
    btnCancelFinish: document.getElementById("btn-cancel-finish"),
    btnConfirmFinish: document.getElementById("btn-confirm-finish"),

    modalProctor: document.getElementById("modal-proctor"),
    proctorCodeHint: document.getElementById("proctor-code-hint"),
    proctorResetForm: document.getElementById("proctor-reset-form"),
    inputProctorCode: document.getElementById("input-proctor-code"),
    proctorError: document.getElementById("proctor-error"),
    btnCancelProctor: document.getElementById("btn-cancel-proctor")
  };

  // =========================================================================
  // Application State
  // =========================================================================
  let state = null;
  let timerInterval = null;
  let isReviewExpanded = false;

  const antiCheat = new window.AntiCheatEngine({
    onViolation: handleViolation,
    onFullscreenChange: updateFullscreenBadge
  });

  // =========================================================================
  // Utility Functions
  // =========================================================================
  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDurationMMSS(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function formatTimeHMS(isoOrMs) {
    const d = new Date(isoOrMs);
    return d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function formatDateTime(isoOrMs) {
    const d = new Date(isoOrMs);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function playWarningBeep(isFatal) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = isFatal ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(isFatal ? 320 : 620, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (isFatal ? 0.55 : 0.28));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (isFatal ? 0.55 : 0.28));
    } catch (_) {
      // Abaikan bila Web Audio API tidak tersedia
    }
  }

  function saveState() {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Abaikan error quota storage
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function clearState() {
    state = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Abaikan
    }
  }

  function switchView(viewName) {
    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("active", key === viewName);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showInlineError(el, message) {
    el.textContent = message;
    el.classList.remove("hidden");
  }

  function hideInlineError(el) {
    el.textContent = "";
    el.classList.add("hidden");
  }

  // =========================================================================
  // Exam Creation & Start
  // =========================================================================
  function buildShuffledQuestions() {
    const shuffledQuestions = shuffleArray(RAW_QUESTIONS);
    return shuffledQuestions.map((q) => ({
      id: q.id,
      topic: q.topic,
      question: q.question,
      correctOptionId: q.correctOptionId,
      explanation: q.explanation,
      options: shuffleArray(q.options)
    }));
  }

  async function handleStartExamSubmit(e) {
    e.preventDefault();
    hideInlineError(els.formError);

    const name = els.inputName.value.trim();
    const nim = els.inputNim.value.trim();
    const className = els.inputClass.value.trim();
    const consent = els.inputConsent.checked;

    if (!name || !nim || !className) {
      showInlineError(els.formError, "Harap lengkapi Nama Lengkap, NIM/NIS, dan Kelas/Program Studi.");
      return;
    }

    if (!consent) {
      showInlineError(
        els.formError,
        "Anda harus mencentang persetujuan tata tertib & mode fullscreen ketat sebelum memulai."
      );
      return;
    }

    // Wajib masuk ke mode fullscreen sebelum menampilkan soal ujian
    const fsResult = await window.AntiCheatEngine.enterFullscreen();
    if (!fsResult.ok) {
      showInlineError(
        els.formError,
        `Gagal mengaktifkan mode Fullscreen (${fsResult.reason || "Izin ditolak"}). Ujian tidak dapat dimulai tanpa mode layar penuh.`
      );
      return;
    }

    const now = Date.now();
    state = {
      status: "in_progress",
      participant: { name, nim, className },
      questions: buildShuffledQuestions(),
      answers: {},
      doubts: {},
      currentIndex: 0,
      startedAt: now,
      endTime: now + CONFIG.durationMinutes * 60 * 1000,
      finishedAt: null,
      finishReason: "",
      violations: []
    };

    saveState();
    enterActiveExamView();
  }

  function enterActiveExamView() {
    switchView("exam");
    els.examParticipantInfo.textContent = `${state.participant.name} • ${state.participant.nim} (${state.participant.className})`;
    updateSecurityIndicators();
    updateFullscreenBadge(window.AntiCheatEngine.isFullscreen());
    renderCurrentQuestion();
    renderQuestionNavGrid();
    startTimer();
    antiCheat.start();
  }

  // =========================================================================
  // Timer Management
  // =========================================================================
  function startTimer() {
    stopTimer();
    updateTimerTick();
    timerInterval = setInterval(updateTimerTick, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerTick() {
    if (!state || state.status !== "in_progress") {
      stopTimer();
      return;
    }

    const remainingSeconds = Math.ceil((state.endTime - Date.now()) / 1000);
    els.timerDisplay.textContent = formatDurationMMSS(remainingSeconds);
    els.timerBox.classList.toggle("timer-low", remainingSeconds <= 300);

    if (remainingSeconds <= 0) {
      finishExam("timeout", "Waktu ujian telah habis — Jawaban dikumpulkan secara otomatis.");
    }
  }

  // =========================================================================
  // Question Rendering & Navigation
  // =========================================================================
  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    const total = state.questions.length;
    const selectedOptId = state.answers[q.id] || null;
    const isDoubt = Boolean(state.doubts[q.id]);

    els.questionNumberBadge.textContent = `Soal ${state.currentIndex + 1} dari ${total}`;
    els.questionTopicBadge.textContent = q.topic;
    els.questionFlagIndicator.classList.toggle("hidden", !isDoubt);
    els.questionText.textContent = q.question;

    els.optionsContainer.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-item${selectedOptId === opt.id ? " selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedOptId === opt.id ? "true" : "false");

      btn.innerHTML = `
        <span class="option-letter">${OPTION_LETTERS[idx]}</span>
        <span class="option-text">${escapeHtml(opt.text)}</span>
      `;

      btn.addEventListener("click", () => {
        state.answers[q.id] = opt.id;
        saveState();
        renderCurrentQuestion();
        renderQuestionNavGrid();
      });

      els.optionsContainer.appendChild(btn);
    });

    // Update tombol navigasi bawah
    els.btnPrev.disabled = state.currentIndex === 0;
    els.btnToggleDoubt.classList.toggle("active-doubt", isDoubt);
    els.btnToggleDoubt.textContent = isDoubt ? "Hapus Tanda Ragu-Ragu" : "Tandai Ragu-Ragu";

    if (state.currentIndex === total - 1) {
      els.btnNext.textContent = "Tinjau & Akhiri Ujian";
    } else {
      els.btnNext.textContent = "Selanjutnya \u2192";
    }
  }

  function renderQuestionNavGrid() {
    const total = state.questions.length;
    const answeredCount = Object.keys(state.answers).length;
    const pct = Math.round((answeredCount / total) * 100);

    els.progressText.textContent = `${answeredCount} / ${total} terjawab`;
    els.progressBarFill.style.width = `${pct}%`;

    els.questionNavGrid.innerHTML = "";
    state.questions.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = String(idx + 1);

      const classes = ["nav-num-btn"];
      if (idx === state.currentIndex) {
        classes.push("current");
      } else if (state.doubts[q.id]) {
        classes.push("doubt");
      } else if (state.answers[q.id]) {
        classes.push("answered");
      }

      btn.className = classes.join(" ");
      btn.addEventListener("click", () => {
        state.currentIndex = idx;
        saveState();
        renderCurrentQuestion();
        renderQuestionNavGrid();
      });

      els.questionNavGrid.appendChild(btn);
    });
  }

  // =========================================================================
  // Strict Anti-Cheat Violation Handling (Max 3 Strikes)
  // =========================================================================
  function updateFullscreenBadge(isActive) {
    if (!els.fullscreenBadge) return;
    els.fullscreenBadge.textContent = isActive ? "Fullscreen Aktif" : "Fullscreen Nonaktif";
    els.fullscreenBadge.className = `fs-pill ${isActive ? "fs-on" : "fs-off"}`;

    // Jika modal peringatan sedang terbuka, sesuaikan teks tombol lanjut
    if (!els.modalViolation.classList.contains("hidden")) {
      els.btnResumeFullscreen.textContent = isActive
        ? "Mengerti & Lanjutkan Ujian"
        : "Kembali ke Mode Fullscreen & Lanjutkan Ujian";
    }
  }

  function updateSecurityIndicators() {
    const count = state ? state.violations.length : 0;
    const max = CONFIG.maxViolations;

    els.securityPill.classList.remove("status-safe", "status-warn", "status-critical");
    if (count === 0) {
      els.securityPill.classList.add("status-safe");
      els.securityPillText.textContent = `Mode Aman • Pelanggaran: 0 / ${max}`;
    } else if (count === 1) {
      els.securityPill.classList.add("status-warn");
      els.securityPillText.textContent = `Peringatan 1 • Pelanggaran: 1 / ${max}`;
    } else {
      els.securityPill.classList.add("status-critical");
      els.securityPillText.textContent = `PERINGATAN TERAKHIR • Pelanggaran: ${count} / ${max}`;
    }

    // Update visual 3-slot strike meter
    const slots = els.strikeMeter.querySelectorAll(".strike-slot");
    slots.forEach((slot) => {
      const slotNum = Number(slot.dataset.slot);
      slot.classList.remove("triggered-warn", "triggered-danger");
      if (count >= slotNum) {
        slot.classList.add(slotNum >= max ? "triggered-danger" : "triggered-warn");
      }
    });
  }

  function handleViolation(violationEvent) {
    if (!state || state.status !== "in_progress") return;

    const strikeNumber = state.violations.length + 1;
    const isFinalStrike = strikeNumber >= CONFIG.maxViolations;

    const record = {
      number: strikeNumber,
      code: violationEvent.code,
      category: violationEvent.category,
      detail: violationEvent.detail,
      timestamp: violationEvent.timestamp || new Date().toISOString(),
      actionTaken: isFinalStrike
        ? `Ujian Dihentikan Otomatis (${strikeNumber}/${CONFIG.maxViolations})`
        : `Peringatan ${strikeNumber} dari ${CONFIG.maxViolations}`
    };

    state.violations.push(record);
    saveState();
    updateSecurityIndicators();
    playWarningBeep(isFinalStrike);

    if (isFinalStrike) {
      // Tutup modal lain jika ada & langsung akhiri ujian otomatis
      els.modalViolation.classList.add("hidden");
      els.modalConfirmFinish.classList.add("hidden");
      finishExam(
        "terminated",
        `Ujian dihentikan otomatis karena telah mencapai batas ${CONFIG.maxViolations} kali pelanggaran keamanan (${record.category}).`
      );
      return;
    }

    openViolationModal(record);
  }

  function openViolationModal(record) {
    const remaining = CONFIG.maxViolations - record.number;
    const isLastChance = remaining === 1;

    els.violationStrikeBadge.textContent = isLastChance
      ? `PERINGATAN TERAKHIR: ${record.number} DARI ${CONFIG.maxViolations}`
      : `PERINGATAN ${record.number} DARI ${CONFIG.maxViolations}`;

    els.violationModalCategory.textContent = record.category;
    els.violationModalDetail.textContent = `${record.detail} (Pukul ${formatTimeHMS(record.timestamp)})`;
    els.violationRemainingText.textContent = isLastChance
      ? "Sisa kesempatan: 1 pelanggaran lagi — Pelanggaran berikutnya akan LANGSUNG mengakhiri ujian!"
      : `Sisa kesempatan: ${remaining} pelanggaran lagi sebelum ujian diakhiri otomatis.`;

    hideInlineError(els.violationResumeError);
    const inFs = window.AntiCheatEngine.isFullscreen();
    els.btnResumeFullscreen.textContent = inFs
      ? "Mengerti & Lanjutkan Ujian"
      : "Kembali ke Mode Fullscreen & Lanjutkan Ujian";

    els.modalViolation.classList.remove("hidden");
  }

  async function handleResumeFromViolation() {
    hideInlineError(els.violationResumeError);

    if (!window.AntiCheatEngine.isFullscreen()) {
      antiCheat.suppressTemporarily(1000);
      const fs = await window.AntiCheatEngine.enterFullscreen();
      if (!fs.ok) {
        showInlineError(
          els.violationResumeError,
          "Mode Fullscreen wajib aktif untuk melanjutkan ujian. Izinkan fullscreen pada browser Anda."
        );
        return;
      }
    } else {
      await window.AntiCheatEngine.tryLockKeyboard();
    }

    updateFullscreenBadge(true);
    els.modalViolation.classList.add("hidden");
    antiCheat.start();
  }

  // =========================================================================
  // Finish Exam & Grading / Audit Report
  // =========================================================================
  function openConfirmFinishModal() {
    const total = state.questions.length;
    const answered = Object.keys(state.answers).length;
    const doubt = Object.keys(state.doubts).filter((id) => state.doubts[id]).length;
    const unanswered = total - answered;

    els.confirmAnswered.textContent = String(answered);
    els.confirmDoubt.textContent = String(doubt);
    els.confirmUnanswered.textContent = String(unanswered);

    els.modalConfirmFinish.classList.remove("hidden");
  }

  async function finishExam(statusType, reasonText) {
    if (!state || state.status !== "in_progress") return;

    stopTimer();
    antiCheat.stop();

    state.status = statusType; // "completed" | "timeout" | "terminated"
    state.finishedAt = Date.now();
    state.finishReason = reasonText;
    saveState();

    els.modalViolation.classList.add("hidden");
    els.modalConfirmFinish.classList.add("hidden");

    await window.AntiCheatEngine.exitFullscreen();
    renderResultView();
  }

  function evaluateExam() {
    const total = state.questions.length;
    let correct = 0;
    let wrong = 0;
    let empty = 0;

    state.questions.forEach((q) => {
      const ans = state.answers[q.id];
      if (!ans) {
        empty++;
      } else if (ans === q.correctOptionId) {
        correct++;
      } else {
        wrong++;
      }
    });

    const score = Math.round((correct / total) * 100);
    return { total, correct, wrong, empty, score };
  }

  function renderResultView() {
    switchView("result");

    const evalRes = evaluateExam();
    const vCount = state.violations.length;
    const elapsedSeconds = Math.max(
      1,
      Math.round(((state.finishedAt || Date.now()) - state.startedAt) / 1000)
    );

    // Banner status
    els.resultBanner.classList.remove("status-completed", "status-timeout", "status-terminated");

    if (state.status === "terminated") {
      els.resultBanner.classList.add("status-terminated");
      els.resultStatusTag.textContent = "DIHENTIKAN OTOMATIS (PELANGGARAN 3/3)";
      els.resultHeadline.textContent = "Ujian Diakhiri Paksa oleh Sistem Pengawas";
      els.resultSubtext.textContent = state.finishReason;
      els.resultBannerIcon.innerHTML = `
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      `;
    } else if (state.status === "timeout") {
      els.resultBanner.classList.add("status-timeout");
      els.resultStatusTag.textContent = "WAKTU HABIS (AUTO-SUBMIT)";
      els.resultHeadline.textContent = "Waktu Pengerjaan Telah Berakhir";
      els.resultSubtext.textContent = state.finishReason;
      els.resultBannerIcon.innerHTML = `
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
      `;
    } else {
      els.resultBanner.classList.add("status-completed");
      els.resultStatusTag.textContent = "UJIAN SELESAI";
      els.resultHeadline.textContent = "Jawaban Berhasil Dikumpulkan";
      els.resultSubtext.textContent = state.finishReason;
      els.resultBannerIcon.innerHTML = `
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
      `;
    }

    // Ringkasan statistik
    els.resScore.textContent = String(evalRes.score);
    els.resScore.className = `stat-value ${
      state.status === "terminated"
        ? "text-danger"
        : evalRes.score >= CONFIG.passingScore
          ? "text-success"
          : "text-warning"
    }`;

    if (state.status === "terminated") {
      els.resGradeBadge.textContent = "Status: Ditandai Pelanggaran Berat";
    } else {
      els.resGradeBadge.textContent =
        evalRes.score >= CONFIG.passingScore
          ? `Lulus (KKM ${CONFIG.passingScore})`
          : `Belum Lulus (KKM ${CONFIG.passingScore})`;
    }

    els.resCorrect.textContent = `${evalRes.correct} / ${evalRes.total}`;
    els.resWrongEmpty.textContent = `Salah: ${evalRes.wrong} • Kosong: ${evalRes.empty}`;
    els.resDuration.textContent = formatDurationMMSS(elapsedSeconds);
    els.resSubmittedAt.textContent = `Selesai: ${formatDateTime(state.finishedAt || Date.now())}`;

    els.resViolationsCount.textContent = `${vCount} / ${CONFIG.maxViolations}`;
    els.resViolationsCount.className = `stat-value ${
      vCount === 0 ? "text-success" : vCount >= CONFIG.maxViolations ? "text-danger" : "text-warning"
    }`;
    els.resIntegrityLabel.textContent =
      vCount === 0
        ? "Integritas Terjaga"
        : vCount >= CONFIG.maxViolations
          ? "Diskualifikasi Otomatis"
          : "Terdapat Peringatan";

    // Identitas
    els.resName.textContent = state.participant.name;
    els.resNim.textContent = state.participant.nim;
    els.resClass.textContent = state.participant.className;
    els.resReason.textContent =
      state.status === "terminated"
        ? "Dihentikan Otomatis (Pelanggaran 3/3)"
        : state.status === "timeout"
          ? "Waktu Habis"
          : "Selesai Normal";

    // Tabel Log Pelanggaran
    els.logCountPill.textContent = `${vCount} Kejadian`;
    if (vCount === 0) {
      els.violationLogEmpty.classList.remove("hidden");
      els.violationTableWrap.classList.add("hidden");
    } else {
      els.violationLogEmpty.classList.add("hidden");
      els.violationTableWrap.classList.remove("hidden");
      els.violationLogTbody.innerHTML = state.violations
        .map((v) => {
          const isAutoEnd = v.number >= CONFIG.maxViolations;
          return `
            <tr>
              <td><strong>#${v.number}</strong></td>
              <td style="font-family: var(--font-mono); white-space: nowrap;">${escapeHtml(formatTimeHMS(v.timestamp))}</td>
              <td><strong>${escapeHtml(v.category)}</strong></td>
              <td>${escapeHtml(v.detail)}</td>
              <td><span class="action-tag ${isAutoEnd ? "auto-end" : "warn"}">${escapeHtml(v.actionTaken)}</span></td>
            </tr>
          `;
        })
        .join("");
    }

    // Render Review Soal
    renderAnswerReview();
  }

  function renderAnswerReview() {
    isReviewExpanded = false;
    els.reviewList.classList.add("hidden");
    els.btnToggleReview.textContent = "Tampilkan Pembahasan";

    els.reviewList.innerHTML = state.questions
      .map((q, idx) => {
        const userAnsId = state.answers[q.id];
        const userOpt = q.options.find((o) => o.id === userAnsId);
        const correctOpt = q.options.find((o) => o.id === q.correctOptionId);

        let statusClass = "is-empty";
        let statusLabel = "Tidak Dijawab";
        if (userAnsId) {
          if (userAnsId === q.correctOptionId) {
            statusClass = "is-correct";
            statusLabel = "Benar";
          } else {
            statusClass = "is-wrong";
            statusLabel = "Salah";
          }
        }

        return `
          <div class="review-item ${statusClass}">
            <div class="review-item-head">
              <span class="topic-badge">Soal #${idx + 1} • ${escapeHtml(q.topic)}</span>
              <span class="badge ${statusClass === "is-correct" ? "badge-neutral" : "badge-danger"}">${statusLabel}</span>
            </div>
            <p class="review-q">${escapeHtml(q.question)}</p>
            <div class="review-answers">
              <div><strong>Jawaban Anda:</strong> ${userOpt ? escapeHtml(userOpt.text) : "<em>(Kosong)</em>"}</div>
              <div><strong>Kunci Jawaban:</strong> <span class="text-success">${correctOpt ? escapeHtml(correctOpt.text) : "-"}</span></div>
            </div>
            <div class="review-exp">
              <strong>Pembahasan:</strong> ${escapeHtml(q.explanation)}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function downloadJsonReport() {
    if (!state) return;
    const evalRes = evaluateExam();
    const report = {
      exam: CONFIG.title,
      courseCode: CONFIG.courseCode,
      participant: state.participant,
      status: state.status,
      finishReason: state.finishReason,
      startedAt: new Date(state.startedAt).toISOString(),
      finishedAt: new Date(state.finishedAt || Date.now()).toISOString(),
      score: evalRes.score,
      summary: {
        totalQuestions: evalRes.total,
        correct: evalRes.correct,
        wrong: evalRes.wrong,
        unanswered: evalRes.empty
      },
      violationsCount: state.violations.length,
      maxViolations: CONFIG.maxViolations,
      violationsLog: state.violations
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeNim = (state.participant.nim || "peserta").replace(/[^a-zA-Z0-9_-]/g, "_");
    a.href = url;
    a.download = `laporan-ujian-rpl-${safeNim}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // =========================================================================
  // Proctor Reset Modal (Unlock / Re-Test)
  // =========================================================================
  function openProctorModal() {
    hideInlineError(els.proctorError);
    els.inputProctorCode.value = "";
    els.proctorCodeHint.textContent = CONFIG.proctorCode;
    els.modalProctor.classList.remove("hidden");
    setTimeout(() => els.inputProctorCode.focus(), 50);
  }

  function closeProctorModal() {
    els.modalProctor.classList.add("hidden");
  }

  async function handleProctorResetSubmit(e) {
    e.preventDefault();
    const entered = els.inputProctorCode.value.trim();
    if (entered !== CONFIG.proctorCode) {
      showInlineError(els.proctorError, "Kode pengawas tidak valid. Silakan coba lagi.");
      return;
    }

    stopTimer();
    antiCheat.stop();
    await window.AntiCheatEngine.exitFullscreen();
    clearState();

    els.modalProctor.classList.add("hidden");
    els.modalViolation.classList.add("hidden");
    els.modalConfirmFinish.classList.add("hidden");
    els.startForm.reset();
    hideInlineError(els.formError);
    switchView("landing");
  }

  // =========================================================================
  // Session Recovery & Initialization
  // =========================================================================
  function init() {
    els.infoTotalQuestions.textContent = `${RAW_QUESTIONS.length} Pilihan Ganda`;
    els.infoDuration.textContent = `${CONFIG.durationMinutes} Menit`;
    els.proctorCodeHint.textContent = CONFIG.proctorCode;

    // Event bindings
    els.startForm.addEventListener("submit", handleStartExamSubmit);

    els.btnPrev.addEventListener("click", () => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        saveState();
        renderCurrentQuestion();
        renderQuestionNavGrid();
      }
    });

    els.btnNext.addEventListener("click", () => {
      if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        saveState();
        renderCurrentQuestion();
        renderQuestionNavGrid();
      } else {
        openConfirmFinishModal();
      }
    });

    els.btnToggleDoubt.addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      state.doubts[q.id] = !state.doubts[q.id];
      if (!state.doubts[q.id]) delete state.doubts[q.id];
      saveState();
      renderCurrentQuestion();
      renderQuestionNavGrid();
    });

    els.btnFinishExam.addEventListener("click", openConfirmFinishModal);
    els.btnCancelFinish.addEventListener("click", () => {
      els.modalConfirmFinish.classList.add("hidden");
    });
    els.btnConfirmFinish.addEventListener("click", () => {
      finishExam("completed", "Ujian diselesaikan dan dikumpulkan oleh peserta.");
    });

    els.btnResumeFullscreen.addEventListener("click", handleResumeFromViolation);

    els.btnToggleReview.addEventListener("click", () => {
      isReviewExpanded = !isReviewExpanded;
      els.reviewList.classList.toggle("hidden", !isReviewExpanded);
      els.btnToggleReview.textContent = isReviewExpanded
        ? "Sembunyikan Pembahasan"
        : "Tampilkan Pembahasan";
    });

    els.btnPrintReport.addEventListener("click", () => window.print());
    els.btnDownloadJson.addEventListener("click", downloadJsonReport);

    els.btnOpenProctorLanding.addEventListener("click", openProctorModal);
    els.btnOpenProctorResult.addEventListener("click", openProctorModal);
    els.btnCancelProctor.addEventListener("click", closeProctorModal);
    els.proctorResetForm.addEventListener("submit", handleProctorResetSubmit);

    // Cek apakah ada sesi tersimpan sebelumnya di localStorage
    const saved = loadState();
    if (!saved) {
      switchView("landing");
      return;
    }

    state = saved;

    // Jika ujian sudah selesai / waktu habis / diskualifikasi -> kunci langsung di halaman hasil
    if (state.status !== "in_progress") {
      renderResultView();
      return;
    }

    // Jika halaman dimuat ulang di tengah ujian aktif:
    if (Date.now() >= state.endTime) {
      finishExam("timeout", "Waktu ujian telah habis saat halaman dimuat ulang.");
      return;
    }

    // Catat upaya reload sebagai pelanggaran dan wajibkan kembali masuk fullscreen
    switchView("exam");
    els.examParticipantInfo.textContent = `${state.participant.name} • ${state.participant.nim} (${state.participant.className})`;
    renderCurrentQuestion();
    renderQuestionNavGrid();
    startTimer();
    updateFullscreenBadge(window.AntiCheatEngine.isFullscreen());

    handleViolation({
      code: "PAGE_RELOAD",
      category: "Memuat Ulang Halaman Saat Ujian",
      detail: "Peserta mencoba melakukan refresh/reload browser saat sesi ujian masih berlangsung.",
      timestamp: new Date().toISOString()
    });

    if (state && state.status === "in_progress") {
      antiCheat.start();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
