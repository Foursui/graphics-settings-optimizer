"use strict";

const games = window.QEO_GAMES || [];
const gameById = new Map(games.map((game) => [game.id, game]));
const defaultSource = games[0];
const preferredTargets = ["valorant", "apex", "fortnite", "overwatch", "rainbow-six", "call-of-duty", "team-fortress-2", "quake-live"];
const defaultTargetIds = games
  .filter((game) => game.id !== defaultSource?.id)
  .sort((a, b) => {
    const aIndex = preferredTargets.indexOf(a.id);
    const bIndex = preferredTargets.indexOf(b.id);
    return (aIndex === -1 ? preferredTargets.length : aIndex) - (bIndex === -1 ? preferredTargets.length : bIndex);
  })
  .slice(0, 3)
  .map((game) => game.id);

const form = document.getElementById("converter-form");
const sourceSelect = document.getElementById("source-game");
const dpiInput = document.getElementById("dpi");
const sensitivityInput = document.getElementById("sensitivity");
const fovField = document.getElementById("fov-field");
const fovInput = document.getElementById("fov");
const fovHint = document.getElementById("fov-hint");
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
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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

function readPositiveNumber(input) {
  const raw = input.value.trim();
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function yawAtFov(game, fov) {
  if (game.fov.scale !== "horizontal-tangent") return game.yaw;
  const radians = (degrees) => degrees * Math.PI / 180;
  return game.yaw * Math.tan(radians(fov / 2)) / Math.tan(radians(game.fov.reference / 2));
}

function formatNumber(value, kind) {
  if (!Number.isFinite(value)) return "—";
  const absolute = Math.abs(value);
  const fractionDigits = kind === "sensitivity"
    ? absolute >= 100 ? 2 : absolute >= 1 ? 3 : 4
    : kind === "edpi"
      ? absolute >= 1000 ? 1 : 2
      : 2;

  if (absolute > 0 && absolute < 10 ** -fractionDigits) {
    return value.toExponential(2).replace("e-", "e−");
  }

  return value.toLocaleString("en-US", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: kind === "cm" ? 1 : 0
  });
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

function configureSource(game, requestedFov) {
  const usesFov = game.fov.scale !== "none";
  fovField.hidden = !usesFov;
  fovInput.disabled = !usesFov;
  fovInput.min = String(game.fov.min ?? 1);
  fovInput.max = String(game.fov.max ?? 179);
  fovInput.value = requestedFov ?? String(game.fov.default);
  fovHint.textContent = usesFov
    ? `${game.name} changes its rotation scale with horizontal FOV.`
    : "This game does not scale its hipfire sensitivity with FOV.";

  targetInputs.forEach((input, id) => {
    const isSource = id === game.id;
    input.disabled = isSource;
    if (isSource) input.checked = false;
  });
}

function buildResultCards() {
  games.forEach((game) => {
    const isSource = game.id === defaultSource.id;
    const card = document.createElement("article");
    card.className = "card result-card";
    card.hidden = true;
    card.dataset.game = game.id;

    const kicker = document.createElement("p");
    kicker.className = "result-kicker";
    kicker.textContent = isSource ? "Source" : "Target";

    const heading = document.createElement("h3");
    heading.textContent = game.name;

    const value = document.createElement("output");
    value.className = "sensitivity-value";

    const valueLabel = document.createElement("p");
    valueLabel.className = "sensitivity-label";
    valueLabel.textContent = isSource ? "In-game sensitivity" : "Equivalent sensitivity";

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

    const rangeNote = document.createElement("p");
    rangeNote.className = "range-note";
    rangeNote.hidden = true;

    const sourceLink = document.createElement("a");
    sourceLink.className = "result-source";
    sourceLink.href = game.source;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Factor source";
    sourceLink.title = `Verified ${formatDate(game.verified)}`;

    card.append(kicker, heading, value, valueLabel, metrics, context, rangeNote, sourceLink);
    resultsGrid.append(card);
    resultCards.set(game.id, {
      card,
      kicker,
      value,
      valueLabel,
      edpiValue,
      cmValue,
      context,
      rangeNote
    });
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
    item.append(link, document.createTextNode(` — checked ${formatDate(game.verified)}`));
    sourceList.append(item);
  });
}

function setRangeNote(element, game, sensitivity) {
  const range = game.sensitivity;
  if (!range) {
    element.hidden = true;
    return;
  }
  if (sensitivity < range.min) {
    element.textContent = `Below the game's ${formatNumber(range.min, "sensitivity")} minimum; an exact match is not available.`;
    element.hidden = false;
  } else if (sensitivity > range.max) {
    element.textContent = `Above the game's ${formatNumber(range.max, "sensitivity")} maximum; an exact match is not available.`;
    element.hidden = false;
  } else {
    element.hidden = true;
  }
}

function showError(message, invalidFields = []) {
  formError.textContent = message;
  formError.hidden = false;
  dpiInput.setAttribute("aria-invalid", String(invalidFields.includes("dpi")));
  sensitivityInput.setAttribute("aria-invalid", String(invalidFields.includes("sensitivity")));
  fovInput.setAttribute("aria-invalid", String(invalidFields.includes("fov")));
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
  const dpi = readPositiveNumber(dpiInput);
  const sensitivity = readPositiveNumber(sensitivityInput);
  const targets = getSelectedTargets();
  const usesFov = source.fov.scale !== "none";
  const fov = usesFov ? Number(fovInput.value) : source.fov.default;
  const invalidFields = [];

  if (dpi === null) invalidFields.push("dpi");
  if (sensitivity === null) invalidFields.push("sensitivity");
  if (usesFov && (!Number.isFinite(fov) || fov < (source.fov.min ?? 1) || fov > (source.fov.max ?? 179))) {
    invalidFields.push("fov");
  }
  if (!targets.length) invalidFields.push("targets");

  if (invalidFields.length) {
    const messages = [];
    if (invalidFields.includes("dpi")) messages.push("Mouse DPI must be a number greater than 0.");
    if (invalidFields.includes("sensitivity")) messages.push("Sensitivity must be a number greater than 0.");
    if (invalidFields.includes("fov")) messages.push(`Horizontal FOV must be between ${source.fov.min ?? 1}° and ${source.fov.max ?? 179}°.`);
    if (invalidFields.includes("targets")) messages.push("Choose at least one target game.");
    showError([pendingHashNotice, ...messages].filter(Boolean).join(" "), invalidFields);
    pendingHashNotice = "";
    clearInvalidHash();
    return;
  }

  const sourceYaw = yawAtFov(source, usesFov ? fov : source.fov.default);
  const sourceEdpi = dpi * sensitivity;
  const sourceCm360 = 2.54 * 360 / (sourceEdpi * sourceYaw);

  if (![sourceYaw, sourceEdpi, sourceCm360].every((value) => Number.isFinite(value) && value > 0)) {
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

  resultsGrid.prepend(sourceCard.card);
  sourceCard.card.hidden = false;
  sourceCard.value.textContent = formatNumber(sensitivity, "sensitivity");
  sourceCard.edpiValue.textContent = formatNumber(sourceEdpi, "edpi");
  sourceCard.cmValue.textContent = formatNumber(sourceCm360, "cm");
  sourceCard.context.textContent = usesFov
    ? `${formatNumber(fov, "fov")}° horizontal FOV`
    : "Hipfire rotation";
  setRangeNote(sourceCard.rangeNote, source, sensitivity);

  const orderKey = `${source.id}|${targets.map((game) => game.id).join(",")}`;
  if (orderKey !== lastOrderKey) {
    resultsGrid.prepend(sourceCard.card);
    targets.forEach((game) => resultsGrid.append(resultCards.get(game.id).card));
    lastOrderKey = orderKey;
  }

  const conversions = [];
  for (const game of targets) {
    const targetYaw = yawAtFov(game, game.fov.default);
    const targetSensitivity = sensitivity * sourceYaw / targetYaw;
    const targetEdpi = dpi * targetSensitivity;
    const targetCm360 = 2.54 * 360 / (targetEdpi * targetYaw);

    if (![targetYaw, targetSensitivity, targetEdpi, targetCm360].every((value) => Number.isFinite(value) && value > 0)) {
      showError("A conversion is too large to calculate safely. Enter smaller DPI or sensitivity values.", ["dpi", "sensitivity"]);
      clearInvalidHash();
      return;
    }

    const card = resultCards.get(game.id);
    card.card.hidden = false;
    card.value.textContent = formatNumber(targetSensitivity, "sensitivity");
    card.edpiValue.textContent = formatNumber(targetEdpi, "edpi");
    card.cmValue.textContent = formatNumber(targetCm360, "cm");
    card.context.textContent = `${formatNumber(game.fov.default, "fov")}° default FOV`;
    setRangeNote(card.rangeNote, game, targetSensitivity);
    conversions.push({
      game,
      sensitivity: targetSensitivity,
      edpi: targetEdpi,
      cm360: targetCm360
    });
  }

  formError.hidden = true;
  dpiInput.setAttribute("aria-invalid", "false");
  sensitivityInput.setAttribute("aria-invalid", "false");
  fovInput.setAttribute("aria-invalid", "false");
  targetContainer.setAttribute("aria-invalid", "false");
  resultState.hidden = true;
  resultsRegion.hidden = false;
  copyResultButton.disabled = false;
  copyLinkButton.disabled = false;

  const state = {
    source,
    dpi,
    sensitivity,
    fov: usesFov ? fov : null,
    sourceEdpi,
    sourceCm360,
    targets: conversions
  };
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
  if (state.fov !== null) params.set("fov", String(state.fov));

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
  if (!requestedSource) pendingHashNotice = "This link names an unsupported source game, so the default source was loaded.";
  const source = requestedSource || defaultSource;
  sourceSelect.value = source.id;

  if (params.has("dpi")) dpiInput.value = params.get("dpi");
  if (params.has("sensitivity")) sensitivityInput.value = params.get("sensitivity");
  configureSource(source, params.has("fov") ? params.get("fov") : undefined);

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
    `cm/360: ${formatNumber(result.sourceCm360, "cm")}`
  ];
  if (result.fov !== null) lines.push(`Horizontal FOV: ${formatNumber(result.fov, "fov")}°`);
  lines.push("");
  result.targets.forEach(({ game, sensitivity, edpi, cm360 }) => {
    lines.push(
      `${game.name}: sensitivity ${formatNumber(sensitivity, "sensitivity")}, eDPI ${formatNumber(edpi, "edpi")}, cm/360 ${formatNumber(cm360, "cm")} (at ${formatNumber(game.fov.default, "fov")}° default FOV)`
    );
  });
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

[fovInput, dpiInput, sensitivityInput].forEach((input) => {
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

document.querySelectorAll(".faq details").forEach((detail) => {
  const summary = detail.querySelector("summary");
  summary.addEventListener("click", (event) => {
    if (reducedMotionQuery.matches) return;

    if (detail.hasAttribute("data-closing")) {
      event.preventDefault();
      window.clearTimeout(detail.closeTimer);
      delete detail.closeTimer;
      detail.removeAttribute("data-closing");
      detail.open = true;
      return;
    }

    if (detail.open) {
      event.preventDefault();
      detail.setAttribute("data-closing", "");
      detail.closeTimer = window.setTimeout(() => {
        detail.open = false;
        detail.removeAttribute("data-closing");
        delete detail.closeTimer;
      }, 150);
    }
  });
});

buildControls();
restoreFromHash();
updateCalculator();
syncThemeToggle();
