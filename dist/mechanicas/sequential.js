import {action, bitControls, digits, element, panel, select, setPressed} from "./mission-ui.js";

const counters = [
  {width:2, mod:4, type:"sync", probes:[0, 1, 3]},
  {width:3, mod:8, type:"ripple", probes:[1, 3, 7]},
  {width:3, mod:6, type:"sync", probes:[2, 4, 5, 7]},
  {width:3, mod:6, type:"ripple", probes:[1, 3, 5]},
  {width:3, mod:8, type:"ripple", down:true, probes:[4, 6, 0]},
  {width:4, mod:10, type:"sync", down:true, probes:[9, 8, 0, 11]},
  {width:4, mod:10, type:"ripple", probes:[7, 9, 3, 8]},
  {width:4, mod:13, type:"sync", probes:[9, 11, 12, 14, 15]},
];

export function counterFrames(state, {width, mod, type, down}) {
  if (type === "sync") return [state >= mod ? 0 : (state + (down ? mod - 1 : 1)) % mod];
  let word = state;
  const frames = [];
  for (let pin = 0; pin < width; pin++) {
    const before = (word >> pin) & 1;
    word ^= 1 << pin;
    frames.push(word);
    if (before === Number(Boolean(down))) break;
  }
  if (word >= mod) frames.push(0);
  return frames;
}

function tower({mount, level, win, fail, effect, setInstruction}) {
  const setting = counters[level - 1];
  const async = setting.type === "ripple";
  const {width, mod, down, probes} = setting;
  const {body, output} = panel(mount, "timer", `${async ? "Asíncrono" : "Síncrono"} · Módulo ${mod}`, "Sincroniza la torre",
    `El contador es ${down ? "descendente" : "ascendente"}. Predice la palabra estable y avanza por el reloj para ver qué ocurre.`);
  setInstruction(async
    ? "Predice el resultado final y luego avanza cada subpulso. En cascada los bits se propagan uno por uno."
    : "Predice qué mostrarán las salidas Q después del próximo flanco. Si la palabra inicial está fuera del módulo, el circuito se recupera en 0.");
  const trace = element("div", "mx-trace");
  const controls = element("div", "actions");
  const readout = element("p", "mx-readout");
  const expected = bitControls(width, () => effect("tick"), "Predicción Q");
  let index = 0;
  let pointer = 0;
  let frames = [];

  function towerTrace(state, label) {
    const cell = element("div", "mx-frame");
    cell.append(element("small", "", label), element("strong", "", digits(state, width)));
    trace.append(cell);
  }

  const check = action("Probar predicción", () => {
    frames = counterFrames(probes[index], setting);
    if (expected.value() !== frames.at(-1)) return fail("La predicción no coincide. Revisa el sentido y el retorno del módulo.");
    expected.controls.forEach(button => { button.disabled = true; });
    check.disabled = true;
    advance.disabled = false;
    advance.focus();
    output.textContent = "Predicción correcta. Avanza la señal para ver los cambios.";
  }, "primary");
  const advance = action("Avanzar reloj", () => {
    if (pointer === frames.length) {
      index++;
      prepare();
      expected.controls[0].focus();
      return;
    }
    const current = frames[pointer];
    pointer++;
    towerTrace(current, pointer === frames.length ? "Salida estable" : `Propagación ${pointer}`);
    effect("step");
    if (pointer === frames.length && index === probes.length - 1) {
      advance.disabled = true;
      win(`Torre estabilizada. Pasaron las ${probes.length} pruebas del contador módulo ${mod}.`);
    } else if (pointer === frames.length) {
      advance.textContent = "Siguiente prueba";
      output.textContent = "Señal estable. Puedes pasar a la siguiente prueba.";
    }
  });
  controls.append(check, advance);
  body.append(readout, trace, element("p", "mx-readout", "Predicción de salida Q"), expected.row, controls);

  function prepare() {
    pointer = 0;
    readout.textContent = `Prueba ${index + 1}/${probes.length} · ${width} bits`;
    trace.replaceChildren();
    towerTrace(probes[index], "Estado inicial");
    expected.reset();
    expected.controls.forEach(button => { button.disabled = false; });
    check.disabled = false;
    advance.disabled = true;
    advance.textContent = "Avanzar reloj";
    output.textContent = "";
  }
  prepare();
}

const machines = [
  ["Moore", "10", "1101010", 2],
  ["Mealy", "10", "10011010", 2],
  ["Moore", "101", "10110101", 3],
  ["Mealy", "101", "110101101", 4],
  ["Mealy", "110", "11011010110", 5],
  ["Moore", "1101", "1101101101", 6],
  ["Mealy", "1011", "101101101011", 7],
  ["Moore", "1010", "11010101010", 10],
];

export function machineSpec(level) {
  const [kind, pattern, raw, editable] = machines[level - 1];
  const moore = kind === "Moore";
  const states = Array.from({length:moore ? pattern.length + 1 : pattern.length}, (_, i) => i);
  const transitions = states.flatMap(state => [0, 1].map(bit => {
    const stream = pattern.slice(0, state) + bit;
    const match = stream.endsWith(pattern);
    const next = states.slice().reverse().find(prefix => stream.endsWith(pattern.slice(0, prefix)));
    return {state, bit, next, z:Number(match)};
  }));
  return {kind, pattern, raw, editable, states, transitions, moore};
}

function central({mount, level, win, fail, effect, setInstruction}) {
  const {kind, pattern, raw, editable, states, transitions, moore} = machineSpec(level);
  const {body, output} = panel(mount, "state", `${kind} · Detecta ${pattern}`, "Programa las transiciones",
    moore ? "La salida depende del estado. Completa las transiciones y marca el estado que activa la alarma."
      : "La alarma depende del estado y la entrada. Completa el próximo estado y la salida de cada transición.");
  setInstruction("Cada estado Sₙ memoriza un prefijo de n bits. Al recibir un bit, conserva el prefijo más largo que coincida con el final de lo recibido. Se admiten coincidencias solapadas.");

  const table = element("table", "mx-state-table");
  const head = element("thead");
  const labels = element("tr");
  for (const label of ["Estado", "Bit", "Siguiente", moore ? "Código D" : "Alarma Z"]) labels.append(element("th", "", label));
  head.append(labels);
  const rows = element("tbody");
  const width = Math.ceil(Math.log2(states.length));
  const alarm = new Set();
  const stateAlarms = element("div", "actions mx-m-state");
  if (moore) {
    for (const state of states) {
      const button = action(`Z en S${state}`, () => {
        if (alarm.has(state)) alarm.delete(state);
        else alarm.add(state);
        setPressed(button, alarm.has(state));
      });
      setPressed(button, false);
      stateAlarms.append(button);
    }
  }

  const fields = transitions.map(({state, bit, next, z}, index) => {
    const tr = element("tr");
    const prefix = element("span", "mx-prefix", pattern.slice(0, state) || "∅");
    const current = element("th", "", `S${state}`);
    current.scope = "row";
    current.append(prefix);
    const data = element("td");
    const zCell = element("td");
    const nextLabel = `Siguiente estado desde S${state} con bit ${bit}`;
    const zLabel = `Alarma desde S${state} con bit ${bit}`;
    const lock = index < transitions.length - editable;
    const nextField = select(nextLabel, states.map(id => [String(id), `S${id}`]), lock ? String(next) : "", value => {
      if (moore) zCell.textContent = value === "" ? "—" : digits(Number(value), width);
    });
    const zField = moore ? null : select(zLabel, [["0", "0"], ["1", "1"]], lock ? String(z) : "");
    if (zField) {
      zCell.append(zField);
      zField.disabled = lock;
    } else {
      zCell.textContent = lock ? digits(next, width) : "—";
    }
    nextField.disabled = lock;
    data.append(nextField);
    tr.append(current, element("td", "", String(bit)), data, zCell);
    rows.append(tr);
    return {nextField, zField};
  });
  table.append(head, rows);
  const trace = element("div", "mx-trace");
  const actionRow = element("div", "actions");
  const run = action("Simular secuencia", () => {
    for (const [index, rule] of transitions.entries()) {
      const {nextField, zField} = fields[index];
      if (nextField.value === "" || zField?.value === "") {
        (nextField.value === "" ? nextField : zField).focus();
        return fail(`Completa S${rule.state} con entrada ${rule.bit}.`);
      }
      if (Number(nextField.value) !== rule.next) {
        nextField.focus();
        return fail(`Desde S${rule.state} con ${rule.bit}, el prefijo que queda se representa con S${rule.next}.`);
      }
      if (zField && Number(zField.value) !== rule.z) {
        zField.focus();
        return fail(`Revisa Z en S${rule.state} cuando entra ${rule.bit}. Z vale 1 si el patrón termina en ese flanco.`);
      }
    }
    if (moore && (alarm.size !== 1 || !alarm.has(pattern.length))) return fail("En Moore, sólo activa Z en el estado que ya reconoce el patrón completo.");
    let state = 0;
    trace.replaceChildren();
    for (const bit of raw) {
      const rule = transitions[2 * state + Number(bit)];
      state = rule.next;
      const z = moore ? Number(alarm.has(state)) : rule.z;
      const cell = element("div", "mx-frame");
      cell.dataset.hit = String(Boolean(z));
      cell.append(element("small", "", `Bit ${bit} → S${state}`), element("strong", "", `Z${z}`));
      trace.append(cell);
    }
    fields.forEach(({nextField, zField}) => {
      nextField.disabled = true;
      if (zField) zField.disabled = true;
    });
    stateAlarms.querySelectorAll("button").forEach(button => { button.disabled = true; });
    run.disabled = true;
    output.textContent = "La tabla y la secuencia de prueba coinciden.";
    win(`Central operativa. El detector ${kind} reconoció ${pattern}.`);
  }, "primary");
  actionRow.append(run);
  body.append(table);
  if (moore) body.append(element("p", "mx-readout", "Activa Z en el estado de detección"), stateAlarms);
  body.append(element("p", "mx-readout", `Secuencia de prueba · ${raw}`), actionRow, trace);
}

export const sequentialGames = [
  {id:"torre-contadores", title:"Torre de contadores", description:"Predice el siguiente piso y sigue el reloj, incluso cuando la señal viaja en cascada.", topic:"Contadores síncronos, asíncronos y módulo N", create:tower},
  {id:"central-estados", title:"Central de estados", description:"Cablea las transiciones de una alarma con memoria y simula el mensaje completo.", topic:"Estados, entrada D y máquinas Moore/Mealy", create:central},
];
