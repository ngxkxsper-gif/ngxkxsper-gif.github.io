/* CMC / NDW INC — Holiday 50% Off Promo & Black-Goat "NW" Countdown Controller
   Default TIMER_MODE: "daily" (honest midnight CT reset; sale runs through Jan 7, 2027).
   Override via URL query: ?timer=daily or ?timer=full
   Auto-cutoff: 2027-01-08T06:00:00Z (Jan 8, 2027 00:00 America/Chicago). */
(function () {
  var CUTOFF_MS = Date.parse("2027-01-08T06:00:00Z"); // Jan 8, 2027 00:00:00 CT (UTC-6)
  var SALE_END_MS = Date.parse("2027-01-08T05:59:59Z"); // Jan 7, 2027 11:59:59 PM CT

  window.CMC_HOLIDAY_CONFIG = Object.assign({
    TIMER_MODE: "daily", // "daily" (Option B, live default) | "full" (Option A)
    CUTOFF_ISO: "2027-01-08T06:00:00Z",
    SALE_END_ISO: "2027-01-08T05:59:59Z"
  }, window.CMC_HOLIDAY_CONFIG || {});

  function isEnded(nowMs) {
    return nowMs >= CUTOFF_MS;
  }

  function applyCutoff(nowMs) {
    var ended = isEnded(nowMs);
    document.documentElement.classList.toggle("promo-ended", ended);
    document.querySelectorAll(".promo-only").forEach(function (el) {
      el.hidden = ended;
    });
    document.querySelectorAll(".price-holiday").forEach(function (el) {
      el.hidden = ended;
    });
    document.querySelectorAll(".price-regular").forEach(function (el) {
      el.hidden = !ended;
    });
    return ended;
  }

  function resolveMode() {
    var params = new URLSearchParams(location.search);
    var q = (params.get("timer") || "").toLowerCase();
    if (q === "full" || q === "daily") return q;
    return window.CMC_HOLIDAY_CONFIG.TIMER_MODE === "full" ? "full" : "daily";
  }

  // Next midnight in America/Chicago (standard time UTC-6 in Dec/Jan; handles DST via Intl if ever needed)
  function msUntilChicagoMidnight(nowMs) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).formatToParts(new Date(nowMs));
      var h = 0, m = 0, s = 0;
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === "hour") h = parseInt(parts[i].value, 10) % 24;
        if (parts[i].type === "minute") m = parseInt(parts[i].value, 10);
        if (parts[i].type === "second") s = parseInt(parts[i].value, 10);
      }
      var elapsedSec = h * 3600 + m * 60 + s;
      var remSec = 86400 - elapsedSec;
      return Math.max(0, remSec * 1000);
    } catch (e) {
      // Fallback UTC-6
      var ctMs = nowMs - 6 * 3600 * 1000;
      var dayMs = 86400 * 1000;
      return dayMs - (((ctMs % dayMs) + dayMs) % dayMs);
    }
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function init() {
    var now = Date.now();
    if (applyCutoff(now)) return;

    var mode = resolveMode();
    var widget = document.getElementById("nw-goat-timer");
    if (!widget) return;

    widget.dataset.timerMode = mode;
    var labelEl = document.getElementById("nw-timer-label");
    var daysWrap = document.getElementById("nw-days-wrap");
    var dEl = document.getElementById("nw-d");
    var hEl = document.getElementById("nw-h");
    var mEl = document.getElementById("nw-m");
    var sEl = document.getElementById("nw-s");

    if (mode === "full") {
      if (labelEl) labelEl.textContent = "50% OFF HOLIDAY SPECIAL · ENDS JAN 7, 2027 (11:59 PM CT)";
      if (daysWrap) daysWrap.hidden = false;
    } else {
      if (labelEl) labelEl.textContent = "Today's Holiday Drop resets at midnight CT · 50% off Holiday Sale runs through Jan 7, 2027";
      if (daysWrap) daysWrap.hidden = true;
    }

    function tick() {
      var t = Date.now();
      if (applyCutoff(t)) {
        clearInterval(iv);
        return;
      }
      var rem = mode === "full" ? Math.max(0, SALE_END_MS - t) : msUntilChicagoMidnight(t);
      var totalSec = Math.floor(rem / 1000);
      var days = Math.floor(totalSec / 86400);
      var hrs = Math.floor((totalSec % 86400) / 3600);
      var mins = Math.floor((totalSec % 3600) / 60);
      var secs = totalSec % 60;
      if (dEl) dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hrs);
      if (mEl) mEl.textContent = pad(mins);
      if (sEl) sEl.textContent = pad(secs);
    }

    tick();
    var iv = setInterval(tick, 1000);
  }

  // Expose helper for verification
  window.CMC_APPLY_HOLIDAY_CUTOFF = function () { return applyCutoff(Date.now()); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
