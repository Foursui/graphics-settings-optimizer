// Examples to check
// Refresh 144, VRR 48 to 144, margin 3: cap = min(144, 144) - 3 = 141.
// Refresh 240, VRR 30 to 240, margin 3: cap = 237.
// Refresh 165, VRR 48 to 165, margin 3: cap = 162.
// Refresh 144, V-Sync only: cap = 143.
// Refresh 360, VRR 60 to 360, margin 0: cap = 360, with the warning that the game's own frame rate usually decides the result.
// Refresh 144, VRR blank: the message asking for the VRR range.

(function () {
  "use strict";

  var refreshInput = document.getElementById("refresh");
  var modeSelect = document.getElementById("mode");
  var vrrMinInput = document.getElementById("vrr-min");
  var vrrMaxInput = document.getElementById("vrr-max");
  var expectedInput = document.getElementById("expected");
  var marginInput = document.getElementById("margin");

  var errorLine = document.getElementById("calc-error");
  var resultBlock = document.getElementById("calc-result");
  var capValue = document.getElementById("cap-value");
  var frameTimeLine = document.getElementById("frame-time");
  var formulaLine = document.getElementById("formula-line");
  var warningLine = document.getElementById("cap-warning");

  function readNumber(text) {
    var trimmed = String(text).trim();
    if (trimmed === "") return { blank: true, invalid: false, value: null };
    if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return { blank: false, invalid: true, value: null };
    var value = Number(trimmed);
    if (!isFinite(value)) return { blank: false, invalid: true, value: null };
    return { blank: false, invalid: false, value: value };
  }

  function formatNumber(value) {
    return String(Math.round(value * 100) / 100);
  }

  function fail(message) {
    return { ok: false, message: message, cap: null, frameTime: null, formula: "", warning: "" };
  }

  function compute() {
    var refresh = readNumber(refreshInput.value);
    if (refresh.blank) return fail("Enter your monitor's refresh rate in Hz.");
    if (refresh.invalid) return fail("Refresh rate must be a plain number, such as 144.");
    if (refresh.value <= 0) return fail("Refresh rate must be above 0.");
    if (refresh.value < 24 || refresh.value > 1000) return fail("Refresh rate must be between 24 and 1000 Hz.");

    var margin = readNumber(marginInput.value);
    if (margin.blank) return fail("Enter a cap margin between 0 and 20 Hz.");
    if (margin.invalid) return fail("Cap margin must be a plain number, such as 3.");
    if (margin.value < 0) return fail("Cap margin cannot be negative.");
    if (margin.value > 20) return fail("Cap margin must be 20 Hz or less.");

    var mode = modeSelect.value === "vsync" ? "vsync" : "vrr";
    var expected = readNumber(expectedInput.value);
    if (!expected.blank) {
      if (expected.invalid) return fail("Expected frame rate must be a plain number, such as 120.");
      if (expected.value <= 0) return fail("Expected frame rate must be above 0.");
    }

    var cap;
    var formula;

    if (mode === "vsync") {
      cap = Math.floor(refresh.value - 1);
      formula = "cap = refresh rate \u2212 1, rounded down = " + formatNumber(refresh.value) + " \u2212 1 = " + formatNumber(cap);
      if (cap < 1) return fail("That refresh rate leaves no usable cap. Check the number.");
    } else {
      var vrrMin = readNumber(vrrMinInput.value);
      var vrrMax = readNumber(vrrMaxInput.value);
      if (vrrMin.blank && vrrMax.blank) {
        return fail("Enter your display's VRR range, minimum and maximum in Hz. The page does not guess it.");
      }
      if (vrrMin.blank || vrrMax.blank) return fail("Enter both the VRR minimum and the VRR maximum.");
      if (vrrMin.invalid || vrrMax.invalid) return fail("VRR minimum and maximum must be plain numbers, such as 48 and 144.");
      if (vrrMin.value <= 0 || vrrMax.value <= 0) return fail("VRR values must be above 0.");
      if (vrrMin.value < 1 || vrrMin.value > 1000 || vrrMax.value < 1 || vrrMax.value > 1000) {
        return fail("VRR values must be between 1 and 1000 Hz.");
      }
      if (vrrMin.value >= vrrMax.value) return fail("VRR minimum must be below the VRR maximum.");
      if (vrrMax.value > refresh.value) return fail("VRR maximum cannot be higher than the refresh rate.");

      var top = Math.min(vrrMax.value, refresh.value);
      cap = top - margin.value;
      if (cap <= 0) return fail("That margin leaves no usable cap. Lower the margin.");
      formula = "cap = min(VRR max, refresh rate) \u2212 margin = min(" + formatNumber(vrrMax.value) + ", " +
        formatNumber(refresh.value) + ") \u2212 " + formatNumber(margin.value) + " = " + formatNumber(cap);
    }

    var frameTime = 1000 / cap;
    if (!isFinite(frameTime) || frameTime <= 0) return fail("Those numbers cannot make a frame time. Check them.");

    var warning;
    if (!expected.blank) {
      if (expected.value > cap + 0.0005) {
        warning = "The cap will limit this game. Your expected average of " + formatNumber(expected.value) +
          " FPS is above the cap.";
      } else if (expected.value < cap - 0.0005) {
        warning = "The cap does nothing for this game. The game's own frame rate is the limit.";
      } else {
        warning = "The expected average matches the cap, so some frames will still land above it.";
      }
    } else if (mode === "vrr" && margin.value === 0) {
      warning = "With a margin of 0 the cap sits at the top of the range, so the game's own frame rate usually decides the result.";
    } else {
      warning = "Enter the game's expected average frame rate to see whether this cap would limit it.";
    }

    return {
      ok: true,
      message: "",
      cap: cap,
      frameTime: frameTime,
      formula: formula,
      warning: warning
    };
  }

  function render() {
    var result = compute();
    var vsync = modeSelect.value === "vsync";
    vrrMinInput.disabled = vsync;
    vrrMaxInput.disabled = vsync;

    if (!result.ok) {
      errorLine.hidden = false;
      errorLine.textContent = result.message;
      resultBlock.hidden = true;
      capValue.textContent = "";
      frameTimeLine.textContent = "";
      formulaLine.textContent = "";
      warningLine.textContent = "";
      return;
    }

    errorLine.hidden = true;
    errorLine.textContent = "";
    resultBlock.hidden = false;
    capValue.textContent = formatNumber(result.cap);
    frameTimeLine.textContent = "Frame time " + result.frameTime.toFixed(3) + " ms, estimate from formula.";
    formulaLine.textContent = result.formula;
    warningLine.textContent = result.warning;
  }

  [refreshInput, vrrMinInput, vrrMaxInput, expectedInput, marginInput].forEach(function (field) {
    field.addEventListener("input", render);
  });
  modeSelect.addEventListener("change", render);

  var THEME_KEY = "qeo-theme";
  var themeToggle = document.getElementById("theme-toggle");
  var colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function activeTheme() {
    var savedTheme = document.documentElement.getAttribute("data-theme");
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : colorSchemeQuery.matches ? "dark" : "light";
  }

  function syncThemeToggle() {
    var theme = activeTheme();
    var nextTheme = theme === "dark" ? "light" : "dark";
    themeToggle.textContent = nextTheme === "dark" ? "Dark" : "Light";
    themeToggle.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    themeToggle.title = "Switch to " + nextTheme + " theme";
  }

  themeToggle.addEventListener("click", function () {
    var nextTheme = activeTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (error) {}
    syncThemeToggle();
  });

  colorSchemeQuery.addEventListener("change", function () {
    var savedTheme = document.documentElement.getAttribute("data-theme");
    if (savedTheme !== "light" && savedTheme !== "dark") syncThemeToggle();
  });

  render();
  syncThemeToggle();
})();
