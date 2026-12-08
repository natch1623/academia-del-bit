import {signalGames} from "../dist/mechanicas/signal.js";
import {patternGames} from "../dist/mechanicas/patterns.js";
import {memoryGames} from "../dist/mechanicas/memory.js";
import {cityGames} from "../dist/mechanicas/city.js";
import {labGames} from "../dist/mechanicas/lab.js";
import {adderGames} from "../dist/mechanicas/adder.js";
import {clockGames} from "../dist/mechanicas/clock.js";
import {canonicalGames} from "../dist/mechanicas/canonical.js";
import {karnaughGames} from "../dist/mechanicas/karnaugh.js";
import {sequentialGames} from "../dist/mechanicas/sequential.js";
import {integratedGames} from "../dist/mechanicas/integrated.js";
import {jkGames} from "../dist/mechanicas/jk-design.js";
import {sensorGames} from "../dist/mechanicas/sensor.js";
import {ranks, route} from "../dist/study.js";

export {ranks, route};

export const sectors = [
  {id:"energia", title:"Energía", accent:"#ffcf70", art:"energia"},
  {id:"senal", title:"Señal", accent:"#e6a8ff", art:"senal"},
  {id:"rutas", title:"Rutas", accent:"#8cf4ed", art:"rutas"},
  {id:"reloj", title:"Pulso", accent:"#ff9e8a", art:"pulso"},
  {id:"mision", title:"Misiones", accent:"#e6fca1", art:"mision"},
];

const stations = [
  ["bateria", "energia", 11, 14, "ϟ"],
  ["reparacion", "energia", 11, 38, "✦"],
  ["aduana", "energia", 11, 63, "◒"],
  ["spectral", "senal", 30, 14, "◈"],
  ["orbit", "senal", 30, 38, "⊕"],
  ["forja-karnaugh", "senal", 30, 63, "▦"],
  ["cazador-unos", "senal", 11, 87, "Σ"],
  ["cazador-ceros", "senal", 30, 87, "Π"],
  ["marquesina", "rutas", 51, 14, "8"],
  ["enrutador", "rutas", 51, 38, "⋈"],
  ["grua", "rutas", 51, 63, "±"],
  ["pulso-faro", "reloj", 72, 14, "≋"],
  ["tren-binario", "reloj", 72, 38, "▥"],
  ["reloj", "reloj", 72, 63, "∿"],
  ["torre-contadores", "reloj", 51, 87, "↻"],
  ["central-estados", "reloj", 72, 87, "◇"],
  ["operacion-apagon", "mision", 90, 38, "✹"],
  ["convoy-rescate", "mision", 90, 63, "⊞"],
  ["taller-jk", "reloj", 90, 87, "JK"],
  ["sensor-miente", "energia", 90, 14, "∿"],
];

const mechanics = new Map(
  [...cityGames, ...signalGames, ...patternGames, ...memoryGames, ...labGames, ...adderGames, ...clockGames,
    ...canonicalGames, ...karnaughGames, ...sequentialGames, ...integratedGames, ...jkGames, ...sensorGames]
    .map(game => [game.id, game]),
);

export const games = stations.map(([id, sector, x, y, symbol]) => ({
  ...mechanics.get(id), id, sector: sectors.find(item => item.id === sector), x, y, symbol,
}));

export const gamesById = new Map(games.map(game => [game.id, game]));
export const gamePaths = [
  [0,1],[0,3],[1,2],[1,4],[2,6],[2,5],[3,4],[3,8],[4,5],[4,9],[5,7],[5,10],
  [6,7],[7,14],[8,9],[8,11],[9,10],[9,12],[10,14],[10,13],[11,12],[12,13],
  [12,16],[13,15],[13,17],[14,15],[15,18],[16,17],[17,18],[11,19],[16,19],
];
export const missions = route.flatMap(block => block.challenges);
export const progressKey = "academia-del-bit-v4";

export function completed(progress, id, level) {
  return Boolean(progress[id]?.[level]);
}

export function clearedRanks(progress, id) {
  return ranks.filter((_, index) => completed(progress, id, index + 1)).length;
}

export function firstAvailableRank(progress, id) {
  const index = ranks.findIndex((_, rank) => !completed(progress, id, rank + 1));
  return index === -1 ? 1 : index + 1;
}

export function gameUrl(id, level, study = false) {
  return `#jugar/${id}/${level}${study ? "/semestral" : ""}`;
}

export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) ?? "null");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}
