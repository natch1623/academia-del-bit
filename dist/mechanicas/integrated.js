import {action, bitControls, digits, element, labelled, panel, setPressed} from "./mission-ui.js";

const blackoutLevels = [
  [6, false, [0, 1, 2, 3]],
  [14, true, [3, 0, 1, 2]],
  [8, false, [1, 2, 0, 3, 3]],
  [9, true, [0, 2, 1, 0, 3]],
  [7, false, [0, 1, 0, 3, 2]],
  [1, true, [3, 1, 0, 2, 1, 0]],
  [13, false, [1, 2, 3, 0, 1, 3]],
  [11, true, [2, 0, 3, 1, 0, 2, 3]],
];

const gateChoices = [
  [6, "A XOR B"], [14, "A OR B"], [8, "A AND B"], [9, "A XNOR B"],
  [7, "(A · B)′"], [1, "(A + B)′"], [13, "A + B′"], [11, "A′ + B"],
];

export function blackoutSpec(level) {
  const [functionMask, pos, stream] = blackoutLevels[level - 1];
  const word = Array.from({length:4}, (_, row) => (functionMask >> row) & 1);
  return {functionMask, pos, stream, word, alarm:stream.map(row => word[row])};
}

function stageStrip(labels) {
  const strip = element("ol", "mx-stage-strip");
  const items = labels.map(label => element("li", "", label));
  strip.append(...items);
  return {strip, show(stage) {
    items.forEach((item, index) => {
      item.dataset.done = String(index < stage);
      if (index === stage) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
  }};
}

function blackout({mount, level, win, fail, effect, setInstruction}) {
  const {functionMask, pos, stream, word, alarm} = blackoutSpec(level);
  const {body, output} = panel(mount, "final", `Misión de integración · ${pos ? "ΠM" : "Σm"}`, "Operación Apagón",
    "Restaura el mismo circuito desde la tabla de verdad hasta su registro. El tablero eléctrico conserva tu montaje durante la misión.");
  setInstruction("Recupera los índices de la tabla, minimiza el mapa, monta el circuito equivalente y comprueba la salida del MUX en el registro D.");
  const tracker = stageStrip(["Tabla", "Karnaugh", "Puertas", "MUX", "Registro"]);
  const screen = element("div", "mx-inset mx-mission");
  body.append(tracker.strip, screen);

  function table() {
    tracker.show(0);
    const selected = new Set();
    const rows = element("div", "mx-rows");
    word.forEach((value, row) => {
      const cell = action(`#${row} · ${digits(row, 2)} · F=${value}`, () => {
        if (selected.has(row)) selected.delete(row);
        else selected.add(row);
        setPressed(cell, selected.has(row));
      }, "mx-channel");
      setPressed(cell, false);
      rows.append(cell);
    });
    const commit = action("Enviar tabla", () => {
      const mismatch = word.findIndex((value, row) => selected.has(row) !== (value === (pos ? 0 : 1)));
      if (mismatch !== -1) return fail(`Revisa la fila ${mismatch}. Esta fase busca salidas ${pos ? "0" : "1"}.`);
      effect("step");
      simplify(Array.from(selected).sort((a, b) => a - b));
    }, "primary");
    screen.replaceChildren(element("h3", "", pos ? "Selecciona las filas de ΠM" : "Selecciona las filas de Σm"), rows, commit);
  }

  function simplify(rows) {
    tracker.show(1);
    const target = rows.reduce((mask, row) => mask | (1 << row), 0);
    const adjacent = (a, b) => (a ^ b) === 1 || (a ^ b) === 2;
    const minimum = rows.length <= 1 || rows.length === 4 || (rows.length === 2 && adjacent(...rows)) ? 1 : 2;
    const grid = element("div", "mx-kmap mx-mixed-map");
    const selection = new Set();
    const groups = [];
    const status = element("p", "mx-readout");
    const tiles = [];
    grid.append(...["A∕B", "0", "1"].map(value => element("span", "mx-coordinate", value)));
    for (const a of [0, 1]) {
      grid.append(element("span", "mx-coordinate", String(a)));
      for (const b of [0, 1]) {
        const index = a * 2 + b;
        const tile = action("", () => {
          if (selection.has(index)) selection.delete(index);
          else selection.add(index);
          setPressed(tile, selection.has(index));
        }, "mx-map-cell");
        setPressed(tile, false);
        tile.dataset.required = String(rows.includes(index));
        tile.setAttribute("aria-label", `Celda AB ${digits(index, 2)}, F igual a ${word[index]}`);
        tile.append(element("small", "", digits(index, 2)), element("strong", "", String(word[index])));
        tiles.push(tile);
        grid.append(tile);
      }
    }
    const tags = element("div", "mx-group-list");
    function render() {
      const coverage = groups.reduce((sum, group) => sum | group, 0);
      tiles.forEach((tile, index) => {
        setPressed(tile, selection.has(index));
        tile.dataset.covered = String(Boolean(coverage & (1 << index)));
      });
      status.textContent = `${groups.length}/${minimum} grupos mínimos`;
      tags.replaceChildren(...groups.map((group, index) => action(`Quitar grupo ${index + 1}`, () => {
        groups.splice(index, 1);
        render();
      })));
    }
    const commands = element("div", "actions");
    commands.append(action("Fijar grupo del mapa", () => {
      const picked = [...selection];
      if (!picked.length || ![1, 2, 4].includes(picked.length) || (picked.length === 2 && !adjacent(...picked))) {
        return fail("Usa una celda, dos adyacentes o el cuadrado completo.");
      }
      if (picked.some(index => !rows.includes(index))) return fail(`Agrupa sólo las celdas donde F = ${pos ? 0 : 1}.`);
      const group = picked.reduce((sum, index) => sum | (1 << index), 0);
      if (groups.includes(group)) return fail("Ese grupo ya está fijado.");
      groups.push(group);
      selection.clear();
      effect("step");
      render();
    }), action("Validar mapa", () => {
      const coverage = groups.reduce((sum, group) => sum | group, 0);
      if (coverage !== target || groups.length !== minimum) return fail(`Cubre todas las celdas indicadas con ${minimum} ${minimum === 1 ? "grupo" : "grupos"}.`);
      effect("step");
      gates(rows);
    }, "primary"));
    screen.replaceChildren(element("h3", "", `Agrupa los ${pos ? "ceros" : "unos"} de Karnaugh`), grid, commands, status, tags);
    render();
    tiles[0].focus();
  }

  function gates(rows) {
    tracker.show(2);
    const options = element("div", "actions");
    let selected = -1;
    const start = (level - 1) % gateChoices.length;
    const variants = [-2, 0, 1, 3].map(index => gateChoices[(start + index + gateChoices.length) % gateChoices.length]);
    if (level % 2 === 0) variants.reverse();
    variants.forEach(([mask, label]) => {
      const control = action(label, () => {
        selected = mask;
        for (const button of options.children) setPressed(button, button === control);
      });
      setPressed(control, false);
      options.append(control);
    });
    screen.replaceChildren(element("h3", "", "Instala una puerta o expresión equivalente"),
      element("p", "mx-readout", `F = ${pos ? "ΠM" : "Σm"}(${rows.join(", ")})`), options,
      action("Probar compuerta", () => {
        if (selected === -1) return fail("Elige una expresión antes de probar.");
        if (selected !== functionMask) {
          const mismatch = word.findIndex((value, row) => ((selected >> row) & 1) !== value);
          return fail(`La compuerta cambia la salida en A B = ${digits(mismatch, 2)}.`);
        }
        effect("step");
        mux();
      }, "primary"));
    screen.querySelector("button")?.focus();
  }

  function mux() {
    tracker.show(3);
    const legend = element("p", "mx-readout", "Con A y B como selectores, se activa D0, D1, D2 o D3 por orden binario.");
    const pins = bitControls(4, () => effect("tick"), "Entrada del MUX D");
    const tableNotice = element("p", "mx-formula", word.map((value, row) => `${digits(row, 2)} → ${value}`).join("  |  "));
    const check = action("Validar enrutamiento", () => {
      const supplied = pins.value();
      if (supplied !== functionMask) {
        const row = word.findIndex((value, index) => ((supplied >> index) & 1) !== value);
        return fail(`D${row} no reproduce la salida de la tabla para esa selección.`);
      }
      effect("step");
      latch();
    }, "primary");
    for (const [index, control] of pins.controls.entries()) {
      control.classList.add("mx-mux-pin");
      control.dataset.pin = `D${3 - index}`;
    }
    screen.replaceChildren(element("h3", "", "Configura las cuatro entradas del MUX"), legend, tableNotice, pins.row, check);
    pins.controls[0].focus();
  }

  function latch() {
    tracker.show(4);
    const trace = element("div", "mx-trace");
    const next = element("p", "mx-readout");
    const preview = element("p", "mx-formula");
    const register = element("div", "actions");
    let index = 0;
    let entered = null;
    const guesses = [0, 1].map(value => action(`Q = ${value}`, () => {
      entered = value;
      guesses.forEach((control, pin) => setPressed(control, pin === value));
    }));
    const pulse = action("Dar flanco", () => {
      if (entered === null) return fail("Predice Q antes del próximo flanco.");
      if (entered !== alarm[index]) return fail(`La entrada D viene del canal D${stream[index]}. El flanco copia esa entrada a Q.`);
      const step = element("div", "mx-frame");
      step.dataset.hit = Boolean(entered);
      step.append(element("small", "", digits(stream[index], 2)), element("strong", "", String(entered)));
      trace.append(step);
      index++;
      if (index === stream.length) {
        register.querySelectorAll("button").forEach(button => { button.disabled = true; });
        tracker.show(5);
        output.textContent = "La secuencia del registro coincide con el circuito completo.";
        win(`Apagón resuelto. Registro Q: ${alarm.join("")}.`);
        return;
      }
      entered = null;
      effect("step");
      render();
    }, "primary");
    function render() {
      next.textContent = `Flanco ${index + 1}/${stream.length} · A B = ${digits(stream[index], 2)}`;
      preview.textContent = `D0–D3: ${word.join("   ")}`;
      guesses.forEach((button, value) => setPressed(button, entered === value));
    }
    register.append(...guesses, pulse);
    screen.replaceChildren(element("h3", "", "Predice qué guarda el flip-flop D"), next, preview, register, trace);
    render();
    guesses[0].focus();
  }
  table();
}

const courierLevels = [
  {value:5, mode:"decimal", addend:2, op:"+", ref:8, source:0},
  {value:9, mode:"hex", addend:3, op:"−", ref:6, source:1, odd:true},
  {value:11, mode:"octal", addend:4, op:"+", ref:10, source:2},
  {value:6, mode:"gray", addend:3, op:"×", ref:20, source:0, odd:true},
  {value:13, mode:"ascii", addend:4, op:"÷", ref:3, source:1},
  {value:17, mode:"octal", addend:7, op:"−", ref:9, source:2, odd:true},
  {value:19, mode:"gray", addend:3, op:"÷", ref:7, source:1},
  {value:25, mode:"ascii", addend:2, op:"×", ref:51, source:2, odd:true},
];

export function courierSpec(level) {
  const mission = courierLevels[level - 1];
  const {value, odd, op, addend, ref} = mission;
  const width = value > 15 ? 5 : 4;
  const parity = Number(Boolean(odd)) ^ ([...digits(value, width)].filter(bit => bit === "1").length % 2);
  const result = op === "+" ? value + addend : op === "−" ? value - addend : op === "×" ? value * addend : Math.floor(value / addend);
  const remainder = op === "÷" ? value % addend : 0;
  return {...mission, width, parity, result, remainder, relation:result < ref ? "<" : result > ref ? ">" : "="};
}

function courier({mount, level, win, fail, effect, setInstruction}) {
  const order = courierSpec(level);
  const {value, width, mode, op, addend, odd, result, remainder, ref, relation, source, parity} = order;
  const {body, output} = panel(mount, "cargo", "Misión de integración", "Convoy de rescate",
    "Recupera un envío. Descifra sus datos, calcula su carga y entrega la lectura por un bus compartido.");
  setInstruction("Resuelve cada estación del convoy. La lectura que recuperas alimenta la operación y el resultado determina la ruta de entrega.");
  const tracker = stageStrip(["Código", "Carga", "Ruta", "Bus y reloj"]);
  const screen = element("div", "mx-inset mx-mission");
  body.append(tracker.strip, screen);

  function decode() {
    tracker.show(0);
    const message = {
      decimal: `${value}₁₀`,
      hex: `0x${value.toString(16).toUpperCase()}`,
      octal: `0o${value.toString(8)}`,
      gray: digits(value ^ (value >> 1), width),
      ascii: digits(65 + value, 8),
    }[mode];
    const legend = {
      decimal:"Convierte la lectura decimal a binario.",
      hex:"Convierte la lectura hexadecimal a binario.",
      octal:"Convierte la lectura octal a binario. Cada dígito octal equivale a tres bits.",
      gray:"Decodifica Gray: conserva el primer bit; cada bit binario siguiente es XOR del anterior binario y el Gray de esa posición.",
      ascii:`Convierte el byte ASCII de A–Z a su posición, con A = 0. A corresponde a ${digits(65, 8)}.`,
    }[mode];
    const controls = bitControls(width, () => effect("tick"), "Palabra de carga, bit");
    let checkBit = 0;
    const parityControl = action("Paridad: 0", () => {
      checkBit ^= 1;
      parityControl.textContent = `Paridad: ${checkBit}`;
      setPressed(parityControl, Boolean(checkBit));
    });
    setPressed(parityControl, false);
    const buttons = element("div", "actions");
    buttons.append(parityControl, action("Sellar paquete", () => {
      if (controls.value() !== value) return fail("La palabra binaria aún no corresponde a la lectura.");
      if (checkBit !== parity) return fail(`Revisa el número de unos incluyendo el bit de paridad ${odd ? "impar" : "par"}.`);
      effect("step");
      calculate();
    }, "primary"));
    screen.replaceChildren(element("h3", "", "Decodifica la etiqueta"), element("p", "mx-formula", message),
      element("p", "mx-readout", legend), element("p", "mx-readout", `El paquete exige paridad ${odd ? "impar" : "par"}.`), controls.row, buttons);
  }

  function calculate() {
    tracker.show(1);
    const total = bitControls(Math.max(4, Math.ceil(Math.log2(Math.max(result + 1, value + 1)))), () => effect("tick"), "Resultado, bit");
    const divisorRemainder = element("input", "mx-input");
    divisorRemainder.type = "number";
    divisorRemainder.min = "0";
    divisorRemainder.max = String(addend - 1);
    divisorRemainder.step = "1";
    const destination = action("Confirmar carga", () => {
      if (total.value() !== result) return fail(`La salida binaria de la carga aún es ${total.value()} en decimal.`);
      if (op === "÷" && (divisorRemainder.value === "" || Number(divisorRemainder.value) !== remainder)) return fail("Verifica el residuo de la división entera.");
      effect("step");
      compare();
    }, "primary");
    screen.replaceChildren(element("h3", "", "Procesa la carga en binario"),
      element("p", "mx-formula", `${digits(value, width)} ${op} ${digits(addend, width)}`), total.row);
    if (op === "÷") screen.append(labelled("Residuo en decimal", divisorRemainder));
    screen.append(destination);
    total.controls[0].focus();
  }

  function compare() {
    tracker.show(2);
    const rows = element("div", "actions");
    const compareWidth = Math.max(4, Math.ceil(Math.log2(Math.max(result, ref) + 1)));
    for (const [sign, text] of [["<", "Menor"], ["=", "Igual"], [">", "Mayor"]]) {
      rows.append(action(`${sign} ${text}`, () => {
        if (sign !== relation) return fail("Compara desde el bit de mayor peso hasta la primera diferencia.");
        effect("step");
        transmit();
      }));
    }
    screen.replaceChildren(element("h3", "", "Escoge la ruta del comparador"),
      element("p", "mx-formula", `${digits(result, compareWidth)}  ?  ${digits(ref, compareWidth)}`), rows);
    rows.querySelector("button")?.focus();
  }

  function transmit() {
    tracker.show(3);
    const roster = ["Almacén", "Puente", "Torre"];
    const data = [result ^ 1, result ^ 2, result ^ 3];
    data[source] = result;
    const busWidth = Math.max(4, Math.ceil(Math.log2(Math.max(...data) + 1)));
    const enabled = new Set();
    const nodes = element("div", "mx-literals");
    const read = element("p", "mx-formula", "BUS: Z");
    const register = element("p", "mx-readout", "Registro Q: sin dato");
    const controls = roster.map((name, index) => {
      const item = action(`${name} · ${digits(data[index], busWidth)}`, () => {
        if (enabled.has(index)) enabled.delete(index);
        else enabled.add(index);
        setPressed(item, enabled.has(index));
        const activeNode = enabled.values().next().value;
        read.textContent = enabled.size === 0 ? "BUS: Z" : enabled.size > 1 ? "BUS: contención" : `BUS: ${digits(data[activeNode], busWidth)}`;
        read.dataset.error = String(enabled.size > 1);
      }, "mx-channel");
      setPressed(item, false);
      nodes.append(item);
      return item;
    });
    const send = action("Capturar en el flanco", () => {
      if (!enabled.size) return fail("El bus está en alta impedancia (Z). Habilita un transmisor.");
      if (enabled.size !== 1) return fail("Hay contención. Sólo un dispositivo puede manejar esta línea.");
      if (!enabled.has(source)) return fail("La lectura del transmisor activo no coincide con la carga calculada.");
      tracker.show(4);
      register.textContent = `Registro Q: ${digits(result, busWidth)}`;
      controls.forEach(button => { button.disabled = true; });
      send.disabled = true;
      output.textContent = "El registro capturó una palabra válida del bus.";
      win(`Convoy entregado. La carga ${result} quedó registrada.`);
    }, "primary");
    screen.replaceChildren(element("h3", "", "Entrega por un bus de tres estados"), nodes, read, register, send);
    controls[0].focus();
  }
  decode();
}

export const integratedGames = [
  {id:"operacion-apagon", title:"Operación Apagón", description:"Simplifica una función y llévala de la tabla al MUX y al registro.", topic:"Σm/ΠM, Karnaugh, compuertas, MUX y flip-flop D", create:blackout},
  {id:"convoy-rescate", title:"Convoy de rescate", description:"Descifra, procesa y entrega una carga a través de un bus compartido.", topic:"Códigos, paridad, aritmética, comparación y bus Z", create:courier},
];
