/**
 * Strict Anti-Cheat & Fullscreen Enforcement Engine
 * Memantau fullscreen, perpindahan tab/jendela/desktop, klik kanan,
 * tombol F1-F12, copy-paste-cut, DevTools, PrintScreen, dan shortcut terlarang.
 */

(function (global) {
  "use strict";

  const FUNCTION_KEYS = new Set([
    "F1", "F2", "F3", "F4", "F5", "F6",
    "F7", "F8", "F9", "F10", "F11", "F12"
  ]);

  const LOCKABLE_KEYS = [
    "Escape",
    "F1", "F2", "F3", "F4", "F5", "F6",
    "F7", "F8", "F9", "F10", "F11", "F12"
  ];

  const BLOCKED_CTRL_KEYS = {
    c: { code: "COPY_PASTE", label: "Percobaan Copy (Ctrl+C)" },
    v: { code: "COPY_PASTE", label: "Percobaan Paste (Ctrl+V)" },
    x: { code: "COPY_PASTE", label: "Percobaan Cut (Ctrl+X)" },
    a: { code: "COPY_PASTE", label: "Percobaan Select All (Ctrl+A)" },
    u: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan View Source (Ctrl+U)" },
    s: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Simpan Halaman (Ctrl+S)" },
    p: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Cetak Halaman (Ctrl+P)" },
    f: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Pencarian Halaman (Ctrl+F)" },
    r: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Muat Ulang Halaman (Ctrl+R)" },
    t: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Membuka Tab Baru (Ctrl+T)" },
    n: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Membuka Jendela Baru (Ctrl+N)" },
    w: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Menutup Tab (Ctrl+W)" },
    j: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Membuka Unduhan/Console (Ctrl+J)" },
    h: { code: "FORBIDDEN_SHORTCUT", label: "Percobaan Membuka Riwayat (Ctrl+H)" }
  };

  class AntiCheatEngine {
    constructor(options) {
      this.onViolation = options.onViolation || function () {};
      this.onFullscreenChange = options.onFullscreenChange || function () {};

      this.isMonitoring = false;
      this.lastViolationAt = 0;
      this.suppressUntil = 0;
      this.blurTimer = null;

      // Bind handlers so they can be cleanly removed
      this._handleContextMenu = this._handleContextMenu.bind(this);
      this._handleKeyDown = this._handleKeyDown.bind(this);
      this._handleKeyUp = this._handleKeyUp.bind(this);
      this._handleCopy = this._handleClipboard.bind(this, "Copy");
      this._handlePaste = this._handleClipboard.bind(this, "Paste");
      this._handleCut = this._handleClipboard.bind(this, "Cut");
      this._handleDragStart = this._handleDragOrDrop.bind(this);
      this._handleDrop = this._handleDragOrDrop.bind(this);
      this._handleSelectStart = this._handleSelectStart.bind(this);
      this._handleVisibilityChange = this._handleVisibilityChange.bind(this);
      this._handleWindowBlur = this._handleWindowBlur.bind(this);
      this._handleFullscreenChange = this._handleFullscreenChange.bind(this);
      this._handleBeforeUnload = this._handleBeforeUnload.bind(this);
    }

    static isFullscreen() {
      return Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
    }

    static async enterFullscreen() {
      const el = document.documentElement;
      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen({ navigationUI: "hide" });
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        } else if (el.mozRequestFullScreen) {
          await el.mozRequestFullScreen();
        } else if (el.msRequestFullscreen) {
          await el.msRequestFullscreen();
        } else {
          return { ok: false, reason: "Browser tidak mendukung Fullscreen API." };
        }
      } catch (err) {
        return {
          ok: false,
          reason: err && err.message ? err.message : "Gagal masuk ke mode fullscreen."
        };
      }

      await AntiCheatEngine.tryLockKeyboard();
      return { ok: AntiCheatEngine.isFullscreen() };
    }

    static async exitFullscreen() {
      AntiCheatEngine.tryUnlockKeyboard();
      if (!AntiCheatEngine.isFullscreen()) return;
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          await document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          await document.msExitFullscreen();
        }
      } catch (_) {
        // Abaikan error saat keluar fullscreen
      }
    }

    static async tryLockKeyboard() {
      try {
        if (navigator.keyboard && typeof navigator.keyboard.lock === "function") {
          await navigator.keyboard.lock(LOCKABLE_KEYS);
        }
      } catch (_) {
        // Keyboard Lock API opsional (hanya didukung sebagian browser Chromium)
      }
    }

    static tryUnlockKeyboard() {
      try {
        if (navigator.keyboard && typeof navigator.keyboard.unlock === "function") {
          navigator.keyboard.unlock();
        }
      } catch (_) {
        // Abaikan
      }
    }

    /**
     * Suppresses focus/fullscreen transition events briefly (e.g., while re-entering fullscreen).
     */
    suppressTemporarily(ms = 900) {
      this.suppressUntil = Math.max(this.suppressUntil, Date.now() + ms);
    }

    start() {
      if (this.isMonitoring) return;
      this.isMonitoring = true;
      this.lastViolationAt = 0;
      this.suppressTemporarily(700);

      document.addEventListener("contextmenu", this._handleContextMenu, true);
      window.addEventListener("keydown", this._handleKeyDown, true);
      window.addEventListener("keyup", this._handleKeyUp, true);
      document.addEventListener("copy", this._handleCopy, true);
      document.addEventListener("paste", this._handlePaste, true);
      document.addEventListener("cut", this._handleCut, true);
      document.addEventListener("dragstart", this._handleDragStart, true);
      document.addEventListener("drop", this._handleDrop, true);
      document.addEventListener("selectstart", this._handleSelectStart, true);
      document.addEventListener("visibilitychange", this._handleVisibilityChange, true);
      window.addEventListener("blur", this._handleWindowBlur, true);
      document.addEventListener("fullscreenchange", this._handleFullscreenChange, true);
      document.addEventListener("webkitfullscreenchange", this._handleFullscreenChange, true);
      window.addEventListener("beforeunload", this._handleBeforeUnload);
    }

    stop() {
      if (!this.isMonitoring) return;
      this.isMonitoring = false;
      if (this.blurTimer) {
        clearTimeout(this.blurTimer);
        this.blurTimer = null;
      }

      document.removeEventListener("contextmenu", this._handleContextMenu, true);
      window.removeEventListener("keydown", this._handleKeyDown, true);
      window.removeEventListener("keyup", this._handleKeyUp, true);
      document.removeEventListener("copy", this._handleCopy, true);
      document.removeEventListener("paste", this._handlePaste, true);
      document.removeEventListener("cut", this._handleCut, true);
      document.removeEventListener("dragstart", this._handleDragStart, true);
      document.removeEventListener("drop", this._handleDrop, true);
      document.removeEventListener("selectstart", this._handleSelectStart, true);
      document.removeEventListener("visibilitychange", this._handleVisibilityChange, true);
      window.removeEventListener("blur", this._handleWindowBlur, true);
      document.removeEventListener("fullscreenchange", this._handleFullscreenChange, true);
      document.removeEventListener("webkitfullscreenchange", this._handleFullscreenChange, true);
      window.removeEventListener("beforeunload", this._handleBeforeUnload);

      AntiCheatEngine.tryUnlockKeyboard();
    }

    _triggerViolation(code, category, detail, cooldownMs = 1100) {
      if (!this.isMonitoring) return;
      const now = Date.now();
      if (now < this.suppressUntil) return;
      if (now - this.lastViolationAt < cooldownMs) return;

      this.lastViolationAt = now;
      this.onViolation({
        code,
        category,
        detail,
        timestamp: new Date().toISOString()
      });
    }

    _handleContextMenu(e) {
      if (!this.isMonitoring) return;
      e.preventDefault();
      e.stopPropagation();
      this._triggerViolation(
        "RIGHT_CLICK",
        "Klik Kanan Dilarang",
        "Terdeteksi percobaan membuka menu klik kanan (context menu) saat ujian berlangsung.",
        700
      );
    }

    _handleClipboard(actionName, e) {
      if (!this.isMonitoring) return;
      e.preventDefault();
      e.stopPropagation();
      this._triggerViolation(
        "COPY_PASTE",
        "Copy / Paste Dilarang",
        `Terdeteksi aktivitas ${actionName} pada halaman ujian.`,
        800
      );
    }

    _handleDragOrDrop(e) {
      if (!this.isMonitoring) return;
      e.preventDefault();
      e.stopPropagation();
    }

    _handleSelectStart(e) {
      if (!this.isMonitoring) return;
      // Izinkan seleksi hanya jika sedang berada di input kode pengawas (di luar area soal)
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault();
    }

    _handleKeyDown(e) {
      if (!this.isMonitoring) return;

      const key = e.key || "";
      const keyLower = key.toLowerCase();
      const keyCode = e.keyCode || e.which || 0;

      // 1. Blokir semua tombol F1 - F12
      const isFunctionKey =
        FUNCTION_KEYS.has(key.toUpperCase()) || (keyCode >= 112 && keyCode <= 123);
      if (isFunctionKey) {
        e.preventDefault();
        e.stopPropagation();
        const labelKey = FUNCTION_KEYS.has(key.toUpperCase())
          ? key.toUpperCase()
          : `F${keyCode - 111}`;
        this._triggerViolation(
          "FUNCTION_KEY",
          "Tombol F1–F12 Dilarang",
          `Terdeteksi penekanan tombol fungsi terlarang (${labelKey}).`,
          700
        );
        return;
      }

      // 2. Blokir tombol Escape (keluar fullscreen / batal paksa)
      if (key === "Escape" || keyCode === 27) {
        e.preventDefault();
        e.stopPropagation();
        this._triggerViolation(
          "ESCAPE_KEY",
          "Percobaan Keluar Fullscreen (ESC)",
          "Terdeteksi penekanan tombol Escape saat mode fullscreen terkunci.",
          1200
        );
        return;
      }

      // 3. Blokir tombol PrintScreen
      if (key === "PrintScreen" || keyCode === 44) {
        e.preventDefault();
        e.stopPropagation();
        this._triggerViolation(
          "SCREENSHOT",
          "Percobaan Tangkapan Layar",
          "Terdeteksi penekanan tombol PrintScreen saat ujian berlangsung.",
          900
        );
        return;
      }

      // 4. Blokir tombol Windows / Meta (untuk pindah desktop / buka start menu)
      if (key === "Meta" || key === "OS" || keyCode === 91 || keyCode === 92) {
        e.preventDefault();
        e.stopPropagation();
        this._triggerViolation(
          "OS_SHORTCUT",
          "Shortcut Sistem / Pindah Desktop",
          "Terdeteksi penekanan tombol Windows / Command (Meta) saat ujian.",
          1000
        );
        return;
      }

      // 5. Blokir DevTools shortcut: Ctrl+Shift+I / J / C / K
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c", "k"].includes(keyLower)) {
        e.preventDefault();
        e.stopPropagation();
        this._triggerViolation(
          "DEVTOOLS",
          "Percobaan Membuka DevTools",
          `Terdeteksi kombinasi shortcut developer tools (Ctrl+Shift+${key.toUpperCase()}).`,
          900
        );
        return;
      }

      // 6. Blokir kombinasi Ctrl/Cmd berbahaya (Copy, Paste, Cut, Select All, View Source, Print, dll)
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const blocked = BLOCKED_CTRL_KEYS[keyLower];
        if (blocked) {
          e.preventDefault();
          e.stopPropagation();
          this._triggerViolation(
            blocked.code,
            blocked.code === "COPY_PASTE" ? "Copy / Paste Dilarang" : "Shortcut Terlarang",
            `Terdeteksi ${blocked.label}.`,
            800
          );
          return;
        }
      }

      // 7. Blokir Alt+Tab, Alt+F4, Alt+Escape
      if (e.altKey && (key === "Tab" || key === "Escape" || keyCode === 9 || keyCode === 115)) {
        e.preventDefault();
        e.stopPropagation();
        this._triggerViolation(
          "TAB_SWITCH",
          "Berpindah Aplikasi / Jendela",
          `Terdeteksi kombinasi terlarang Alt+${key}.`,
          1200
        );
      }
    }

    _handleKeyUp(e) {
      if (!this.isMonitoring) return;
      if (e.key === "PrintScreen" || e.keyCode === 44) {
        e.preventDefault();
        this._triggerViolation(
          "SCREENSHOT",
          "Percobaan Tangkapan Layar",
          "Terdeteksi penekanan tombol PrintScreen saat ujian berlangsung.",
          900
        );
      }
    }

    _handleVisibilityChange() {
      if (!this.isMonitoring) return;
      if (document.hidden) {
        if (this.blurTimer) {
          clearTimeout(this.blurTimer);
          this.blurTimer = null;
        }
        this._triggerViolation(
          "TAB_SWITCH",
          "Berpindah Tab / Minimize Browser",
          "Halaman ujian tidak lagi terlihat karena peserta berpindah tab, minimize jendela, atau berpindah desktop.",
          1300
        );
      }
    }

    _handleWindowBlur() {
      if (!this.isMonitoring) return;
      if (Date.now() < this.suppressUntil) return;

      // Beri jeda singkat 80ms agar jika visibilitychange ikut aktif, pesan lebih spesifik ke TAB_SWITCH
      if (this.blurTimer) clearTimeout(this.blurTimer);
      this.blurTimer = setTimeout(() => {
        this.blurTimer = null;
        if (!this.isMonitoring || document.hidden) return;
        this._triggerViolation(
          "WINDOW_BLUR",
          "Berpindah Jendela / Desktop Lain",
          "Jendela ujian kehilangan fokus (berpindah ke aplikasi lain, desktop virtual lain, atau layar sekunder).",
          1300
        );
      }, 80);
    }

    _handleFullscreenChange() {
      const active = AntiCheatEngine.isFullscreen();
      this.onFullscreenChange(active);

      if (!this.isMonitoring) return;
      if (!active) {
        this._triggerViolation(
          "FULLSCREEN_EXIT",
          "Keluar dari Mode Fullscreen",
          "Peserta keluar dari tampilan layar penuh (fullscreen) sebelum ujian selesai.",
          1300
        );
      } else {
        AntiCheatEngine.tryLockKeyboard();
      }
    }

    _handleBeforeUnload(e) {
      if (!this.isMonitoring) return;
      e.preventDefault();
      e.returnValue = "Ujian sedang berlangsung. Meninggalkan atau memuat ulang halaman akan dicatat sebagai pelanggaran!";
      return e.returnValue;
    }
  }

  global.AntiCheatEngine = AntiCheatEngine;
})(window);
