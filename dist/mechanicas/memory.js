function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, action, primary = false) {
  const control = element('button', primary ? 'abm-button abm-primary' : 'abm-button', text);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function announce(node, text) {
  node.textContent = text;
}

function pulseAnimation(node, from, to, duration = 260) {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  node.animate?.([{ transform: from, opacity: 0.58 }, { transform: to, opacity: 1 }], {
    duration,
    easing: 'cubic-bezier(.18,.78,.22,1)',
  });
}

const flipStages = [
  ['D',  '1010',   0, true,  false],
  ['D',  '11001',  0, false, false],
  ['T',  '10110',  1, true,  false],
  ['JK', '110100', 0, true,  false],
  ['SR', '011010', 1, true,  true],
  ['T',  '0100110',1, false, true],
  ['JK', '1001101',0, true,  true],
  ['SR', '0101101',1, false, true],
];

const flipTypes = {
  D: {
    pins: ['D'],
    hint: 'D copia el valor de su entrada a Q.',
    next: ([d]) => d,
  },
  T: {
    pins: ['T'],
    hint: 'T = 0 conserva Q. T = 1 cambia Q al valor opuesto.',
    next: ([t], q) => t ^ q,
  },
  JK: {
    pins: ['J', 'K'],
    hint: 'JK = 00 conserva, 10 enciende, 01 apaga y 11 invierte Q.',
    next: ([j, k], q) => j === k ? j ^ q : j,
  },
  SR: {
    pins: ['S', 'R'],
    hint: 'SR = 00 conserva, 10 enciende y 01 apaga. Evita 11, que indetermina Q.',
    next: ([s, r], q) => s === r ? (s ? null : q) : s,
  },
};

function playFlip({ mount, level, win, effect, setInstruction }) {
  const [type, pattern, initialQ, rising, halfClocks] = flipStages[level - 1];
  const { pins, hint, next } = flipTypes[type];
  const board = element('div', 'abm abm-flip');
  const stage = element('div', 'abm-transmitter');
  const chip = element('div', 'abm-chip');
  const lamp = element('div', 'abm-lamp');
  const strip = element('ol', 'abm-beats');
  const controls = element('div', 'abm-controls');
  const status = element('p', 'abm-status');
  const detail = element('details', 'abm-manual');
  const switches = pins.map((pin, index) => button(`${pin} · 0`, () => {
    inputs[index] ^= 1;
    draw();
  }));
  let inputs = pins.map(() => 0);
  let clock = 0;
  let beat = 0;
  let q = initialQ;
  let done = false;
  const beatTiles = [...pattern].map((bit) => {
    const tile = element('li', 'abm-bit', bit);
    strip.append(tile);
    return tile;
  });
  const clockButton = button('', clockStep, true);
  const reset = button('Reiniciar secuencia', () => {
    inputs = pins.map(() => 0);
    clock = 0;
    beat = 0;
    q = initialQ;
    done = false;
    draw();
    announce(status, 'Patrón listo. Configura la entrada para la primera luz.');
  });

  lamp.setAttribute('role', 'img');
  strip.setAttribute('aria-label', 'Patrón de luces por transmitir');
  status.setAttribute('role', 'status');
  detail.append(element('summary', '', `Reglas del ${type}`), element('p', '', hint));
  if (level === 1) detail.open = true;
  chip.append(
    element('span', 'abm-label', 'TRANSMISOR'),
    element('strong', '', `Flip-flop ${type}`),
    element('span', 'abm-label', rising ? '↑ Flanco de subida' : '↓ Flanco de bajada'),
    lamp,
  );
  stage.append(chip);
  controls.append(...switches, clockButton, reset);
  board.append(stage, element('p', 'abm-label abm-measure', 'SEÑAL POR TRANSMITIR'), strip, controls, status, detail);
  mount.append(board);
  setInstruction('Envía el patrón de luces en orden. Ajusta la entrada y pulsa el reloj para registrar cada luz.');
  draw();
  announce(status, 'Configura la entrada para la primera luz.');

  function draw() {
    lamp.dataset.on = String(q);
    const output = q === null ? 'X' : String(q);
    lamp.textContent = `Q ${output}`;
    lamp.setAttribute('aria-label', q === null ? 'Salida indeterminada' : `Salida Q igual a ${q}`);
    beatTiles.forEach((tile, index) => {
      tile.dataset.state = index < beat ? 'sent' : (index === beat ? 'current' : 'waiting');
      if (index === beat) tile.setAttribute('aria-current', 'step');
      else tile.removeAttribute('aria-current');
      tile.setAttribute('aria-label', `Pulso ${index + 1}: ${pattern[index]}${index < beat ? ', enviado' : ''}`);
    });
    switches.forEach((control, index) => {
      control.textContent = `${pins[index]} · ${inputs[index]}`;
      control.setAttribute('aria-pressed', Boolean(inputs[index]));
      control.disabled = done;
    });
    clockButton.textContent = halfClocks ? `CLK ${clock} · ${clock ? 'Bajar' : 'Subir'} reloj` : 'Dar pulso';
    clockButton.disabled = done;
    reset.disabled = done;
  }

  function clockStep() {
    if (done) return;
    if (halfClocks) {
      clock ^= 1;
      if ((clock === 1) !== rising) {
        draw();
        announce(status, `Este flanco conserva Q. ${rising ? 'Sube' : 'Baja'} el reloj en el siguiente paso para evaluar la entrada.`);
        return;
      }
    }
    q = next(inputs, q);
    const expected = Number(pattern[beat]);
    if (q === expected) {
      beat++;
      done = beat === pattern.length;
      effect('step');
      announce(status, done ? 'Patrón completo.' : `Pulso ${beat} enviado. Prepara la siguiente luz.`);
    } else {
      effect('miss');
      announce(status, q === null ? 'S y R activas a la vez. Usa 10 o 01 en el próximo flanco activo para recuperar Q.'
        : `La luz salió en ${q}. El próximo valor esperado es ${expected}. Ajusta la entrada y vuelve a pulsar.`);
    }
    draw();
    pulseAnimation(lamp, 'scale(.87)', 'scale(1)');
    if (done) win(`Transmitiste el patrón ${pattern} con un flip-flop ${type}.`);
  }
}

const railStages = [
  { initial: '000', cargo: '101', clock: 3 },
  { initial: '0000', cargo: '1100', clock: 4 },
  { initial: '1010', cargo: '0111', clock: 3 },
  { initial: '0000', cargo: '0010', clock: 6, countWidth: 3 },
  { initial: '01100', cargo: '01011', clock: 5, countWidth: 3, fixed: { 3: 0 } },
  { initial: '10011', cargo: '10101', clock: 7, countWidth: 2, fixed: { 4: 0, 5: 1 } },
  { initial: '101101', cargo: '011010', clock: 4, countWidth: 2, fixed: { 2: 1, 4: 0 } },
  { initial: '010101', cargo: '011010', clock: 8, countWidth: 3, fixed: { 2: 1, 4: 1, 7: 1 } },
];

function playRail({ mount, level, win, effect, setInstruction }) {
  const { initial, cargo, clock: limit, fixed = {}, countWidth = 4 } = railStages[level - 1];
  const board = element('div', 'abm abm-rail');
  const target = element('div', 'abm-readout');
  const meter = element('div', 'abm-meter');
  const track = element('div', 'abm-track');
  const controls = element('div', 'abm-controls');
  const status = element('p', 'abm-status');
  const detail = element('details', 'abm-manual');
  const undo = button('Deshacer pulso', undoStep);
  const reset = button('Reiniciar carga', resetLevel);
  const dispatchers = [0, 1].map((bit) => button(`Cargar ${bit} y pulsar`, () => move(bit), true));
  const feeder = button('', () => move(fixed[history.length + 1]), true);
  const train = [...initial].map((_, index) => {
    const slot = element('div', 'abm-slot');
    slot.append(element('span', 'abm-label', `Q${index}`));
    const wagon = element('span', 'abm-wagon');
    slot.append(wagon);
    track.append(slot);
    return wagon;
  });
  let current = initial;
  let history = [];
  let done = false;

  meter.setAttribute('aria-live', 'polite');
  status.setAttribute('role', 'status');
  target.append(element('span', 'abm-label', 'CARGA SOLICITADA'), element('strong', 'abm-target', cargo));
  const scriptedLoads = Object.entries(fixed);
  if (scriptedLoads.length) {
    const manifest = scriptedLoads.map(([tick, bit]) => `${tick} → ${bit}`).join(' · ');
    target.append(element('span', 'abm-manifest', `Cargador fijo (pulso → bit) · ${manifest}`));
  }
  detail.append(element('summary', '', 'Cómo funciona el registro'), element('p', '',
    `Cada flanco ascendente pone el bit de entrada en Q0, mueve los bits anteriores un vagón a la derecha y descarta el último. El contador de ${countWidth} bits vuelve a cero cada ${2 ** countWidth} pulsos.${scriptedLoads.length ? ' El cargador fijo introduce por su cuenta los bits indicados.' : ''}`
  ));
  controls.append(...dispatchers, feeder, undo, reset);
  board.append(target, meter, track, controls, status, detail);
  mount.append(board);
  setInstruction(`Carga los vagones para reproducir ${cargo} justo en el pulso ${limit}. El bit nuevo entra por la izquierda.`);
  draw();
  announce(status, level === 1 ? 'Para llenar los tres vagones, empieza por el último bit de la carga solicitada.' : 'Elige el primer bit de entrada.');

  function draw() {
    const focused = document.activeElement;
    const count = history.length;
    const counter = (count % (2 ** countWidth)).toString(2).padStart(countWidth, '0');
    const forcedBit = fixed[count + 1];
    meter.textContent = `Pulsos ${count} de ${limit} · Contador de ${countWidth} bits ${counter}`;
    train.forEach((wagon, index) => {
      wagon.textContent = current[index];
      wagon.dataset.bit = current[index];
    });
    dispatchers.forEach((control) => {
      control.hidden = forcedBit !== undefined;
      control.disabled = count >= limit || done;
    });
    if (forcedBit !== undefined) feeder.textContent = `Pulsar con carga fija ${forcedBit}`;
    feeder.hidden = forcedBit === undefined;
    undo.disabled = !count || done;
    reset.disabled = !count || done;
    if (done) return;
    if (count >= limit && dispatchers.includes(focused)) undo.focus();
    else if (forcedBit !== undefined && dispatchers.includes(focused)) feeder.focus();
    else if (forcedBit === undefined && focused === feeder) dispatchers[0].focus();
  }

  function move(bit) {
    if (history.length >= limit || done) return;
    history.push(current);
    current = String(bit) + current.slice(0, -1);
    const atEnd = history.length === limit;
    done = atEnd && current === cargo;
    draw();
    train.forEach((wagon) => pulseAnimation(wagon, 'translateX(-30%)', 'translateX(0)'));
    if (done) {
      announce(status, 'Carga entregada.');
      win(`Entregaste ${cargo} justo en el pulso ${limit}.`);
    } else if (atEnd) {
      effect('miss');
      announce(status, `Llegó ${current}. Deshaz pulsos para corregir el orden o reinicia el envío.`);
    } else {
      effect('step');
      announce(status, `Entró ${bit} en Q0. Quedan ${limit - history.length} pulsos.`);
    }
  }

  function undoStep() {
    if (done || history.length === 0) return;
    current = history.pop();
    draw();
    announce(status, 'Pulso deshecho.');
  }

  function resetLevel() {
    current = initial;
    history = [];
    done = false;
    draw();
    announce(status, 'Registro restaurado a la carga inicial.');
  }
}

export const memoryGames = [
  {
    id: 'pulso-faro',
    title: 'Pulso de faro',
    description: 'Domina el ritmo de una baliza y envía un mensaje de luz.',
    topic: 'Flip-flops D, T, JK y SR',
    icon: '◈',
    create: playFlip,
  },
  {
    id: 'tren-binario',
    title: 'Tren binario',
    description: 'Mueve la carga de vagón en vagón y entrégala en el pulso exacto.',
    topic: 'Registros de desplazamiento y conteo binario',
    icon: '▣',
    create: playRail,
  },
];
