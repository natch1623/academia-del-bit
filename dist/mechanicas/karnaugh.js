import {action, digits, element, panel, setPressed} from "./mission-ui.js";

const gray = [0, 1, 3, 2];
const levels = [
  {ones:[0, 2, 8, 10]},
  {ones:[0, 1, 2, 3, 4, 5, 6, 7]},
  {ones:[0, 2, 4, 5, 6, 7, 8, 10]},
  {zeros:[1, 3, 5, 7, 8, 10, 12, 14]},
  {ones:[0, 2, 5, 7, 10], indifferent:[8, 13, 15]},
  {zeros:[1, 3, 9, 11, 14], indifferent:[0, 2, 6, 7, 15]},
  {ones:[1, 4, 5, 6, 9, 11, 13, 15], indifferent:[0, 7]},
  {zeros:[0, 2, 5, 7, 8, 10, 13], indifferent:[4, 12, 15], strict:true},
];

const bitmask = cells => cells.reduce((mask, cell) => mask | (1 << cell), 0);
const footprints = new Map();
for (const height of [1, 2, 4]) {
  for (const width of [1, 2, 4]) {
    for (const r of gray.keys()) {
      for (const c of gray.keys()) {
        const cells = Array.from({length:height * width}, (_, index) => {
          const row = gray[(r + Math.floor(index / width)) % 4];
          const col = gray[(c + index % width) % 4];
          return 4 * row + col;
        });
        footprints.set(bitmask(cells), cells);
      }
    }
  }
}

function literals(cells, pos) {
  return [..."ABCD"].flatMap((letter, index) => {
    const bit = (cells[0] >> (3 - index)) & 1;
    if (cells.some(cell => ((cell >> (3 - index)) & 1) !== bit)) return [];
    return [letter + (bit === Number(pos) ? "′" : "")];
  });
}

function term(cells, pos) {
  const selected = literals(cells, pos);
  if (!selected.length) return pos ? "0" : "1";
  return pos ? `(${selected.join(" + ")})` : selected.join("");
}

function optionsFor(target, allowed, pos) {
  return Array.from(footprints, ([mask, cells]) => ({mask, weight:literals(cells, pos).length}))
    .filter(group => (group.mask & target) && (group.mask & allowed) === group.mask);
}

function minimum(target, options) {
  const memo = new Map([[0, {groups:0, literals:0}]]);
  function solve(remaining) {
    if (memo.has(remaining)) return memo.get(remaining);
    const first = remaining & -remaining;
    let best = {groups:Infinity, literals:Infinity};
    for (const group of options) {
      if (!(group.mask & first)) continue;
      const rest = solve(remaining & ~group.mask);
      const groups = 1 + rest.groups;
      const literals = group.weight + rest.literals;
      if (groups < best.groups || (groups === best.groups && literals < best.literals)) best = {groups, literals};
    }
    memo.set(remaining, best);
    return best;
  }
  return solve(target);
}

export function forgeSpec(level) {
  const puzzle = levels[level - 1];
  const pos = Boolean(puzzle.zeros);
  const required = puzzle.zeros ?? puzzle.ones;
  const indifferent = puzzle.indifferent ?? [];
  const target = bitmask(required);
  const allowed = target | bitmask(indifferent);
  const groups = optionsFor(target, allowed, pos);
  return {pos, required, indifferent, target, allowed, groups, budget:minimum(target, groups), strict:Boolean(puzzle.strict)};
}

function forge({mount, level, win, fail, effect, setInstruction}) {
  const {pos, required, indifferent, target, allowed, budget, strict} = forgeSpec(level);
  const name = pos ? "Producto de sumas" : "Suma de productos";
  const active = pos ? 0 : 1;
  const condition = strict ? ` y ${budget.literals} literales como máximo` : "";
  const {body, output} = panel(mount, "forge", `Mapa de 4 variables · ${name}`, "Forja los grupos",
    `Cubre todos los ${active} con hasta ${budget.groups} ${budget.groups === 1 ? "grupo" : "grupos"}${condition}. Los bordes opuestos se tocan${indifferent.length ? " y las X son opcionales" : ""}.`);
  setInstruction(`Selecciona las celdas de un rectángulo de ${active}${indifferent.length ? " o X" : ""} y fija el grupo. Puedes solapar grupos y envolver cualquiera de los bordes.`);
  const grid = element("div", "mx-kmap");
  grid.setAttribute("aria-label", "Mapa AB por CD en código Gray");
  const committed = [];
  const buttons = new Map();
  const tokens = element("div", "mx-group-list");
  const meter = element("p", "mx-readout");
  const formula = element("p", "mx-formula mx-wrap-formula");
  const controls = element("div", "actions mx-kmap-actions");
  let selected = 0;
  let done = false;

  grid.append(element("span", "mx-coordinate", "AB\u2215CD"));
  gray.forEach(col => grid.append(element("span", "mx-coordinate", digits(col, 2))));
  for (const row of gray) {
    grid.append(element("span", "mx-coordinate", digits(row, 2)));
    for (const col of gray) {
      const index = 4 * row + col;
      const value = required.includes(index) ? String(active) : indifferent.includes(index) ? "X" : String(1 - active);
      const item = action("", () => {
        selected ^= 1 << index;
        reflect();
        effect("tick");
      }, "mx-map-cell");
      item.dataset.value = value;
      item.dataset.required = String(value === String(active));
      item.setAttribute("aria-label", `Índice ${index}, AB ${digits(row, 2)}, CD ${digits(col, 2)}, salida ${value}`);
      item.append(element("small", "", `${index}`), element("strong", "", value));
      buttons.set(index, item);
      grid.append(item);
    }
  }

  const commit = action("Fijar grupo", () => {
    if (!selected) return fail("Selecciona por lo menos una celda.");
    if ((selected & allowed) !== selected) return fail(`Un grupo en este modo sólo admite ${active}${indifferent.length ? " y X" : ""}.`);
    if (!(selected & target)) return fail("Incluye al menos una celda obligatoria. Las X ayudan a ampliar el grupo.");
    const cells = footprints.get(selected);
    if (!cells) return fail("El grupo debe ser un rectángulo de 1, 2, 4, 8 o 16 celdas contiguas en código Gray.");
    if (committed.some(group => group.mask === selected)) return fail("Ese grupo ya está fijado.");
    committed.push({mask:selected, text:term(cells, pos), literals:literals(cells, pos).length});
    output.textContent = `Grupo instalado: ${committed.at(-1).text}`;
    selected = 0;
    reflect();
    effect("step");
  }, "primary");
  const clear = action("Limpiar selección", () => { selected = 0; reflect(); });
  const verify = action("Validar circuito", () => {
    const remaining = required.filter(index => !committed.some(group => group.mask & (1 << index)));
    if (remaining.length) return fail(`Faltan celdas por cubrir: ${remaining.join(", ")}.`);
    if (committed.length > budget.groups) return fail(`La salida es correcta con ${committed.length} grupos. Puedes lograrlo con ${budget.groups}.`);
    const used = committed.reduce((sum, group) => sum + group.literals, 0);
    if (strict && used > budget.literals) return fail(`Busca grupos más amplios. Tu solución tiene ${used} literales y el taller admite ${budget.literals}.`);
    done = true;
    controls.querySelectorAll("button").forEach(button => { button.disabled = true; });
    reflect();
    win(`Forja completa. ${formula.textContent} con ${committed.length} ${committed.length === 1 ? "grupo" : "grupos"}.`);
  });
  controls.append(commit, clear, verify);

  function reflect() {
    const covered = committed.reduce((mask, group) => mask | group.mask, 0);
    const count = required.filter(index => covered & (1 << index)).length;
    meter.textContent = `${count}/${required.length} celdas cubiertas · ${committed.length}/${budget.groups} grupos`;
    formula.textContent = committed.length ? `F = ${committed.map(group => group.text).join(pos ? " · " : " + ")}` : "F = …";
    for (const [index, item] of buttons) {
      const masked = 1 << index;
      setPressed(item, Boolean(selected & masked));
      item.dataset.covered = Boolean(covered & masked);
      item.disabled = done;
    }
    tokens.replaceChildren(...committed.map((group, index) => {
      const remove = action(`${group.text} ×`, () => {
        committed.splice(index, 1);
        reflect();
        commit.focus();
      });
      remove.setAttribute("aria-label", `Quitar grupo ${group.text}`);
      remove.disabled = done;
      return remove;
    }));
  }
  body.append(grid, controls, meter, tokens, formula);
  reflect();
}

export const karnaughGames = [
  {id:"forja-karnaugh", title:"Forja de Karnaugh", description:"Cierra rectángulos, dobla los bordes y minimiza la señal de cuatro entradas.", topic:"Karnaugh de 4 variables, SOP/POS y condiciones X", create:forge},
];
