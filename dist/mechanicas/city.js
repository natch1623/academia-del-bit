function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, className = "quiet") {
  const control = make("button", label, className);
  control.type = "button";
  control.addEventListener("click", action);
  return control;
}

const chargeLevels = [[3, 5], [4, 9], [4, 11, 6], [5, 18, 13], [5, 21, 26], [6, 43, 21], [6, 52, 44], [7, 91, 38]];
const rechargePairs = {7: [[24, 28], [12, 32]], 8: [[43, 48], [17, 21]]};

function battery({mount, level, win, fail, effect, setInstruction}) {
  const [width, ...targets] = chargeLevels[level - 1];
  let stage = 0;
  let value = 0;
  const console = make("div", "", "city-console");
  const message = make("p", "", "city-message");
  const dial = make("div", "", "city-dial");
  const switches = make("div", "", "city-bits");
  const controls = [];
  const submit = button("Enviar energía", () => {
    if (value !== targets[stage]) {
      fail(value < targets[stage] ? "Falta energía. Activa otra celda o cambia una por una de mayor valor." : "Sobra energía. Desactiva alguna celda o cámbiala por una menor.");
      return;
    }
    stage += 1;
    if (stage === targets.length) {
      submit.disabled = true;
      controls.forEach(control => { control.disabled = true; });
      message.textContent = "Corriente restablecida";
      win("¡La estación volvió a encenderse!");
      return;
    }
    value = 0;
    draw();
    effect("step");
  }, "primary");

  function draw() {
    const target = targets[stage];
    const input = rechargePairs[level]?.[stage];
    const show = number => level === 8 ? `0x${number.toString(16).toUpperCase()}` : number.toString(2).padStart(width, "0");
    const requested = input ? input.map(show).join(" + ") : level >= 5 ? `0x${target.toString(16).toUpperCase()}` : `${target} u`;
    message.textContent = `Estación ${stage + 1}/${targets.length} · Objetivo ${requested} · Carga ${value} u`;
    dial.style.setProperty("--charge", Math.min(100, 100 * value / target) + "%");
    controls.forEach((control, index) => {
      const weight = 2 ** (width - index - 1);
      control.setAttribute("aria-pressed", String(Boolean(value & weight)));
      control.querySelector("strong").textContent = String(Number(Boolean(value & weight)));
    });
  }

  for (let index = width - 1; index >= 0; index--) {
    const weight = 2 ** index;
    const cell = button("", () => { value ^= weight; draw(); effect("tick"); }, "city-bit");
    cell.setAttribute("aria-label", `Celda de ${weight} ${weight === 1 ? "unidad" : "unidades"}`);
    cell.append(make("strong", "0"), make("span", `${weight} u`));
    controls.push(cell);
    switches.append(cell);
  }
  if (level >= 7) setInstruction(`Suma las dos lecturas ${level === 8 ? "hexadecimales (0x)" : "binarias"}. Activa las celdas hasta igualar ese total y envía la energía.`);
  else if (level >= 5) setInstruction("Convierte el código hexadecimal (0x) al total de unidades. Activa las celdas que sumen ese total y envía la energía.");
  else setInstruction("Activa las celdas que sumen exactamente la energía pedida. Después envíala a la estación.");
  console.append(message, dial, switches, submit);
  mount.append(console);
  draw();
}

const digits = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const digitLevels = [[7], [4, 1], [2, 5], [6, 3], [8, 0, 9], [9, 2, 6], [4, 5, 2], [6, 9, 3, 0]];

function marquee({mount, level, win, fail, effect, setInstruction}) {
  const targets = digitLevels[level - 1];
  const labels = ["arriba", "arriba a la derecha", "abajo a la derecha", "abajo", "abajo a la izquierda", "arriba a la izquierda", "centro"];
  const active = new Set();
  const controls = [];
  let stage = 0;
  const console = make("div", "", "city-console");
  const layout = make("div", "", "city-marquee");
  const cross = make("div", "", "city-display");
  const panel = make("div");
  const message = make("p", "", "city-message");
  const code = make("p", "", "city-code");
  const submit = button("Encender letrero", () => {
    const expected = digits[targets[stage]];
    const missing = [...expected].filter(letter => !active.has(letter)).length;
    const extra = [...active].filter(letter => !expected.includes(letter)).length;
    if (missing || extra) {
      fail(`Segmentos que faltan: ${missing}. Segmentos que sobran: ${extra}.`);
      return;
    }
    stage += 1;
    if (stage === targets.length) {
      submit.disabled = true;
      controls.forEach(control => { control.disabled = true; });
      win("¡El distrito recuperó su letrero!");
      return;
    }
    active.clear();
    draw();
    effect("step");
  }, "primary");

  function draw() {
    const target = targets[stage];
    message.textContent = level < 3 ? `Letrero ${stage + 1}/${targets.length} · Dibuja el ${target}` : `Letrero ${stage + 1}/${targets.length}`;
    code.textContent = `BCD ${target.toString(2).padStart(4, "0")}`;
    controls.forEach(control => control.setAttribute("aria-pressed", String(active.has(control.textContent))));
  }

  [..."abcdefg"].forEach((letter, index) => {
    const control = button(letter, () => {
      if (active.has(letter)) active.delete(letter);
      else active.add(letter);
      draw();
      effect("tick");
    }, `city-segment city-${letter}`);
    control.setAttribute("aria-label", `Segmento ${letter}, ${labels[index]}`);
    controls.push(control);
    cross.append(control);
  });
  panel.append(message, code, submit);
  layout.append(cross, panel);
  console.append(layout);
  mount.append(console);
  setInstruction(level < 3 ? "Pulsa los segmentos del tablero para dibujar el número. Después enciende el letrero." : "Lee el código BCD como un dígito decimal. Dibuja ese número en el letrero activando sus segmentos.");
  draw();
}

export const cityGames = [
  {id:"bateria", title:"Batería de emergencia", description:"Combina celdas y recarga la ciudad.", topic:"Numeración binaria", icon:"±", create:battery},
  {id:"marquesina", title:"Marquesina rota", description:"Enciende los fragmentos de un letrero.", topic:"BCD y siete segmentos", icon:"[8]", create:marquee},
];
