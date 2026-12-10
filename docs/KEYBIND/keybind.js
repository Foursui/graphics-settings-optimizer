(function () {
  "use strict";

  var MAX_LINES = 500;
  var MAX_BYTES = 51200;

  var MODIFIER_ORDER = ["Ctrl", "Alt", "Shift", "Win"];
  var MODIFIERS = { Ctrl: true, Alt: true, Shift: true, Win: true };

  var ALIASES = {
    "ctrl": "Ctrl",
    "control": "Ctrl",
    "shift": "Shift",
    "lshift": "Shift",
    "left shift": "Shift",
    "alt": "Alt",
    "menu": "Alt",
    "win": "Win",
    "windows": "Win",
    "mouse1": "Mouse1",
    "lmb": "Mouse1",
    "mouse2": "Mouse2",
    "rmb": "Mouse2",
    "mouse3": "Mouse3",
    "mmb": "Mouse3",
    "mouse4": "Mouse4",
    "mb4": "Mouse4",
    "mouse back": "Mouse4",
    "mouse5": "Mouse5",
    "mb5": "Mouse5",
    "mouse forward": "Mouse5",
    "esc": "Esc",
    "escape": "Esc",
    "tab": "Tab",
    "space": "Space",
    "spacebar": "Space",
    "enter": "Enter",
    "return": "Enter",
    "backspace": "Backspace",
    "delete": "Delete",
    "del": "Delete",
    "insert": "Insert",
    "ins": "Insert",
    "home": "Home",
    "end": "End",
    "pageup": "PageUp",
    "page up": "PageUp",
    "pgup": "PageUp",
    "pagedown": "PageDown",
    "page down": "PageDown",
    "pgdn": "PageDown",
    "printscreen": "PrintScreen",
    "print screen": "PrintScreen",
    "prtscn": "PrintScreen",
    "prtsc": "PrintScreen",
    "capslock": "CapsLock",
    "caps lock": "CapsLock",
    "numlock": "NumLock",
    "num lock": "NumLock",
    "scrolllock": "ScrollLock",
    "scroll lock": "ScrollLock",
    "pause": "Pause",
    "up": "ArrowUp",
    "up arrow": "ArrowUp",
    "arrow up": "ArrowUp",
    "arrowup": "ArrowUp",
    "down": "ArrowDown",
    "down arrow": "ArrowDown",
    "arrow down": "ArrowDown",
    "arrowdown": "ArrowDown",
    "left": "ArrowLeft",
    "left arrow": "ArrowLeft",
    "arrow left": "ArrowLeft",
    "arrowleft": "ArrowLeft",
    "right": "ArrowRight",
    "right arrow": "ArrowRight",
    "arrow right": "ArrowRight",
    "arrowright": "ArrowRight"
  };

  var EXAMPLE_TEXT = [
    "Jump: Space",
    "Crouch: Ctrl",
    "Melee: Mouse1",
    "Fire: Mouse1",
    "Reload: R",
    "Map: Tab",
    "Scoreboard: Tab",
    "Chat: Win",
    "Screenshot: PrintScreen",
    "Sprint: Shift",
    "Walk: Ctrl+Shift"
  ].join("\n");

  var LIMITS_NOTE = "Limits: this report only covers the text that was pasted. It does not read game files, the registry, running programs, or your keyboard. Each game or app decides its own bindings, so a duplicate here may be handled differently in the game. The reserved list shows keys that Windows or common apps often take, not what this system reserves. Change any binding in the game or app's own menu.";

  var reservedList = typeof KEYBIND_RESERVED !== "undefined" && KEYBIND_RESERVED ? KEYBIND_RESERVED : [];
  var reservedBySignature = Object.create(null);
  reservedList.forEach(function (entry) {
    var combo = normalizeCombo(entry.key);
    if (combo) reservedBySignature[combo.signature] = entry;
  });

  function normalizeToken(raw) {
    var typed = String(raw).trim();
    if (!typed) return null;
    var lower = typed.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ALIASES, lower)) {
      return { name: ALIASES[lower], known: true, typed: typed };
    }
    if (/^[a-z]$/.test(lower)) return { name: typed.toUpperCase(), known: true, typed: typed };
    if (/^[0-9]$/.test(typed)) return { name: typed, known: true, typed: typed };
    if (/^f([1-9]|1[0-9]|2[0-4])$/.test(lower)) return { name: typed.toUpperCase(), known: true, typed: typed };
    return { name: typed, known: false, typed: typed };
  }

  function normalizeCombo(raw) {
    var parts = String(raw).split("+");
    var modifiers = [];
    var bases = [];
    var unknown = [];

    parts.forEach(function (part) {
      var token = normalizeToken(part);
      if (!token) return;
      if (MODIFIERS[token.name]) {
        if (modifiers.indexOf(token.name) === -1) modifiers.push(token.name);
      } else {
        bases.push(token);
      }
      if (!token.known) unknown.push(token.typed);
    });

    if (!modifiers.length && !bases.length) return null;

    modifiers.sort(function (a, b) {
      return MODIFIER_ORDER.indexOf(a) - MODIFIER_ORDER.indexOf(b);
    });

    var baseNames = bases.map(function (token) { return token.name; });
    var display = modifiers.concat(baseNames).join("+");
    var signature = modifiers.concat(baseNames).join("+").toLowerCase();
    var baseKeys = baseNames.length ? [baseNames.join("+")] : modifiers.slice();

    return {
      display: display,
      signature: signature,
      baseKeys: baseKeys,
      unknown: unknown
    };
  }

  function byteLength(text) {
    if (typeof TextEncoder === "function") return new TextEncoder().encode(text).length;
    return text.length;
  }

  function cutToByteLimit(text) {
    var used = 0;
    var index = 0;
    while (index < text.length) {
      var code = text.charCodeAt(index);
      var size = 1;
      var step = 1;
      if (code >= 55296 && code <= 56319 && index + 1 < text.length) {
        size = 4;
        step = 2;
      } else if (code >= 2048) {
        size = 3;
      } else if (code >= 128) {
        size = 2;
      }
      if (used + size > MAX_BYTES) break;
      used += size;
      index += step;
    }
    return text.slice(0, index);
  }

  function firstSeparator(raw) {
    var separators = [":", "=", "\t", ","];
    var best = -1;
    for (var i = 0; i < separators.length; i += 1) {
      var at = raw.indexOf(separators[i]);
      if (at !== -1 && (best === -1 || at < best)) best = at;
    }
    return best;
  }

  function parseText(text) {
    var source = typeof text === "string" ? text : "";
    var limited = false;
    var limitKind = "";
    var byteCount = byteLength(source);

    if (byteCount > MAX_BYTES) {
      var kept = cutToByteLimit(source);
      var lastBreak = kept.lastIndexOf("\n");
      source = lastBreak > -1 ? kept.slice(0, lastBreak) : kept;
      limited = true;
      limitKind = "bytes";
    }

    source = source.replace(/(\r\n|\r|\n)$/, "");
    var lines = source.length ? source.split(/\r\n|\r|\n/) : [];

    if (lines.length > MAX_LINES) {
      lines = lines.slice(0, MAX_LINES);
      limited = true;
      if (!limitKind) limitKind = "lines";
    }

    var entries = [];
    var unbound = [];
    var unreadable = [];

    for (var i = 0; i < lines.length; i += 1) {
      var lineNumber = i + 1;
      var raw = lines[i];
      var trimmed = raw.trim();
      if (!trimmed) continue;
      if (trimmed.charAt(0) === "#" || trimmed.indexOf("//") === 0) continue;

      var cut = firstSeparator(raw);
      if (cut === -1) {
        unreadable.push({ line: lineNumber, text: trimmed, reason: "No colon, equals sign, tab, or comma on this line." });
        continue;
      }

      var action = raw.slice(0, cut).trim();
      var keyText = raw.slice(cut + 1).trim();

      if (!action) {
        unreadable.push({ line: lineNumber, text: trimmed, reason: "No action name before the separator." });
        continue;
      }
      if (!keyText) {
        unbound.push({ action: action, line: lineNumber });
        continue;
      }

      var combo = normalizeCombo(keyText);
      if (!combo) {
        unreadable.push({ line: lineNumber, text: trimmed, reason: "No key after the separator." });
        continue;
      }

      entries.push({ action: action, line: lineNumber, keyText: keyText, combo: combo });
    }

    return {
      entries: entries,
      unbound: unbound,
      unreadable: unreadable,
      limited: limited,
      limitKind: limitKind,
      byteCount: byteCount
    };
  }

  function distinctActions(actions) {
    var seen = Object.create(null);
    var distinct = [];
    actions.forEach(function (item) {
      var key = item.action.trim().toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      distinct.push(item.action.trim());
    });
    return distinct;
  }

  function analyze(text) {
    var parsed = parseText(text);
    var groups = Object.create(null);
    var order = [];

    parsed.entries.forEach(function (entry) {
      var signature = entry.combo.signature;
      var group = groups[signature];
      if (!group) {
        group = groups[signature] = {
          display: entry.combo.display,
          signature: signature,
          baseKeys: entry.combo.baseKeys,
          unknown: entry.combo.unknown,
          actions: []
        };
        order.push(signature);
      }
      group.actions.push({ action: entry.action, line: entry.line });
    });

    var duplicates = [];
    var reserved = [];

    order.forEach(function (signature) {
      var group = groups[signature];
      if (distinctActions(group.actions).length > 1) {
        duplicates.push({
          key: group.display,
          signature: signature,
          actions: group.actions,
          unknown: group.unknown
        });
      }
      var entry = reservedBySignature[signature];
      if (entry) {
        reserved.push({
          key: group.display,
          signature: signature,
          actions: group.actions,
          unknown: group.unknown,
          entry: entry
        });
      }
    });

    var byBase = Object.create(null);
    var baseOrder = [];
    order.forEach(function (signature) {
      var group = groups[signature];
      group.baseKeys.forEach(function (baseKey) {
        var bucket = byBase[baseKey];
        if (!bucket) {
          bucket = byBase[baseKey] = { baseKey: baseKey, combos: [] };
          baseOrder.push(baseKey);
        }
        bucket.combos.push({
          key: group.display,
          signature: signature,
          actions: group.actions,
          unknown: group.unknown
        });
      });
    });

    var shared = baseOrder.map(function (baseKey) { return byBase[baseKey]; }).filter(function (bucket) {
      var signatures = Object.create(null);
      bucket.combos.forEach(function (combo) { signatures[combo.signature] = true; });
      return Object.keys(signatures).length > 1;
    });

    var unrecognizedMap = Object.create(null);
    var unrecognizedOrder = [];
    parsed.entries.forEach(function (entry) {
      entry.combo.unknown.forEach(function (typed) {
        var key = typed.toLowerCase();
        var bucket = unrecognizedMap[key];
        if (!bucket) {
          bucket = unrecognizedMap[key] = { name: typed, uses: [] };
          unrecognizedOrder.push(key);
        }
        bucket.uses.push({ display: entry.combo.display, action: entry.action, line: entry.line });
      });
    });
    var unrecognized = unrecognizedOrder.map(function (key) { return unrecognizedMap[key]; });

    return {
      parsed: parsed,
      duplicates: duplicates,
      reserved: reserved,
      shared: shared,
      unbound: parsed.unbound,
      unreadable: parsed.unreadable,
      unrecognized: unrecognized
    };
  }

  function summaryText(result) {
    return "Found " + result.duplicates.length + " conflicts, " + result.reserved.length +
      " reserved keys, " + result.unbound.length + " unbound actions.";
  }

  function limitText(result) {
    var parsed = result.parsed;
    if (!parsed.limited) return "";
    if (parsed.limitKind === "bytes") {
      var kb = Math.ceil(parsed.byteCount / 1024);
      return "This list is about " + kb + " KB. Only the first 50 KB was checked, so bindings after that point were not read.";
    }
    return "This list is longer than 500 lines. Only the first 500 lines were checked.";
  }

  function unknownText(unknown) {
    if (!unknown || !unknown.length) return "";
    return "Not recognized as a standard key name: " + unknown.join(", ") + ".";
  }

  function actionLine(item) {
    return item.action + " (line " + item.line + ")";
  }

  function checkedText(entry) {
    return entry.checked ? entry.checked : "null";
  }

  function reportText(result) {
    var out = ["Keybind Conflict Finder report", summaryText(result), ""];

    if (result.duplicates.length) {
      out.push("Duplicates");
      result.duplicates.forEach(function (item) {
        out.push("- " + item.key + ": " + item.actions.map(actionLine).join(", "));
        out.push("  Note: two or more actions share this key in the text you pasted. Check how the game treats it.");
        if (item.unknown.length) out.push("  " + unknownText(item.unknown));
      });
      out.push("");
    }

    if (result.reserved.length) {
      out.push("Reserved keys");
      result.reserved.forEach(function (item) {
        out.push("- " + item.key + ": " + item.actions.map(actionLine).join(", "));
        out.push("  Reason: " + item.entry.reason);
        if (item.entry.scope === "Cannot be bound") {
          out.push("  Note: this combination is listed as one that no app can bind. Pick another key.");
        }
        out.push("  Scope: " + item.entry.scope + ". Source: " + item.entry.source + ". Checked: " + checkedText(item.entry) + ".");
        if (item.unknown.length) out.push("  " + unknownText(item.unknown));
      });
      out.push("");
    }

    if (result.shared.length) {
      out.push("Shared base keys");
      result.shared.forEach(function (bucket) {
        out.push("- Base key " + bucket.baseKey + ": " + bucket.combos.map(function (combo) {
          return combo.key + " (" + combo.actions.map(actionLine).join(", ") + ")";
        }).join("; "));
        out.push("  Note: these bindings use the same key with different modifiers. Many games allow this.");
      });
      out.push("");
    }

    if (result.unbound.length) {
      out.push("No key set");
      result.unbound.forEach(function (item) {
        out.push("- " + actionLine(item));
        out.push("  Note: this line has an action and no key. Add one in the game if the action needs it.");
      });
      out.push("");
    }

    if (result.unreadable.length) {
      out.push("Could not read");
      result.unreadable.forEach(function (item) {
        out.push("- Line " + item.line + ": " + item.text);
        out.push("  Note: " + item.reason + " Add a colon, equals sign, tab, or comma between the action and the key.");
      });
      out.push("");
    }

    if (result.unrecognized.length) {
      out.push("Key names not recognized");
      result.unrecognized.forEach(function (item) {
        out.push("- " + item.name + ": " + item.uses.map(function (use) {
          return use.display + ": " + actionLine(use);
        }).join(", "));
        out.push("  Note: this is not recognized as a standard key name. It is still compared as typed, so check the spelling.");
      });
      out.push("");
    }

    if (!result.duplicates.length && !result.reserved.length && !result.shared.length &&
        !result.unbound.length && !result.unreadable.length && !result.unrecognized.length) {
      out.push(result.parsed.entries.length
        ? "No duplicates, reserved keys, shared base keys, unbound actions, unreadable lines, or unrecognized key names were found in the text you pasted."
        : "Nothing was pasted.");
      out.push("");
    }

    out.push(LIMITS_NOTE);
    return out.join("\n");
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== null && text !== undefined) node.textContent = text;
    return node;
  }

  function actionList(actions) {
    var list = el("ul", "clean");
    actions.forEach(function (item) {
      list.appendChild(el("li", null, actionLine(item)));
    });
    return list;
  }

  function group(title, cards) {
    var wrap = el("div", "report-group");
    wrap.appendChild(el("h3", "report-title", title + " (" + cards.length + ")"));
    var list = el("div", "report-list");
    cards.forEach(function (card) { list.appendChild(card); });
    wrap.appendChild(list);
    return wrap;
  }

  function render(result) {
    summary.textContent = summaryText(result);

    var note = limitText(result);
    limitNote.textContent = note;
    limitNote.hidden = !note;

    while (report.firstChild) report.removeChild(report.firstChild);

    var hasFindings = result.duplicates.length || result.reserved.length || result.shared.length ||
      result.unbound.length || result.unreadable.length || result.unrecognized.length;
    reportEmpty.hidden = !!hasFindings;
    if (!hasFindings) {
      reportEmpty.textContent = result.parsed.entries.length
        ? "No duplicates, reserved keys, shared base keys, unbound actions, unreadable lines, or unrecognized key names were found in the text you pasted."
        : "Nothing to check yet. Paste one binding per line.";
    }

    if (result.duplicates.length) {
      report.appendChild(group("Duplicates", result.duplicates.map(function (item) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--rose)");
        card.appendChild(el("h3", null, item.key));
        card.appendChild(actionList(item.actions));
        card.appendChild(el("p", null, "Two or more actions share this key in the text you pasted. Check how the game treats it, then change one binding in the game's own menu."));
        var extra = unknownText(item.unknown);
        if (extra) card.appendChild(el("p", "meta", extra));
        return card;
      })));
    }

    if (result.reserved.length) {
      report.appendChild(group("Reserved keys", result.reserved.map(function (item) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--amber)");
        card.appendChild(el("h3", null, item.key));
        card.appendChild(actionList(item.actions));
        card.appendChild(el("p", null, item.entry.reason));
        if (item.entry.scope === "Cannot be bound") {
          card.appendChild(el("p", null, "This combination is listed as one that no app can bind. Pick another key."));
        } else {
          card.appendChild(el("p", null, "Windows or a common app often takes this key. Test it in the game before you rely on it."));
        }
        var meta = "Scope: " + item.entry.scope + ". Source: " + item.entry.source + ". Checked: " + checkedText(item.entry) + ".";
        if (item.entry.scope === "Cannot be bound") {
          meta += " The claim that no app can bind it was not checked against documentation: checked null.";
        }
        card.appendChild(el("p", "meta", meta));
        var extra = unknownText(item.unknown);
        if (extra) card.appendChild(el("p", "meta", extra));
        return card;
      })));
    }

    if (result.shared.length) {
      report.appendChild(group("Shared base keys", result.shared.map(function (bucket) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--cyan)");
        card.appendChild(el("h3", null, "Base key " + bucket.baseKey));
        var list = el("ul", "clean");
        bucket.combos.forEach(function (combo) {
          list.appendChild(el("li", null, combo.key + ": " + combo.actions.map(actionLine).join(", ")));
        });
        card.appendChild(list);
        card.appendChild(el("p", null, "These bindings use the same key with different modifiers. Many games allow this, so this is a note, not an error."));
        return card;
      })));
    }

    if (result.unbound.length) {
      report.appendChild(group("No key set", result.unbound.map(function (item) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--violet)");
        card.appendChild(el("h3", null, item.action));
        card.appendChild(el("p", null, "Line " + item.line + " has an action and no key. Add one in the game if the action needs it."));
        return card;
      })));
    }

    if (result.unreadable.length) {
      report.appendChild(group("Could not read", result.unreadable.map(function (item) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--emerald)");
        card.appendChild(el("h3", null, "Line " + item.line));
        card.appendChild(el("p", "raw-line", item.text));
        card.appendChild(el("p", null, item.reason + " Add a colon, equals sign, tab, or comma between the action and the key."));
        return card;
      })));
    }

    if (result.unrecognized.length) {
      report.appendChild(group("Key names not recognized", result.unrecognized.map(function (item) {
        var card = el("div", "card");
        card.style.setProperty("--c", "var(--amber)");
        card.appendChild(el("h3", null, item.name));
        var list = el("ul", "clean");
        item.uses.forEach(function (use) {
          list.appendChild(el("li", null, use.display + ": " + actionLine(use)));
        });
        card.appendChild(list);
        card.appendChild(el("p", null, "This is not recognized as a standard key name. It is still compared as you typed it, so check the spelling."));
        return card;
      })));
    }
  }

  function legacyCopy(text) {
    try {
      var temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.top = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(temp);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }, function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  var input = document.getElementById("binds");
  var loadExample = document.getElementById("load-example");
  var clearButton = document.getElementById("clear");
  var copyButton = document.getElementById("copy-report");
  var copyStatus = document.getElementById("copy-status");
  var summary = document.getElementById("summary");
  var limitNote = document.getElementById("limit-note");
  var report = document.getElementById("report");
  var reportEmpty = document.getElementById("report-empty");
  var lastResult = analyze("");

  var debounceTimer = null;

  function run() {
    lastResult = analyze(input.value);
    render(lastResult);
  }

  function scheduleRun() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      run();
    }, 300);
  }

  input.addEventListener("input", function () {
    copyStatus.textContent = "";
    scheduleRun();
  });

  loadExample.addEventListener("click", function () {
    input.value = EXAMPLE_TEXT;
    copyStatus.textContent = "";
    if (debounceTimer) clearTimeout(debounceTimer);
    run();
  });

  clearButton.addEventListener("click", function () {
    input.value = "";
    copyStatus.textContent = "";
    if (debounceTimer) clearTimeout(debounceTimer);
    run();
    input.focus();
  });

  copyButton.addEventListener("click", function () {
    copyText(reportText(lastResult)).then(function (ok) {
      copyStatus.textContent = ok
        ? "Report copied to the clipboard."
        : "Copy did not work here. Select the report and copy it by hand.";
    });
  });

  var THEME_KEY = "qeo-theme";
  var themeToggle = document.getElementById("theme-toggle");
  var colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function activeTheme() {
    var saved = document.documentElement.getAttribute("data-theme");
    return saved === "light" || saved === "dark" ? saved : colorSchemeQuery.matches ? "dark" : "light";
  }

  function syncThemeToggle() {
    var theme = activeTheme();
    var next = theme === "dark" ? "light" : "dark";
    themeToggle.textContent = next === "dark" ? "Dark" : "Light";
    themeToggle.setAttribute("aria-label", "Switch to " + next + " theme");
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    themeToggle.title = "Switch to " + next + " theme";
  }

  themeToggle.addEventListener("click", function () {
    var next = activeTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {}
    syncThemeToggle();
  });

  syncThemeToggle();
  render(lastResult);

  window.KeybindChecker = {
    parseText: parseText,
    normalizeCombo: normalizeCombo,
    analyze: analyze,
    reportText: reportText
  };
})();
