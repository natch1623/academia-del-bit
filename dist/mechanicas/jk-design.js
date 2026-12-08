import {action, digits, element, panel, select, setPressed} from "./mission-ui.js";

const cycles = [
  [1, 2, 5, 7],
  [0, 1, 3, 2, 6, 7, 5, 4],
  [0, 2, 4, 6, 7],
  [0, 5, 3, 1, 6],
  [7, 6, 4, 5, 1, 0],
  [0, 3, 6, 1, 4, 7],
  [7, 4, 3, 6, 1, 2, 5, 0],
  [1, 2, 5, 7],
];
const states = [0, 1, 2, 3, 4, 5, 6, 7];
const gray = [0, 1, 3, 2];
const pins = ["J2", "K2", "J1", "K1", "J0", "K0"];
const patterns = ["0", "1", "-"].flatMap(a => ["0", "1", "-"].flatMap(b => ["0", "1", "-"].map(c => a + b + c)));
const mask = indices => indices.reduce((sum, index) => sum | (1 << index), 0);
const pinBit = (word, bit) => (word >> bit) & 1;
const bitLabel = ["Q₂", "Q₁", "Q₀"];

export function jkExcitation(current, next) {
  if (next === null) return ["X", "X"];
  return current ? ["X", String(1 - next)] : [String(next), "X"];
}

export function jkModel(level) {
  const cycle = cycles[level - 1];
  const recover = level === 8;
  const next = states.map(state => {
    const index = cycle.indexOf(state);
    return index === -1 ? recover ? cycle[0] : null : cycle[(index + 1) % cycle.length];
  });
  const maps = pins.map((_, index) => {
    const bit = 2 - Math.floor(index / 2);
    return states.map(state => jkExcitation(pinBit(state, bit), next[state] === null ? null : pinBit(next[state], bit))[index % 2]);
  });
  return {cycle, next, maps, recover};
}

function reduceMap(values) {
  const required = mask(states.filter(index => values[index] === "1"));
  const allowed = mask(states.filter(index => values[index] !== "0"));
  const candidates = new Map();
  for (const pattern of patterns) {
    const cells = states.filter(index => [...pattern].every((value, bit) => value === "-" || value === digits(index, 3)[bit]));
    const cover = mask(cells);
    if (!(cover & required) || (cover & allowed) !== cover) continue;
    const literals = [...pattern].flatMap((value, bit) => value === "-" ? [] : [bitLabel[bit] + (value === "0" ? "′" : "")]);
    candidates.set(cover, {cover, expression:literals.join("") || "1", weight:literals.length, cells});
  }
  const memo = new Map([[0, []]]);
  const weight = solution => solution.reduce((total, group) => total + group.weight, 0);
  function solve(remaining) {
    if (memo.has(remaining)) return memo.get(remaining);
    const first = remaining & -remaining;
    let best;
    for (const candidate of candidates.values()) {
      if (!(first & candidate.cover)) continue;
      const solution = [candidate, ...solve(remaining & ~candidate.cover)];
      if (!best || solution.length < best.length || (solution.length === best.length && weight(solution) < weight(best))) best = solution;
    }
    memo.set(remaining, best);
    return best;
  }
  const solution = solve(required);
  return {required, allowed, candidates, solution, terms:solution.length, literals:weight(solution)};
}

function jkOutput(current, formulas) {
  let result = 0;
  for (let index = 0; index < pins.length; index += 2) {
    const bit = 2 - index / 2;
    const j = formulas[index].some(group => group.cover & (1 << current));
    const k = formulas[index + 1].some(group => group.cover & (1 << current));
    const q = pinBit(current, bit);
    result |= Number((!q && j) || (q && !k)) << bit;
  }
  return result;
}

export function solveJkReference(level) {
  const {next, maps} = jkModel(level);
  const formulas = maps.map(values => reduceMap(values).solution);
  return {formulas, simulated:states.map(state => jkOutput(state, formulas)), next};
}

const subscript = ["₂", "₁", "₀"];
const bitValues = [["0", "0"], ["1", "1"], ["X", "X"]];
const wordOptions = states.map(value => [String(value), digits(value, 3)]);
const phases = ["Estados", "Excitación JK", "Karnaugh", "Circuito"];

function workshop({mount, level, win, fail, effect, setInstruction}) {
  const model = jkModel(level);
  const {cycle, next, maps, recover} = model;
  const order = recover ? [...cycle, ...states.filter(word => !cycle.includes(word))] : cycle;
  const {body, output} = panel(mount, "jk", `Contador síncrono de 3 bits · ${level === 1 ? "Ejercicio de las diapositivas" : level === 2 ? "Secuencia Gray" : "Secuencia de diseño"}`,
    "Construye el contador",
    recover ? "Comprueba el ciclo principal y lleva todos los estados sin usar al primero en el siguiente pulso."
      : "Construye el circuito completo. Los estados que quedan fuera del ciclo se tratan como condiciones X.");
  setInstruction("Sigue el orden del ciclo, traduce cada transición a J y K, agrupa los mapas y al final haz avanzar el circuito con un reloj común.");
  const sequence = element("div", "mx-jk-sequence");
  sequence.setAttribute("aria-label", "Ciclo del contador");
  for (const word of [...cycle, cycle[0]]) sequence.append(element("span", "", digits(word, 3)));
  const marker = element("ol", "mx-stage-strip");
  const indicators = phases.map(phase => element("li", "", phase));
  marker.append(...indicators);
  const screen = element("div", "mx-inset mx-mission");
  const formulas = [];
  body.append(sequence, marker, screen);

  function phase(index, children) {
    indicators.forEach((item, phaseIndex) => {
      item.dataset.done = String(phaseIndex < index);
      if (phaseIndex === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    screen.replaceChildren(...children);
  }

  function stateTable() {
    const list = element("div", "mx-jk-states");
    const options = [...wordOptions, ["X", "XXX"]];
    const controls = states.map(state => {
      const control = select(`Siguiente de ${digits(state, 3)}`, options);
      const row = element("div", "mx-jk-row");
      row.append(element("strong", "", digits(state, 3)), control);
      list.append(row);
      return control;
    });
    const verify = action("Verificar estados", () => {
      const first = controls.findIndex((control, index) => control.value !== (next[index] === null ? "X" : String(next[index])));
      if (first !== -1) {
        controls[first].focus();
        return fail(`Revisa ${digits(first, 3)}. ${next[first] === null ? "Fuera del ciclo, sus tres bits de siguiente estado son indiferentes." : "Busca su sucesor en el ciclo o aplica la regla de recuperación."}`);
      }
      effect("step");
      excitation(0);
    }, "primary");
    phase(0, [element("h3", "", "Completa la tabla de estado siguiente"), element("p", "mx-readout", "A la izquierda está el estado actual. A la derecha coloca su destino."), list, verify]);
  }

  function excitation(index) {
    const row = order[index];
    const nextWord = next[row];
    const paired = element("div", "mx-jk-states");
    const fields = pins.map(name => select(`Entrada ${name} de ${digits(row, 3)}`, bitValues));
    for (let bit = 0; bit < 3; bit++) {
      const item = element("div", "mx-jk-row mx-jk-ex");
      item.append(element("strong", "", `Q${subscript[bit]} · ${pinBit(row, 2 - bit)} → ${pinBit(nextWord, 2 - bit)}`),
        fields[2 * bit], fields[2 * bit + 1]);
      fields[2 * bit].setAttribute("title", pins[2 * bit]);
      fields[2 * bit + 1].setAttribute("title", pins[2 * bit + 1]);
      paired.append(item);
    }
    const hint = element("details", "mx-jk-hint");
    hint.append(element("summary", "", "Consultar tabla de excitación JK"));
    for (const text of ["0 → 0: J=0, K=X", "0 → 1: J=1, K=X", "1 → 0: J=X, K=1", "1 → 1: J=X, K=0"]) hint.append(element("p", "", text));
    const verify = action("Conectar J y K", () => {
      const first = fields.findIndex((field, pin) => field.value !== maps[pin][row]);
      if (first !== -1) {
        fields[first].focus();
        return fail(`Revisa ${pins[first]} de ${digits(row, 3)}. Usa 0, 1 o X según la transición de ese bit.`);
      }
      output.textContent = `Excitación registrada para ${digits(row, 3)}.`;
      effect("step");
      if (index + 1 < order.length) excitation(index + 1);
      else mapStage(0);
    }, "primary");
    phase(1, [element("h3", "", `Excitación para ${digits(row, 3)} → ${digits(nextWord, 3)}`),
      element("p", "mx-readout", `Estado ${index + 1}/${order.length} · columnas Q, J, K`), paired, hint, verify]);
    fields[0].focus();
  }

  function mapStage(pin) {
    const values = maps[pin];
    const {required, allowed, solution, candidates, terms, literals} = reduceMap(values);
    const grid = element("div", "mx-kmap mx-jk-map");
    const meter = element("p", "mx-readout");
    const formula = element("p", "mx-formula");
    const list = element("div", "mx-group-list");
    const buttons = new Map();
    const chosen = [];
    let picked = 0;
    grid.append(...["Q₂Q₁ / Q₀", "0", "1"].map(text => element("span", "mx-coordinate", text)));
    for (const row of gray) {
      grid.append(element("span", "mx-coordinate", digits(row, 2)));
      for (const col of [0, 1]) {
        const state = 2 * row + col;
        const cell = action("", () => { picked ^= 1 << state; reflect(); }, "mx-map-cell");
        cell.dataset.value = values[state];
        cell.dataset.required = String(values[state] === "1");
        cell.setAttribute("aria-label", `Mapa ${pins[pin]}, ${digits(state, 3)} vale ${values[state]}`);
        cell.append(element("small", "", digits(state, 3)), element("strong", "", values[state]));
        grid.append(cell);
        buttons.set(state, cell);
      }
    }
    function reflect() {
      const coverage = chosen.reduce((total, group) => total | group.cover, 0);
      meter.textContent = `${chosen.length}/${terms} grupos para ${pins[pin]} · ${pin + 1}/6 mapas`;
      formula.textContent = `${pins[pin]} = ${chosen.map(group => group.expression).join(" + ") || (required ? "…" : "0")}`;
      buttons.forEach((button, cell) => {
        setPressed(button, Boolean(picked & (1 << cell)));
        button.dataset.covered = Boolean(coverage & (1 << cell));
      });
      list.replaceChildren(...chosen.map((group, index) => action(`${group.expression} ×`, () => {
        chosen.splice(index, 1);
        reflect();
      })));
    }
    const commands = element("div", "actions");
    const fix = action("Fijar grupo JK", () => {
      if ((picked & allowed) !== picked) return fail("El grupo sólo permite unos y X.");
      const group = candidates.get(picked);
      if (!group) return fail("Selecciona un rectángulo válido que cubra al menos un uno.");
      if (chosen.some(item => item.cover === picked)) return fail("Ya instalaste ese grupo.");
      chosen.push(group);
      picked = 0;
      reflect();
      effect("step");
    });
    const hint = action("Ver pista de agrupación", () => {
      const candidate = solution.find(group => !chosen.some(item => item.cover === group.cover));
      output.textContent = candidate ? `Una solución agrupa ${candidate.cells.map(cell => digits(cell, 3)).join(", ")}.` : "Ya tienes los grupos de esta solución.";
    });
    commands.append(fix, hint, action("Instalar ecuación", () => {
      const coverage = chosen.reduce((total, group) => total | group.cover, 0);
      if ((coverage & required) !== required) return fail("Todavía quedan unos fuera de los grupos.");
      if (chosen.length > terms || chosen.reduce((total, group) => total + group.weight, 0) > literals) return fail("Busca grupos más amplios para minimizar la expresión.");
      formulas.push(chosen);
      effect("step");
      if (pin < pins.length - 1) mapStage(pin + 1);
      else simulator();
    }, "primary"));
    phase(2, [element("h3", "", `Agrupa los unos de ${pins[pin]}`), grid, commands, meter, list, formula]);
    reflect();
  }

  function simulator() {
    const schematic = element("div", "mx-jk-circuit");
    const blocks = subscript.map((label, index) => {
      const item = element("div", "mx-jk-chip");
      const expressions = formulas.slice(2 * index, 2 * index + 2).map(groups => groups.map(group => group.expression).join(" + ") || "0");
      const q = element("strong", "", `Q${label}`);
      item.append(element("span", "", `FF${label} · JK`), element("p", "", `J${label} = ${expressions[0]}`),
        element("p", "", `K${label} = ${expressions[1]}`), q);
      schematic.append(item);
      return q;
    });
    const trace = element("div", "mx-trace");
    const clock = element("p", "mx-formula");
    let current = cycle[0];
    let steps = 0;
    function draw(label) {
      blocks.forEach((block, index) => { block.textContent = `Q${subscript[index]} = ${pinBit(current, 2 - index)}`; });
      const cell = element("div", "mx-frame");
      cell.append(element("small", "", label), element("strong", "", digits(current, 3)));
      trace.append(cell);
      clock.textContent = `Reloj común · Q = ${digits(current, 3)}`;
    }
    const step = action("Dar pulso a los tres JK", () => {
      current = jkOutput(current, formulas);
      steps++;
      draw(`Pulso ${steps}`);
      if (current !== cycle[steps % cycle.length]) return fail("La simulación encontró una transición que no coincide con el ciclo.");
      if (steps !== cycle.length) { effect("step"); return; }
      const mismatches = states.filter(state => next[state] !== null && jkOutput(state, formulas) !== next[state]);
      if (mismatches.length) return fail("Al menos un estado de recuperación no llegó al destino.");
      step.disabled = true;
      indicators.forEach(item => { item.dataset.done = "true"; item.removeAttribute("aria-current"); });
      output.textContent = recover ? "Ciclo y recuperación verificados en los ocho estados." : "Se verificó un ciclo completo a partir del estado inicial.";
      win(`Contador JK listo. ${cycle.map(word => digits(word, 3)).join(" → ")} → ${digits(cycle[0], 3)}.`);
    }, "primary");
    phase(3, [element("h3", "", "Prueba los tres flip-flops"), schematic, clock, step, trace]);
    draw("Inicio");
    step.focus();
  }
  stateTable();
}

export const jkGames = [
  {id:"taller-jk", title:"Taller de diseño JK", description:"Diseña un contador irregular en tres bits y pon sus flip-flops a funcionar.", topic:"Tabla de estados, excitación JK, Karnaugh y circuito síncrono", create:workshop},
];
