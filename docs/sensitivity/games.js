"use strict";

// Yaw is the degrees the camera turns for one mouse count at sensitivity 1.
// checked is the date the value was read from the source, or null when it is not verified yet.
// The converter lists a game only when checked is a date and yaw is a number.

window.QEO_GAMES = [
  {
    id: "counter-strike-2",
    name: "Counter-Strike 2",
    yaw: 0.022,
    formula: "m_yaw 0.022 (Mouse yaw factor)",
    source: "https://developer.valvesoftware.com/wiki/List_of_Counter-Strike_2_console_commands_and_variables",
    checked: "2026-12-10"
  },
  {
    id: "team-fortress-2",
    name: "Team Fortress 2",
    yaw: 0.022,
    formula: "m_yaw 0.022 (Mouse yaw factor)",
    source: "https://developer.valvesoftware.com/wiki/List_of_TF2_console_commands_and_variables",
    checked: "2026-12-10"
  },
  {
    id: "left-4-dead-2",
    name: "Left 4 Dead 2",
    yaw: 0.022,
    formula: "m_yaw 0.022 (Mouse yaw factor)",
    source: "https://developer.valvesoftware.com/wiki/List_of_Left_4_Dead_2_console_commands_and_variables",
    checked: "2026-12-10"
  },
  {
    id: "half-life",
    name: "Half-Life",
    yaw: 0.022,
    formula: "m_yaw 0.022 (Mouse yaw factor)",
    source: "https://developer.valvesoftware.com/wiki/List_of_Half-Life_console_commands_and_variables",
    checked: "2026-12-10"
  },
  {
    id: "valorant",
    name: "Valorant",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "overwatch-2",
    name: "Overwatch 2",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "apex-legends",
    name: "Apex Legends",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "fortnite",
    name: "Fortnite",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "rainbow-six-siege",
    name: "Rainbow Six Siege",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "quake-live",
    name: "Quake Live",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "call-of-duty",
    name: "Call of Duty",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "pubg",
    name: "PUBG: Battlegrounds",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "destiny-2",
    name: "Destiny 2",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "halo-infinite",
    name: "Halo Infinite",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "the-finals",
    name: "The Finals",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "marvel-rivals",
    name: "Marvel Rivals",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "battlefield-2042",
    name: "Battlefield 2042",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "rust",
    name: "Rust",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "escape-from-tarkov",
    name: "Escape from Tarkov",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  },
  {
    id: "counter-strike-go",
    name: "Counter-Strike: Global Offensive",
    yaw: null,
    formula: null,
    source: null,
    checked: null
  }
];
