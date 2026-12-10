"use strict";

/*
Hand-checked conversions. cm/360 = 2.54 * 360 / (DPI * sensitivity * yaw).
Target sensitivity = source sensitivity * source yaw / target yaw. eDPI = DPI * sensitivity.

1. DPI 800, sensitivity 1.000, yaw 0.022: eDPI 800, cm/360 = 914.4 / 17.6 = 51.95 -> 52.0 cm
2. DPI 1600, sensitivity 1.000, yaw 0.022: eDPI 1600, cm/360 = 914.4 / 35.2 = 25.98 -> 26.0 cm
3. DPI 400, sensitivity 2.500, yaw 0.022: eDPI 1000, cm/360 = 914.4 / 22 = 41.56 -> 41.6 cm
4. DPI 800, sensitivity 3.000, yaw 0.022: eDPI 2400, cm/360 = 914.4 / 52.8 = 17.32 -> 17.3 cm
5. DPI 1200, sensitivity 0.750, yaw 0.022: eDPI 900, cm/360 = 914.4 / 19.8 = 46.18 -> 46.2 cm
6. Conversion check, DPI 800, source sensitivity 1.000 at yaw 0.022, target yaw 0.07:
   target sensitivity = 1 * 0.022 / 0.07 = 0.3143 -> 0.314, eDPI = 800 * 0.3143 = 251.4 -> 251,
   cm/360 = 914.4 / (251.43 * 0.07) = 914.4 / 17.6 = 51.95 -> 52.0 cm, unchanged as it should be
*/

const games = (window.QEO_GAMES || []).filter((game) => game.checked && Number.isFinite(game.yaw) && game.yaw > 0);
const gameById = new Map(games.map((game) => [game.id, game]));
const defaultSource = games[0];
const defaultTargetIds = games
  .filter((game) => game.id !== defaultSource?.id)
  .slice(0, 3)
  .map((game) => game.id);

const form = document.getElementById("converter-form");
const sourceSelect = document.getElementById("source-game");
const dpiInput = document.getElementById("dpi");
const sensitivityInput = document.getElementById("sensitivity");
const targetContainer = document.getElementById("target-games");
const formError = document.getElementById("form-error");
const resultState = document.getElementById("result-state");
const resultsRegion = document.getElementById("results-region");
const resultsGrid = document.getElementById("results-grid");
const shareUrlInput = document.getElementById("share-url");
const copyResultButton = document.getElementById("copy-result");
const copyLinkButton = document.getElementById("copy-link");
const copyStatus = document.getElementById("copy-status");
const sourceList = document.getElementById("source-list");
const themeToggle = document.getElementById("theme-toggle");
const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

const targetInputs = new Map();
const resultCards = new Map();
let lastResult = null;
let lastOrderKey = "";
let copyStatusTimer = 0;
let pendingHashNotice = "";

function getGame(id) {
  return gameById.get(id) || null;
}

function getSelectedTargets() {
  return games.filter((game) => targetInputs.get(game.id)?.checked && !targetInputs.get(game.id)?.disabled);
}

function readDpi(input) {
  const raw = input.value.trim();
  if (!raw) return { error: "Enter your mouse DPI." };
  if (!/^\d+$/.test(raw)) return { error: "Mouse DPI must be a whole number between 1 and 100000." };
  const value = Number(raw);
  if (value < 1 || value > 100000) return { error: "Mouse DPI must be a whole number between 1 and 100000." };
  return { value };
}

function readSensitivity(input) {
  const raw = input.value.trim();
  if (!raw) return { error: "Enter your in-game sensitivity." };
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return { error: "Sensitivity must be a number greater than 0." };
  if (value < 0.001 || value > 1000) return { error: "Sensitivity must be between 0.001 and 1000." };
  return { value };
}

function formatNumber(value, kind) {
  if (!Number.isFinite(value)) return "—";
  const digits = kind === "sensitivity" ? 3 : kind === "cm" ? 1 : 0;
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00`));
}

function buildControls() {
  if (!games.length) {
    formError.textContent = "Game data could not be loaded. Refresh the page to try again.";
    formError.hidden = false;
    resultState.querySelector("p").textContent = "The calculator is unavailable until the game data loads.";
    return;
  }

  games.forEach((game) => {
    const option = document.createElement("option");
    option.value = game.id;
    option.textContent = game.name;
    sourceSelect.append(option);

    const label = document.createElement("label");
    label.className = "check-option";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = `target-${game.id}`;
    input.value = game.id;
    input.checked = defaultTargetIds.includes(game.id);

    const text = document.createElement("span");
    text.textContent = game.name;

    label.append(input, text);
    targetContainer.append(label);
    targetInputs.set(game.id, input);
    input.addEventListener("change", updateCalculator);
  });

  sourceSelect.value = defaultSource.id;
  configureSource(defaultSource);
  buildResultCards();
  buildSourceList();
}

function configureSource(game) {
  targetInputs.forEach((input, id) => {
    const isSource = id === game.id;
    input.disabled = isSource;
    if (isSource) input.checked = false;
  });
}

function buildResultCards() {
  games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "card result-card";
    card.hidden = true;
    card.dataset.game = game.id;

    const kicker = document.createElement("p");
    kicker.className = "result-kicker";

    const heading = document.createElement("h3");
    heading.textContent = game.name;

    const value = document.createElement("output");
    value.className = "sensitivity-value";

    const valueLabel = document.createElement("p");
    valueLabel.className = "sensitivity-label";

    const metrics = document.createElement("dl");
    metrics.className = "metrics";
    const edpiTerm = document.createElement("dt");
    edpiTerm.textContent = "eDPI";
    const edpiValue = document.createElement("dd");
    const cmTerm = document.createElement("dt");
    cmTerm.textContent = "cm/360";
    const cmValue = document.createElement("dd");
    metrics.append(edpiTerm, edpiValue, cmTerm, cmValue);

    const context = document.createElement("p");
    context.className = "result-context";
    context.textContent = `Yaw ${game.yaw}`;

    const sourceLink = document.createElement("a");
    sourceLink.className = "result-source";
    sourceLink.href = game.source;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Factor source";
    sourceLink.title = `Checked ${formatDate(game.checked)}`;

    card.append(kicker, heading, value, valueLabel, metrics, context, sourceLink);
    resultsGrid.append(card);
    resultCards.set(game.id, { card, kicker, value, valueLabel, edpiValue, cmValue });
  });
}

function buildSourceList() {
  games.forEach((game) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = game.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = game.name;
    item.append(link, document.createTextNode(` — ${game.formula}, checked ${formatDate(game.checked)}`));
    sourceList.append(item);
  });
}

function showError(message, invalidFields = []) {
  formError.textContent = message;
  formError.hidden = false;
  dpiInput.setAttribute("aria-invalid", String(invalidFields.includes("dpi")));
  sensitivityInput.setAttribute("aria-invalid", String(invalidFields.includes("sensitivity")));
  targetContainer.setAttribute("aria-invalid", String(invalidFields.includes("targets")));
  resultState.hidden = false;
  resultsRegion.hidden = true;
  lastResult = null;
  copyResultButton.disabled = true;
  copyLinkButton.disabled = true;
  shareUrlInput.value = "";
  copyStatus.textContent = "";
  resultCards.forEach(({ card }) => { card.hidden = true; });
}

function updateCalculator() {
  if (!games.length) return;

  const source = getGame(sourceSelect.value) || defaultSource;
  const dpi = readDpi(dpiInput);
  const sensitivity = readSensitivity(sensitivityInput);
  const targets = getSelectedTargets();
  const messages = [];
  const invalidFields = [];

  if (dpi.error) {
    messages.push(dpi.error);
    invalidFields.push("dpi");
  }
  if (sensitivity.error) {
    messages.push(sensitivity.error);
    invalidFields.push("sensitivity");
  }
  if (!targets.length) {
    messages.push("Choose at least one target game.");
    invalidFields.push("targets");
  }

  if (messages.length) {
    showError([pendingHashNotice, ...messages].filter(Boolean).join(" "), invalidFields);
    pendingHashNotice = "";
    clearInvalidHash();
    return;
  }

  const sourceEdpi = dpi.value * sensitivity.value;
  const sourceCm360 = 2.54 * 360 / (sourceEdpi * source.yaw);

  if (![sourceEdpi, sourceCm360].every((value) => Number.isFinite(value) && value > 0)) {
    showError("Those values are too large to calculate safely. Enter smaller DPI or sensitivity values.", ["dpi", "sensitivity"]);
    clearInvalidHash();
    return;
  }

  const sourceCard = resultCards.get(source.id);
  resultCards.forEach(({ card, kicker, valueLabel }) => {
    const isSource = card.dataset.game === source.id;
    kicker.textContent = isSource ? "Source" : "Target";
    valueLabel.textContent = isSource ? "In-game sensitivity" : "Equivalent sensitivity";
    card.hidden = true;
  });

  sourceCard.value.textContent = formatNumber(sensitivity.value, "sensitivity");
  sourceCard.edpiValue.textContent = formatNumber(sourceEdpi, "edpi");
  sourceCard.cmValue.textContent = formatNumber(sourceCm360, "cm");

  const orderKey = `${source.id}|${targets.map((game) => game.id).join(",")}`;
  if (orderKey !== lastOrderKey) {
    resultsGrid.prepend(sourceCard.card);
    targets.forEach((game) => resultsGrid.append(resultCards.get(game.id).card));
    lastOrderKey = orderKey;
  }
  sourceCard.card.hidden = false;

  const conversions = [];
  for (const game of targets) {
    const targetSensitivity = sensitivity.value * source.yaw / game.yaw;
    const targetEdpi = dpi.value * targetSensitivity;
    const targetCm360 = 2.54 * 360 / (targetEdpi * game.yaw);

    if (![targetSensitivity, targetEdpi, targetCm360].every((value) => Number.isFinite(value) && value > 0)) {
      showError("A conversion is too large to calculate safely. Enter smaller DPI or sensitivity values.", ["dpi", "sensitivity"]);
      clearInvalidHash();
      return;
    }

    const card = resultCards.get(game.id);
    card.card.hidden = false;
    card.value.textContent = formatNumber(targetSensitivity, "sensitivity");
    card.edpiValue.textContent = formatNumber(targetEdpi, "edpi");
    card.cmValue.textContent = formatNumber(targetCm360, "cm");
    conversions.push({ game, sensitivity: targetSensitivity, edpi: targetEdpi, cm360: targetCm360 });
  }

  formError.hidden = true;
  dpiInput.setAttribute("aria-invalid", "false");
  sensitivityInput.setAttribute("aria-invalid", "false");
  targetContainer.setAttribute("aria-invalid", "false");
  resultState.hidden = true;
  resultsRegion.hidden = false;
  copyResultButton.disabled = false;
  copyLinkButton.disabled = false;

  const state = { source, dpi: dpi.value, sensitivity: sensitivity.value, sourceEdpi, sourceCm360, targets: conversions };
  lastResult = state;
  updateShareLink(state);
}

function clearInvalidHash() {
  if (!window.location.hash) return;
  try {
    const url = new URL(window.location.href);
    url.hash = "";
    history.replaceState(null, "", url.href);
  } catch (error) {}
}

function updateShareLink(state) {
  const params = new URLSearchParams({
    game: state.source.id,
    dpi: String(state.dpi),
    sensitivity: String(state.sensitivity),
    targets: state.targets.map(({ game }) => game.id).join(",")
  });

  const url = new URL(window.location.href);
  url.hash = params.toString();
  shareUrlInput.value = url.href;
  try {
    history.replaceState({ qeoSensitivity: true }, "", url.href);
  } catch (error) {}
}

function restoreFromHash() {
  if (!defaultSource) return false;
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (!params.has("game")) return false;

  const requestedSource = getGame(params.get("game"));
  if (!requestedSource) pendingHashNotice = "This link names a game that is not listed, so the default source was loaded.";
  const source = requestedSource || defaultSource;
  sourceSelect.value = source.id;

  if (params.has("dpi")) dpiInput.value = params.get("dpi");
  if (params.has("sensitivity")) sensitivityInput.value = params.get("sensitivity");
  configureSource(source);

  const requestedTargets = new Set((params.get("targets") || "").split(",").filter(Boolean));
  targetInputs.forEach((input, id) => {
    input.checked = id !== source.id && requestedTargets.has(id);
  });
  return true;
}

function resultText(result) {
  const lines = [
    "Qeo mouse sensitivity conversion (hipfire)",
    `Source: ${result.source.name}`,
    `DPI: ${formatNumber(result.dpi, "dpi")}`,
    `Sensitivity: ${formatNumber(result.sensitivity, "sensitivity")}`,
    `eDPI: ${formatNumber(result.sourceEdpi, "edpi")}`,
    `cm/360: ${formatNumber(result.sourceCm360, "cm")}`,
    ""
  ];
  result.targets.forEach(({ game, sensitivity, edpi, cm360 }) => {
    lines.push(`${game.name}: sensitivity ${formatNumber(sensitivity, "sensitivity")}, eDPI ${formatNumber(edpi, "edpi")}, cm/360 ${formatNumber(cm360, "cm")}`);
  });
  lines.push(
    "",
    "Limits: the converter estimates a matching sensitivity from each game's published formula. It does not measure your aim or your mouse.",
    "Matching by cm/360 gives similar physical movement, not identical feel. Track speed, muscle memory, and the game's own curves still differ.",
    "Hipfire only. Aimed and scoped sensitivity is not converted."
  );
  return lines.join("\n");
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {}
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Copy was not available");
}

function announceCopy(message) {
  window.clearTimeout(copyStatusTimer);
  copyStatus.textContent = message;
  copyStatusTimer = window.setTimeout(() => { copyStatus.textContent = ""; }, 3000);
}

copyResultButton.addEventListener("click", async () => {
  if (!lastResult) return;
  try {
    await copyText(resultText(lastResult));
    announceCopy("Result copied as plain text.");
  } catch (error) {
    announceCopy("Copy failed. Your browser may not allow clipboard access.");
  }
});

copyLinkButton.addEventListener("click", async () => {
  if (!lastResult) return;
  try {
    await copyText(shareUrlInput.value);
    announceCopy("Share link copied.");
  } catch (error) {
    shareUrlInput.focus();
    shareUrlInput.select();
    announceCopy("Copy failed. The link is selected so you can copy it manually.");
  }
});

sourceSelect.addEventListener("change", () => {
  const source = getGame(sourceSelect.value);
  if (source) configureSource(source);
  updateCalculator();
});

[dpiInput, sensitivityInput].forEach((input) => {
  input.addEventListener("input", updateCalculator);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateCalculator();
});

window.addEventListener("hashchange", () => {
  if (restoreFromHash()) updateCalculator();
});

function activeTheme() {
  const savedTheme = document.documentElement.getAttribute("data-theme");
  return savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : colorSchemeQuery.matches ? "dark" : "light";
}

function syncThemeToggle() {
  const theme = activeTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.textContent = nextTheme === "dark" ? "Dark" : "Light";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.title = `Switch to ${nextTheme} theme`;
}

themeToggle.addEventListener("click", () => {
  const nextTheme = activeTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nextTheme);
  try {
    localStorage.setItem("qeo-theme", nextTheme);
  } catch (error) {}
  syncThemeToggle();
});

colorSchemeQuery.addEventListener("change", () => {
  const savedTheme = document.documentElement.getAttribute("data-theme");
  if (savedTheme !== "light" && savedTheme !== "dark") syncThemeToggle();
});

buildControls();
restoreFromHash();
updateCalculator();
syncThemeToggle();
