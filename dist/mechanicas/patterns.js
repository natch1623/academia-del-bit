const variables = ['A', 'B', 'C', 'D'];
const gray = [['0', '1'], ['00', '01', '11', '10']];

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function button(text, handler, className = 'pa-control') {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', handler);
  return node;
}

function liveStatus() {
  const node = element('p', 'pa-status');
  node.role = 'status';
  return node;
}

const transmissions = [
  { bits: 2, mode: 'sum', addresses: [1, 2] },
  { bits: 2, mode: 'product', addresses: [0, 3] },
  { bits: 3, mode: 'sum', addresses: [1, 4, 5, 7] },
  { bits: 3, mode: 'product', addresses: [0, 2, 3, 6] },
  { bits: 4, mode: 'sum', addresses: [2, 3, 6, 7, 10, 14] },
  { bits: 4, mode: 'product', addresses: [0, 1, 4, 5, 11, 12, 13] },
  { bits: 4, mode: 'sum', addresses: [0, 4, 6, 7, 8, 11, 13, 15] },
  { bits: 4, mode: 'product', addresses: [0, 2, 5, 6, 7, 9, 11, 14] },
];

function term(code, sum) {
  const parts = [...code].map((value, index) => {
    const negated = sum ? value === '0' : value === '1';
    return variables[index] + (negated ? '′' : '');
  });
  return sum ? parts.join('') : `(${parts.join(' + ')})`;
}

function createSpectral({ mount, level = 1, win, effect, setInstruction }) {
  const { bits, mode, addresses } = transmissions[level - 1];
  const sum = mode === 'sum';
  const target = new Set(addresses);
  const binary = (address) => address.toString(2).padStart(bits, '0');
  const count = 2 ** bits;
  const selectionBits = Array(bits).fill(0);
  const placed = new Set();
  const history = [];
  let finished = false;

  setInstruction?.('Sintoniza las coordenadas binarias, marca cada canal de la transmisión y deja los demás intactos.');
  const root = element('section', 'pa pa-spectral');
  const play = element('div', 'pa-spectral-play');
  const spectrum = element('div', 'pa-spectrum');
  const channels = Array.from({ length: count }, (_, address) => {
    const channel = button(String(address), () => tune(address), 'pa-channel');
    const lamp = element('span', 'pa-led');
    lamp.setAttribute('aria-hidden', 'true');
    channel.prepend(lamp);
    spectrum.append(channel);
    return channel;
  });
  const controls = element('div', 'pa-console');
  const bitsRow = element('div', 'pa-switches');
  const switches = selectionBits.map((_, index) => {
    const toggle = button('', () => { selectionBits[index] ^= 1; update(); }, 'pa-switch');
    bitsRow.append(toggle);
    return toggle;
  });
  const readout = element('p', 'pa-readout');
  const actions = element('div', 'pa-actions');
  const transmit = button('', pulse, 'pa-primary');
  const undo = button('Deshacer', () => {
    const address = history.pop();
    if (address === undefined) return;
    toggle(address);
    status.textContent = 'Pulso deshecho.';
    update();
  });
  actions.append(transmit, undo);
  const status = liveStatus();
  controls.append(bitsRow, readout, actions, status);
  play.append(spectrum, controls);

  const brief = element('div', 'pa-brief');
  const notation = element('strong', 'pa-code', `F = ${sum ? 'Σm' : 'ΠM'}(${addresses.join(', ')})`);
  const rule = element('span', 'pa-rule', sum ? 'Marca las filas donde F vale 1.' : 'Marca las filas donde F vale 0.');
  const helper = element('details', 'pa-hint');
  helper.append(element('summary', '', 'Cómo se lee la transmisión'));
  const sample = addresses[0];
  const code = binary(sample);
  helper.append(element('p', '', `Cada canal representa una fila de la tabla de verdad. El canal ${sample} corresponde a ${code} y su ${sum ? 'mintérmino' : 'maxtérmino'} es ${term(code, sum)}.`));
  brief.append(notation, rule, helper);
  root.append(brief, play);
  mount.replaceChildren(root);
  status.textContent = `Canales de la transmisión: ${target.size}.`;

  function selectedAddress() {
    return Number.parseInt(selectionBits.join(''), 2);
  }

  function tune(address) {
    for (const [index, bit] of [...binary(address)].entries()) selectionBits[index] = Number(bit);
    update();
    effect?.('tap');
  }

  function toggle(address) {
    if (placed.has(address)) placed.delete(address);
    else placed.add(address);
  }

  function update() {
    const selected = selectedAddress();
    const output = placed.has(selected) === sum ? 1 : 0;
    for (const [index, item] of switches.entries()) {
      item.textContent = `${variables[index]}  ${selectionBits[index]}`;
      item.setAttribute('aria-pressed', Boolean(selectionBits[index]));
    }
    for (const [address, channel] of channels.entries()) {
      const marked = placed.has(address);
      const value = marked === sum ? 1 : 0;
      channel.dataset.selected = address === selected;
      channel.dataset.marked = marked;
      channel.dataset.high = Boolean(value);
      channel.setAttribute('aria-label', `Canal ${address}, ${binary(address)}, salida ${value}${marked ? ', marcado' : ''}`);
      if (address === selected) channel.setAttribute('aria-current', 'true');
      else channel.removeAttribute('aria-current');
    }
    readout.textContent = `${selectionBits.join('')} → canal ${selected} · F = ${output}`;
    transmit.textContent = placed.has(selected) ? 'Retirar pulso' : 'Enviar pulso';
    transmit.disabled = finished;
    undo.disabled = finished || !history.length;
  }

  function pulse() {
    if (finished) return;
    const address = selectedAddress();
    toggle(address);
    history.push(address);
    update();
    channels[address].classList.remove('pa-fired');
    channels[address].offsetWidth;
    channels[address].classList.add('pa-fired');
    effect?.('tap');
    const matched = addresses.filter((item) => placed.has(item)).length;
    const extra = placed.size - matched;
    status.textContent = `${matched} de ${target.size} canales sincronizados${extra ? ` · ${extra} fuera de señal` : ''}.`;
    if (matched === target.size && extra === 0) {
      finished = true;
      update();
      win?.(`Transmisión recuperada. Marcaste exactamente las filas donde F vale ${sum ? '1' : '0'}.`);
    }
  }

  update();
}

// Coordinates are in visual Gray order. Patterns include wraps, overlaps and don’t-cares.
const maps = [
  { rows: 2, cols: 2, cells: '1100' },
  { rows: 2, cols: 2, cells: '1011' },
  { rows: 2, cols: 4, cells: '10011001' },
  { rows: 2, cols: 4, cells: '11101000' },
  { rows: 4, cols: 4, cells: '1001111001101001' },
  { rows: 4, cols: 4, cells: '10010110X110100X' },
  { rows: 4, cols: 4, cells: '1101X11000101011' },
  { rows: 4, cols: 4, cells: '1101101100X01101' },
];

const sizes = [1, 2, 4];

function footprint(rows, cols, row, col, width, height) {
  return Array.from({ length: width * height }, (_, index) => {
    const wrappedRow = (row + Math.floor(index / width)) % rows;
    const wrappedCol = (col + index % width) % cols;
    return wrappedRow * cols + wrappedCol;
  });
}

function minimumGroups(rows, cols, cells) {
  const targets = [...cells].reduce((mask, value, index) => value === '1' ? mask | (1 << index) : mask, 0);
  const placements = new Set();
  for (const height of sizes.filter((value) => value <= rows)) {
    for (const width of sizes.filter((value) => value <= cols)) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const zone = footprint(rows, cols, row, col, width, height);
          if (zone.some((index) => cells[index] === '0')) continue;
          const covered = zone.reduce((mask, index) => mask | (1 << index), 0) & targets;
          if (covered) placements.add(covered);
        }
      }
    }
  }
  const maximal = [...placements].filter((a) => ![...placements].some((b) => a !== b && (a & b) === a));
  const memo = new Map([[0, 0]]);
  function steps(uncovered) {
    if (memo.has(uncovered)) return memo.get(uncovered);
    const anchor = uncovered & -uncovered;
    const count = 1 + Math.min(...maximal.filter((mask) => mask & anchor).map((mask) => steps(uncovered & ~mask)));
    memo.set(uncovered, count);
    return count;
  }
  return steps(targets);
}

function createOrbit({ mount, level = 1, win, effect, setInstruction }) {
  const { rows, cols, cells } = maps[level - 1];
  const rowsCode = gray[rows / 2 - 1];
  const colsCode = gray[cols / 2 - 1];
  const rowVariables = variables.slice(0, rowsCode[0].length).join('');
  const colVariables = variables.slice(rowsCode[0].length, rowsCode[0].length + colsCode[0].length).join('');
  const budget = minimumGroups(rows, cols, cells);
  const groups = [];
  let x = 0;
  let y = 0;
  let width = cols > rows ? cols : 2;
  let height = 1;
  let finished = false;

  setInstruction?.('Desplaza una plantilla rectangular y cubre todos los 1 con el menor número de grupos. Los bordes se tocan.');
  const root = element('section', 'pa pa-orbit');
  const boardArea = element('div', 'pa-orbit-area');
  const board = element('div', 'pa-orbit-board');
  board.style.setProperty('--pa-cols', cols);
  const locator = element('span', 'pa-axis pa-axis-corner', `${rowVariables} / ${colVariables}`);
  board.append(locator, ...colsCode.map((code) => element('span', 'pa-axis', code)));
  const slots = [];
  for (const [row, rowCode] of rowsCode.entries()) {
    board.append(element('span', 'pa-axis', rowCode));
    for (const [col, colCode] of colsCode.entries()) {
      const index = row * cols + col;
      const item = button(cells[index], () => { x = col; y = row; update(); }, 'pa-orbit-slot');
      item.dataset.value = cells[index];
      item.setAttribute('aria-label', `${rowVariables} ${rowCode}, ${colVariables} ${colCode}, ${cells[index] === 'X' ? 'indiferente' : cells[index]}`);
      slots.push(item);
      board.append(item);
    }
  }
  const legend = element('span', 'pa-orbit-legend', '1 Señal · 0 Bloqueo · X Indiferente');
  boardArea.append(board, legend);
  const sidebar = element('div', 'pa-console');
  const budgetLine = element('strong', 'pa-code');
  const dimensions = element('div', 'pa-shapes');
  const dimensionButtons = [];
  for (const h of sizes.filter((size) => size <= rows)) {
    for (const w of sizes.filter((size) => size <= cols)) {
      const item = button(`${w} × ${h}`, () => { width = w; height = h; update(); }, 'pa-shape');
      item.setAttribute('aria-label', `Plantilla de ${w} de ancho por ${h} de alto`);
      dimensionButtons.push({ item, w, h });
      dimensions.append(item);
    }
  }
  const nudge = element('div', 'pa-nudge');
  for (const [symbol, direction, dx, dy] of [['←', 'izquierda', -1, 0], ['↑', 'arriba', 0, -1], ['↓', 'abajo', 0, 1], ['→', 'derecha', 1, 0]]) {
    const item = button(symbol, () => {
      x = (x + dx + cols) % cols;
      y = (y + dy + rows) % rows;
      update();
    });
    item.setAttribute('aria-label', `Mover plantilla ${direction}`);
    nudge.append(item);
  }
  const actions = element('div', 'pa-actions');
  const place = button('Fijar grupo', lock, 'pa-primary');
  const undo = button('Retirar grupo', () => {
    groups.pop();
    update();
    status.textContent = 'Último grupo retirado.';
  });
  actions.append(place, undo);
  const status = liveStatus();
  sidebar.append(budgetLine, dimensions, nudge, actions, status);
  const helper = element('details', 'pa-hint');
  helper.append(element('summary', '', 'Reglas de la órbita'), element('p', '', 'Los encabezados están en código Gray. Una plantilla puede cruzar de izquierda a derecha o de arriba abajo. Puedes solapar grupos y sumar una X si ayuda. Un 0 bloquea el grupo.'));
  root.append(boardArea, sidebar, helper);
  mount.replaceChildren(root);

  function preview() {
    return footprint(rows, cols, y, x, width, height);
  }

  function update() {
    const zone = preview();
    const blocked = zone.some((index) => cells[index] === '0');
    const crossedEdge = x + width > cols || y + height > rows;
    for (const [index, item] of slots.entries()) {
      const previewed = zone.includes(index);
      const groupIndex = groups.findIndex((group) => group.includes(index));
      item.dataset.preview = previewed ? blocked ? 'blocked' : 'valid' : 'none';
      item.dataset.group = groupIndex;
      item.dataset.anchor = index === y * cols + x;
      item.dataset.wrap = previewed && crossedEdge;
      item.setAttribute('aria-pressed', groupIndex >= 0);
    }
    for (const { item, w, h } of dimensionButtons) item.setAttribute('aria-pressed', width === w && height === h);
    const uncovered = [...cells].filter((value, index) => value === '1' && !groups.some((group) => group.includes(index))).length;
    budgetLine.textContent = `${groups.length} / ${budget} grupos · ${uncovered} luces por cubrir`;
    place.disabled = finished || groups.length >= budget;
    undo.disabled = finished || groups.length === 0;
    return uncovered;
  }

  function productTerm(zone) {
    const codes = zone.map((index) => rowsCode[Math.floor(index / cols)] + colsCode[index % cols]);
    return [...codes[0]].map((bit, index) => {
      if (!codes.every((code) => code[index] === bit)) return '';
      return variables[index] + (bit === '0' ? '′' : '');
    }).join('') || '1';
  }

  function lock() {
    const zone = preview();
    if (zone.some((index) => cells[index] === '0')) {
      status.textContent = 'La plantilla cubre un cero. Cambia la forma o mueve el origen.';
      return;
    }
    if (!zone.some((index) => cells[index] === '1' && !groups.some((group) => group.includes(index)))) {
      status.textContent = 'El grupo debe sumar al menos un 1 que siga libre.';
      return;
    }
    groups.push(zone);
    effect?.('tap');
    const uncovered = update();
    if (uncovered === 0) {
      finished = true;
      update();
      const expression = groups.map(productTerm).join(' + ');
      status.textContent = `Mapa resuelto. F = ${expression}.`;
      win?.(`Órbita estable. Agrupaste todas las señales. F = ${expression}.`);
    } else {
      status.textContent = groups.length >= budget ? 'Quedan luces sin cubrir. Retira un grupo y prueba otra combinación.' : `Grupo fijado. Término ${productTerm(zone)}.`;
    }
  }

  update();
}

export const patternGames = [
  { id: 'spectral', title: 'Radio Espectral', description: 'Sintoniza coordenadas binarias y reconstruye una transmisión pulso a pulso.', topic: 'Tablas de verdad, mintérminos y maxtérminos', icon: '◈', create: createSpectral },
  { id: 'orbit', title: 'Órbita de Karnaugh', description: 'Mueve escudos por un tablero que conecta sus bordes y estabiliza todas sus luces.', topic: 'Mapas de Karnaugh y código Gray', icon: '◉', create: createOrbit },
];
