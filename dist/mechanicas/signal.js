const gates = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => 1 - (a & b),
  NOR: (a, b) => 1 - (a | b),
  XNOR: (a, b) => 1 - (a ^ b),
};

const gateHints = {
  AND: "AND enciende la salida cuando ambas entradas valen 1.",
  OR: "OR enciende la salida cuando al menos una entrada vale 1.",
  XOR: "XOR enciende la salida cuando las entradas son distintas.",
  NAND: "NAND apaga la salida cuando ambas entradas valen 1.",
  NOR: "NOR enciende la salida cuando ambas entradas valen 0.",
  XNOR: "XNOR enciende la salida cuando las entradas son iguales.",
};

const circuits = [
  { slots: [[0, 1]], answer: ["XOR"], available: ["AND", "OR", "XOR"] },
  { slots: [[0, 1]], answer: ["NOR"], available: ["OR", "NOR", "NAND"] },
  { slots: [[0, 1], [3, 2]], answer: ["AND", "OR"], available: ["AND", "OR", "XOR"] },
  { slots: [[0, 1], [3, 2]], answer: ["XOR", "NAND"], available: ["AND", "OR", "XOR", "NAND"] },
  { slots: [[0, 1], [1, 2], [3, 4]], answer: ["OR", "AND", "XOR"], available: ["AND", "OR", "XOR", "NOR"] },
  { slots: [[0, 1], [0, 2], [3, 4]], answer: ["NAND", "NOR", "XNOR"], available: ["OR", "NAND", "NOR", "XNOR"] },
  { slots: [[0, 1], [1, 2], [3, 4], [5, 0]], answer: ["OR", "XOR", "NAND", "XNOR"], available: ["AND", "OR", "XOR", "NAND", "XNOR"] },
  { slots: [[0, 1], [0, 2], [3, 4], [5, 1]], answer: ["XNOR", "NOR", "XOR", "NAND"], available: Object.keys(gates) },
];

function evaluate(inputs, slots, fitted) {
  const states = inputs.slice();
  for (const [index, [a, b]] of slots.entries()) {
    states.push(gates[fitted[index]](states[a], states[b]));
  }
  return states[states.length - 1];
}

function reactor({ mount, level, win, effect, setInstruction }) {
  const { slots, answer, available } = circuits[level - 1];
  const inputCount = slots.length === 1 ? 2 : 3;
  const labels = ["A", "B", "C", "G1", "G2", "G3", "G4"];
  const inputs = Array.from({ length: 2 ** inputCount }, (_, i) => {
    const bits = i.toString(2).padStart(inputCount, "0").split("").map(Number);
    return inputCount === 2 ? [...bits, 0] : bits;
  });
  const expected = inputs.map(bits => evaluate(bits, slots, answer));
  const fitted = Array(slots.length).fill(null);
  let selected = 0;
  let completed = false;
  let timer;

  setInstruction("Rescata el reactor. Selecciona un módulo, instala una compuerta y lanza los pulsos de prueba.");
  mount.innerHTML = `
    <section class="sg sg-reactor" aria-label="Panel de reparación del reactor">
      <div class="sg-stage sg-reactor-stage">
        <div class="sg-core" aria-hidden="true"><i></i><i></i><i></i><b>⚡</b></div>
        <div class="sg-status" data-sg-reactor-status role="status">Reactor aislado. Instala una compuerta.</div>
        <div class="sg-slots" aria-label="Módulos del circuito">
          ${slots.map(([a, b], i) => `<button type="button" class="sg-slot" data-slot="${i}" aria-pressed="${i === 0}"><span>${labels[a]} y ${labels[b]}</span><strong>Vacío</strong><small>Módulo G${i + 1}</small></button>`).join("")}
        </div>
      </div>
      <div class="sg-controls">
        <div class="sg-palette" aria-label="Compuertas disponibles">
          ${available.map(name => `<button type="button" class="sg-chip" data-gate="${name}">${name}</button>`).join("")}
        </div>
        <button type="button" class="sg-action" data-sg-run disabled>Lanzar pulsos</button>
      </div>
      <div class="sg-tester" aria-label="Entradas y salida esperada">
        ${inputs.map((bits, i) => `<div class="sg-test" data-test="${i}"><span>${labels.slice(0, inputCount).map((label, n) => `${label}${bits[n]}`).join(" ")}</span><strong>Objetivo ${expected[i]}</strong><span data-result>·</span></div>`).join("")}
      </div>
    </section>`;

  const stage = mount.querySelector(".sg-reactor-stage");
  const status = mount.querySelector("[data-sg-reactor-status]");
  const run = mount.querySelector("[data-sg-run]");
  const slotButtons = [...mount.querySelectorAll("[data-slot]")];
  const gateButtons = [...mount.querySelectorAll("[data-gate]")];
  const tests = [...mount.querySelectorAll("[data-test]")];

  function update() {
    slotButtons.forEach((button, i) => {
      button.setAttribute("aria-pressed", i === selected);
      button.dataset.fitted = Boolean(fitted[i]);
      button.querySelector("strong").textContent = fitted[i] || "Vacío";
    });
    run.disabled = !fitted.every(Boolean);
  }

  slotButtons.forEach((button, i) => button.addEventListener("click", () => {
    selected = i;
    update();
  }));

  gateButtons.forEach(button => button.addEventListener("click", () => {
    if (completed) return;
    const name = button.dataset.gate;
    fitted[selected] = name;
    status.textContent = `G${selected + 1} recibe ${name}. ${gateHints[name]}`;
    stage.removeAttribute("data-testing");
    tests.forEach(test => {
      test.removeAttribute("data-state");
      test.querySelector("[data-result]").textContent = "·";
    });
    const empty = fitted.indexOf(null);
    if (empty !== -1) selected = empty;
    update();
  }));

  run.addEventListener("click", () => {
    if (completed || !fitted.every(Boolean)) return;
    const output = inputs.map(bits => evaluate(bits, slots, fitted));
    let score = 0;
    run.disabled = true;
    gateButtons.forEach(button => { button.disabled = true; });
    stage.dataset.testing = "active";
    status.textContent = "Pulsos en tránsito…";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function fire(i) {
      const correct = output[i] === expected[i];
      if (correct) score += 1;
      tests[i].dataset.state = correct ? "pass" : "miss";
      tests[i].querySelector("[data-result]").textContent = `Salió ${output[i]} ${correct ? "✓" : "×"}`;
      if (i + 1 < tests.length) {
        if (reduceMotion) fire(i + 1);
        else timer = window.setTimeout(() => fire(i + 1), 116);
        return;
      }
      completed = score === tests.length;
      stage.dataset.testing = completed ? "pass" : "miss";
      status.textContent = completed ? `Reactor estable · ${score}/${tests.length} pulsos sincronizados.` : `${score}/${tests.length} pulsos sincronizados. Cambia una compuerta y vuelve a probar.`;
      if (completed) win(status.textContent);
      else {
        gateButtons.forEach(button => { button.disabled = false; });
        effect("miss");
        update();
        run.focus();
      }
    }

    if (reduceMotion) fire(0);
    else timer = window.setTimeout(() => fire(0), 116);
  });

  return () => window.clearTimeout(timer);
}

const parcels = [
  { name: "Cristal", mark: "✦", color: "#ffd174" },
  { name: "Cometa", mark: "✹", color: "#ff98be" },
  { name: "Repuesto", mark: "◆", color: "#6bd9ff" },
  { name: "Núcleo", mark: "⬢", color: "#b4ff8d" },
  { name: "Antena", mark: "✧", color: "#d5adff" },
  { name: "Pila", mark: "●", color: "#ffc49b" },
  { name: "Faro", mark: "▲", color: "#a2dfff" },
  { name: "Baliza", mark: "■", color: "#ffdd9b" },
];

function routing({ mount, level, win, effect, setInstruction }) {
  const bitCount = level < 3 ? 1 : level < 6 ? 2 : 3;
  const ports = 2 ** bitCount;
  const count = level + 2;
  const mode = level === 1 ? "DEMUX" : level === 2 ? "MUX" : "both";
  const asBits = value => value.toString(2).padStart(bitCount, "0");
  const orders = Array.from({ length: count }, (_, i) => ({
    from: (i + Math.floor(i / ports) + level) % ports,
    to: (ports - 1 - (i + Math.floor(i / ports) + level * 2) % ports + Math.floor(i / 2)) % ports,
    parcel: parcels[i % parcels.length],
  }));
  let step = 0;
  let source = 0;
  let destination = 0;
  let active = false;
  let timer;
  let streak = 0;

  const routeHint = {
    DEMUX: "El pulso llega por una entrada. Usa los selectores del DEMUX para elegir su salida y despáchalo.",
    MUX: "Cada pulso espera en una entrada distinta. Usa los selectores del MUX para elegir qué entrada conecta a la salida.",
    both: "Recoge el pulso con el MUX y entrégalo en su destino con el DEMUX. Los selectores se leen de izquierda a derecha.",
  };
  setInstruction(routeHint[mode]);

  const bank = (side, name, portPrefix) => `<div class="sg-bank ${side}">
    <span class="sg-bank-title">${name}</span>
    ${Array.from({ length: ports }, (_, i) => `<div class="sg-port" data-port="${side}${i}"><span>${portPrefix}${i}</span><b>${asBits(i)}</b></div>`).join("")}
  </div>`;
  const selectors = (side, prefix) => `<div class="sg-bit-group" aria-label="Selectores ${prefix}">
    <span>${prefix}</span>${Array.from({ length: bitCount }, (_, i) => `<button type="button" class="sg-chip sg-bit" data-side="${side}" data-mask="${1 << (bitCount - i - 1)}" aria-pressed="false"><small>S${bitCount - i - 1}</small><strong>0</strong></button>`).join("")}
  </div>`;

  mount.innerHTML = `
    <section class="sg sg-routing" aria-label="Terminal de pulsos">
      <div class="sg-order" aria-live="polite">
        <span class="sg-parcel" data-sg-parcel aria-hidden="true"></span>
        <div><strong data-sg-cargo></strong><span data-sg-track></span></div>
        <span data-sg-counter></span>
      </div>
      <div class="sg-stage sg-route-stage">
        ${mode !== "DEMUX" ? bank("source", "Entrada · MUX", "I") : `<div class="sg-bank source"><span class="sg-bank-title">Entrada común</span><div class="sg-port" data-common="source"><span>D</span><b>1</b></div></div>`}
        <div class="sg-route-rail" aria-hidden="true"><span></span><i data-sg-pulse>◆</i><span></span></div>
        ${mode !== "MUX" ? bank("destination", "Salida · DEMUX", "Y") : `<div class="sg-bank destination"><span class="sg-bank-title">Salida común</span><div class="sg-port" data-common="destination"><span>Y</span><b>·</b></div></div>`}
      </div>
      <div class="sg-controls sg-route-controls">
        ${mode !== "DEMUX" ? selectors("source", "MUX") : ""}
        ${mode !== "MUX" ? selectors("destination", "DEMUX") : ""}
        <button type="button" class="sg-action" data-sg-dispatch>Despachar</button>
      </div>
      <div class="sg-status" data-sg-routing-status role="status">Ajusta la ruta y despacha el primer pulso.</div>
    </section>`;

  const board = mount.querySelector(".sg-route-stage");
  const cargo = mount.querySelector("[data-sg-cargo]");
  const parcel = mount.querySelector("[data-sg-parcel]");
  const counter = mount.querySelector("[data-sg-counter]");
  const track = mount.querySelector("[data-sg-track]");
  const pulse = mount.querySelector("[data-sg-pulse]");
  const status = mount.querySelector("[data-sg-routing-status]");
  const dispatch = mount.querySelector("[data-sg-dispatch]");
  const switches = [...mount.querySelectorAll("[data-side]")];

  function update() {
    const { from, to, parcel: item } = orders[step];
    parcel.textContent = item.mark;
    pulse.textContent = item.mark;
    board.style.setProperty("--sg-pulse", item.color);
    parcel.style.color = item.color;
    cargo.textContent = item.name;
    track.textContent = `${mode === "DEMUX" ? "Entrada común" : `I${from} · ${asBits(from)}`} → ${mode === "MUX" ? "Salida común" : `Y${to} · ${asBits(to)}`}`;
    counter.textContent = `Carga ${step + 1}/${count}`;
    switches.forEach(button => {
      const value = button.dataset.side === "source" ? source : destination;
      const high = Boolean(value & Number(button.dataset.mask));
      button.setAttribute("aria-pressed", high);
      button.querySelector("strong").textContent = high ? "1" : "0";
    });
    board.querySelectorAll("[data-port]").forEach(port => {
      port.dataset.selected = port.dataset.port === `source${source}` || port.dataset.port === `destination${destination}`;
      port.dataset.target = port.dataset.port === `source${from}` || port.dataset.port === `destination${to}`;
    });
  }

  function lock(value) {
    active = value;
    dispatch.disabled = value;
    switches.forEach(button => { button.disabled = value; });
  }

  switches.forEach(button => button.addEventListener("click", () => {
    const mask = Number(button.dataset.mask);
    if (button.dataset.side === "source") source ^= mask;
    else destination ^= mask;
    board.removeAttribute("data-launch");
    update();
  }));

  dispatch.addEventListener("click", () => {
    if (active) return;
    const order = orders[step];
    const goodSource = mode === "DEMUX" || source === order.from;
    const goodDestination = mode === "MUX" || destination === order.to;
    const landed = goodSource && goodDestination;
    lock(true);
    board.dataset.launch = landed ? "pass" : "miss";
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 375;
    timer = window.setTimeout(() => {
      if (!landed) {
        streak = 0;
        status.textContent = goodSource ? `El pulso salió por Y${destination}. Ajusta el DEMUX y reenvíalo.` : `El MUX dejó pasar la entrada I${source}. La carga espera en I${order.from}.`;
        effect("miss");
      } else {
        streak += 1;
        step += 1;
        status.textContent = `¡Carga entregada! ${step}/${count} · Racha ${streak}.`;
        if (step === count) {
          win(`Las ${count} cargas llegaron a destino. Racha final: ${streak}.`);
          return;
        }
        update();
      }
      board.removeAttribute("data-launch");
      lock(false);
      dispatch.focus();
    }, duration);
  });

  update();
  return () => window.clearTimeout(timer);
}

export const signalGames = [
  { id: "reparacion", title: "Reactor en fuga", topic: "Compuertas y circuitos", icon: "⚡", description: "Equipa compuertas y dispara pulsos hasta estabilizar el reactor.", create: reactor },
  { id: "enrutador", title: "Contrabando de pulsos", topic: "MUX y DEMUX", icon: "✦", description: "Mueve cargas por un canal común y encamínalas con selectores binarios.", create: routing },
];
