const flow = (boxes, active = boxes.length - 1) => ({type:"flow", boxes, active});
const bits = (value, title, names, motion = false) => ({type:"bits", value, title, names, motion});
const grid = (rows, columns, values, targets, fixed = false) => ({type:"grid", rows, columns, values, targets, fixed});
const wave = (configuration) => ({type:"wave", configuration});
const segment = (lit, code) => ({type:"segments", lit, code});
const gray = ["00", "01", "11", "10"];
const orbitValues = ["0","0","0","0","0","0","1","1"];
const forgeValues = ["0","0","1","1","0","0","1","1","0","0","0","0","0","0","0","0"];

export const guideVisuals = {
  bateria: [
    bits("0000", "Objetivo 14", ["8", "4", "2", "1"]),
    bits("1110", "Carga 8 + 4 + 2", ["8", "4", "2", "1"], true),
    bits("1110", "14 de 14 unidades", ["8", "4", "2", "1"]),
  ],
  reparacion: [
    flow([["Entradas","A=0  B=1"], ["Compuerta","?"], ["Objetivo","1"]], 0),
    flow([["Entradas","0  1"], ["AND","∧"], ["Prueba","0 ≠ 1"]], 1),
    flow([["Entradas","0  1"], ["OR","∨"], ["Prueba","1 = 1"]]),
  ],
  aduana: [
    bits("110", "Barreras bloqueadas", ["S1","S2","S3"], true),
    flow([["Código bajo","< 3"], ["Código medio","3–7"], ["Código alto","≥ 8"]], 1),
    flow([["Escáner","Código 5"], ["Clasificador","3 ≤ 5 < 8"], ["Buzón","Medio"]]),
  ],
  spectral: [
    {type:"channels", lit:[], title:"Canales de ΠM(3, 5)"},
    {type:"channels", lit:[3], title:"011 sintoniza el canal 3"},
    {type:"channels", lit:[3,5], title:"101 añade el canal 5"},
  ],
  orbit: [
    grid(gray, ["0","1"], orbitValues, []),
    grid(gray, ["0","1"], orbitValues, [6,7]),
    grid(gray, ["0","1"], orbitValues, [6,7], true),
  ],
  "forja-karnaugh": [
    grid(gray, gray, forgeValues, []),
    grid(gray, gray, forgeValues, [2,3,6,7]),
    {...grid(gray, gray, forgeValues, [2,3,6,7], true), result:"A=0 y C=1 en las cuatro celdas → A′C"},
  ],
  "cazador-unos": [
    bits("110", "Fila 6 · F=1", ["A","B","C"]),
    flow([["A=1","A"], ["B=1","B"], ["C=0","C′"]], 2),
    flow([["Fila","110"], ["Producto","A · B · C′"], ["Resultado","1"]]),
  ],
  "cazador-ceros": [
    bits("101", "Fila 5 · F=0", ["A","B","C"]),
    flow([["A=1","A′"], ["B=0","B"], ["C=1","C′"]], 2),
    flow([["Fila","101"], ["Suma","A′ + B + C′"], ["Resultado","0"]]),
  ],
  marquesina: [segment("", "0001"), segment("bc", "0001"), segment("bc", "1")],
  enrutador: [
    {type:"routing", source:2},
    {type:"routing", source:2, destination:3},
    {type:"routing", source:2, destination:3, dispatched:true},
  ],
  grua: [
    bits("101", "Entradas de la suma", ["A","B","Cin"]),
    bits("10", "Salida de la suma", ["Cout","S"], true),
    flow([["Carga A","1010"], ["Primera diferencia","1 > 0"], ["Carga B","1001"]], 1),
  ],
  "pulso-faro": [
    {type:"flip", input:"1", output:"0", clock:false},
    {type:"flip", input:"1", output:"0", clock:false, armed:true},
    {type:"flip", input:"1", output:"1", clock:true},
  ],
  "tren-binario": [
    {type:"train", cargo:"010", next:"1"},
    {type:"train", cargo:"101", next:"", motion:true},
    {type:"train", cargo:"010", next:"", motion:true},
  ],
  reloj: [
    wave({square:true, period:.02, duty:.6, limit:.064}),
    wave({square:true, period:.04, duty:.6, limit:.064}),
    wave({square:true, period:.04, duty:.6, limit:.064}),
  ],
  "torre-contadores": [
    bits("1011", "Estado inicial", ["Q₃","Q₂","Q₁","Q₀"]),
    flow([["Inicial","1011"], ["Flanco común","∧"], ["Estable","1100"]]),
    flow([["Inicial","1011"], ["Transitorio","1010"], ["Transitorio","1000"], ["Estable","1100"]]),
  ],
  "central-estados": [
    flow([["Estado","S0"], ["Entra","0"], ["Recuerda","S1"]]),
    flow([["Estado","S1"], ["Entra","0"], ["Permanece","S1"]]),
    flow([["Estado","S1"], ["Entra","1"], ["Detecta 01","Z=1"]]),
  ],
  "operacion-apagon": [
    {type:"truth", rows:[["00","0"],["01","0"],["10","1"],["11","1"]], marked:[2,3]},
    grid(["0","1"], ["0","1"], ["0","0","1","1"], [2,3], true),
    flow([["Selector","10"], ["MUX D2","1"], ["Flanco","Q=1"]]),
  ],
  "convoy-rescate": [
    bits("10111", "Paridad par · cuatro unos", ["Palabra","palabra","palabra","palabra","paridad"]),
    flow([["Carga","1011"], ["Suma 0010","1101"], ["Referencia","1100"]], 1),
    flow([["Transmisor único","1101"], ["Bus","1101"], ["Registro","Q=1101"]]),
  ],
  "taller-jk": [
    flow([["Estado actual","000"], ["Transición Q₂","0 → 1"], ["Siguiente","101"]], 1),
    {type:"jk-maps", state:"000", entries:[["J₂","1"],["K₂","X"]]},
    flow([["Ecuaciones","J y K"], ["Reloj común","∧"], ["Salidas","Q₂ Q₁ Q₀"]]),
  ],
  "sensor-miente": [
    wave({input:620, rate:800, resolution:8, limit:.012}),
    wave({input:620, rate:800, resolution:16, limit:.012}),
    wave({input:620, rate:1600, resolution:16, limit:.012}),
  ],
  tabla: [
    {type:"truth", rows:[["00","?"],["01","?"],["10","?"],["11","?"]], marked:[2]},
    {type:"truth", rows:[["00","?"],["01","?"],["10","0"],["11","?"]], marked:[2]},
    {type:"truth", rows:[["00","?"],["01","?"],["10","0"],["11","1"]], marked:[3]},
  ],
};

const classicalId = {compuertas:"reparacion", min:"cazador-unos", max:"cazador-ceros", flip:"pulso-faro"};

export function guideScene(id, step) {
  return guideVisuals[classicalId[id] ?? id]?.[step];
}

function block(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = String(text);
  return item;
}

function withPulse(container, active) {
  const track = block("span", "gv-wire");
  if (active) track.append(block("i", "gv-pulse"));
  container.append(track);
}

function flowScene(root, scene) {
  const line = block("div", "gv-flow");
  scene.boxes.forEach(([name,value], index) => {
    if (index > 0) withPulse(line, index <= scene.active);
    const node = block("div", "gv-box");
    node.dataset.active = String(index === scene.active);
    node.append(block("small", "", name), block("b", "", value));
    line.append(node);
  });
  root.append(line);
}

function bitTiles(value, names = []) {
  const row = block("div", "gv-bits");
  [...value].forEach((bit, index) => {
    const item = block("span", "gv-bit");
    item.dataset.on = String(bit === "1");
    item.style.animationDelay = `${index * 35}ms`;
    if (names[index]) item.append(block("small", "", names[index]));
    item.append(block("b", "", bit));
    row.append(item);
  });
  return row;
}

function bitsScene(root, {value, names, title, motion}) {
  root.append(block("p", "gv-label", title));
  const row = bitTiles(value, names);
  if (motion) row.classList.add("gv-change");
  root.append(row);
}

function gridScene(root, scene) {
  const board = block("div", "gv-grid");
  board.style.setProperty("--gv-cols", String(scene.columns.length));
  board.append(block("span", "gv-axis", scene.rows.length === 4 ? (scene.columns.length === 4 ? "AB/CD" : "AB/C") : "A/B"));
  scene.columns.forEach(value => board.append(block("span", "gv-axis", value)));
  scene.rows.forEach((row, y) => {
    board.append(block("span", "gv-axis", row));
    scene.columns.forEach((_, x) => {
      const index = y * scene.columns.length + x;
      const tile = block("span", "gv-cell", scene.values[index]);
      if (scene.targets.includes(index)) {
        tile.dataset.group = scene.fixed ? "fixed" : "select";
        tile.style.animationDelay = `${scene.targets.indexOf(index) * 48}ms`;
      }
      board.append(tile);
    });
  });
  root.append(board);
  if (scene.result) root.append(block("p", "gv-label", scene.result));
}

function jkMapsScene(root, scene) {
  const maps = block("div", "gv-jk-maps");
  for (const [name, value] of scene.entries) {
    const map = block("div", "gv-jk-map");
    map.append(block("p", "gv-label", name));
    gridScene(map, grid(gray, ["0","1"], [value,"–","–","–","–","–","–","–"], [0], true));
    map.querySelector(".gv-axis").textContent = "Q₂Q₁/Q₀";
    maps.append(map);
  }
  root.append(maps, block("p", "gv-label", `Estado actual ${scene.state} → misma celda en ambos mapas`));
}

function channelScene(root, scene) {
  root.append(block("p", "gv-label", scene.title));
  const line = block("div", "gv-channels");
  for (let index = 0; index < 8; index++) {
    const station = block("span", "gv-channel");
    station.dataset.on = String(scene.lit.includes(index));
    station.append(block("i"), block("b", "", index));
    line.append(station);
  }
  root.append(line);
}

function segmentScene(root, scene) {
  const display = block("div", "gv-digit");
  [..."abcdefg"].forEach((letter, index) => {
    const bar = block("span", `gv-segment gv-segment-${letter}`, letter);
    bar.dataset.on = String(scene.lit.includes(letter));
    bar.style.animationDelay = `${index * 55}ms`;
    display.append(bar);
  });
  root.append(block("p", "gv-label", scene.code === "1" ? "Dígito 1" : "BCD 0001"), display);
}

function routingScene(root, {source, destination, dispatched}) {
  const board = block("div", "gv-routing");
  const trace = block("div", "gv-common");
  trace.style.setProperty("--gv-source", String(source));
  trace.append(block("span", "gv-source-wire"));
  if (destination !== undefined) {
    trace.style.setProperty("--gv-destination", String(destination));
    trace.style.setProperty("--gv-first-port", String(Math.min(source, destination)));
    trace.style.setProperty("--gv-port-distance", String(Math.abs(source - destination)));
    trace.append(block("span", "gv-join-wire"), block("span", "gv-output-wire"));
  }
  if (dispatched) trace.append(block("span", "gv-route-pulse"));
  for (const [label, selection] of [["I",source], ["Y",destination]]) {
    const side = block("div", "gv-ports");
    for (let index = 0; index < 4; index++) {
      const port = block("span", "gv-port", label + index);
      port.dataset.active = String(selection === index);
      side.append(port);
    }
    if (label === "Y") board.append(trace);
    board.append(side);
  }
  root.append(board, block("p", "gv-label", "MUX → canal común → DEMUX"));
}

function flipScene(root, scene) {
  flowScene(root, flow([["Entrada T",scene.input], ["Tipo T","Memoria"], ["Salida Q",scene.output]], scene.clock ? 2 : scene.armed ? 1 : 0));
  const status = block("div", "gv-clock", scene.clock ? "↑ Flanco activo" : "Reloj en espera");
  status.dataset.clock = String(scene.clock);
  root.append(status);
}

function trainScene(root, scene) {
  if (scene.next) root.append(block("p", "gv-label", `Próxima carga ${scene.next}`));
  const row = bitTiles(scene.cargo);
  row.classList.add("gv-train");
  if (scene.motion) row.classList.add("gv-change");
  root.append(row);
}

function truthScene(root, scene) {
  const table = block("div", "gv-truth");
  table.append(block("b", "gv-axis", "A B"), block("b", "gv-axis", "F"));
  scene.rows.forEach(([input,value], index) => {
    for (const field of [input,value]) {
      const cell = block("span", "gv-cell", field);
      if (scene.marked.includes(index)) cell.dataset.group = "fixed";
      table.append(cell);
    }
  });
  root.append(table);
}

function waveScene(root, {configuration: data}) {
  const scope = block("div", "gv-scope");
  const canvas = block("canvas");
  canvas.width = 560;
  canvas.height = 190;
  scope.append(canvas, block("span", "gv-scan"));
  root.append(scope);
  const context = canvas.getContext("2d");
  if (!context) return;
  const size = {w:canvas.width, h:canvas.height};
  const x = time => 16 + (size.w - 32) * time / data.limit;
  const y = level => size.h / 2 - level * 72;
  context.strokeStyle = "#4b4163";
  for (let i = 0; i <= 8; i++) {
    const position = x(i * data.limit / 8);
    context.beginPath();
    context.moveTo(position, 8);
    context.lineTo(position, size.h - 8);
    context.stroke();
  }
  context.beginPath();
  context.moveTo(x(0), y(0));
  context.lineTo(x(data.limit), y(0));
  context.stroke();

  function trace(signal, color, dashed) {
    context.strokeStyle = color;
    context.lineWidth = dashed ? 2 : 3;
    context.setLineDash(dashed ? [6, 5] : []);
    context.beginPath();
    for (let point = 0; point <= size.w; point++) {
      const time = data.limit * point / size.w;
      if (point === 0) context.moveTo(x(time), y(signal(time)));
      else context.lineTo(x(time), y(signal(time)));
    }
    context.stroke();
    context.setLineDash([]);
  }

  if (data.square) {
    trace(time => (time % data.period) / data.period < data.duty ? .68 : -.52, "#ffd185", false);
    root.append(block("p", "gv-label", `Período ${data.period * 1000} ms · Nivel alto ${Math.round(data.period * data.duty * 1000)} ms`));
    return;
  }
  const step = 2 / 2 ** data.resolution;
  const input = time => .78 * Math.sin(2 * Math.PI * data.input * time);
  const folded = data.input - Math.round(data.input / data.rate) * data.rate;
  trace(time => .78 * Math.sin(2 * Math.PI * folded * time), "#ffd185", false);
  trace(input, "#b8a0ff", true);
  context.fillStyle = "#8cffe9";
  for (let tick = 0; tick <= data.rate * data.limit; tick++) {
    const time = tick / data.rate;
    const amplitude = Math.round(input(time) / step) * step;
    context.beginPath();
    context.arc(x(time), y(amplitude), 4, 0, 2 * Math.PI);
    context.fill();
  }
  const legend = block("div", "gv-legend");
  legend.append(
    block("span", "gv-legend-input", "Señal original"),
    block("span", "gv-legend-tone", "Tono aparente"),
    block("span", "gv-legend-samples", "● Muestras"),
    block("span", "", `Escalón ideal ${(step * 1000).toLocaleString("es-PA", {maximumSignificantDigits:3})} mV`),
  );
  root.append(legend);
}

const renderers = {
  flow:flowScene, bits:bitsScene, grid:gridScene, channels:channelScene, segments:segmentScene,
  routing:routingScene, flip:flipScene, train:trainScene, truth:truthScene, wave:waveScene,
  "jk-maps":jkMapsScene,
};

export function renderGuideScene(mount, id, step) {
  const scene = guideScene(id, step);
  mount.replaceChildren();
  if (!scene) return;
  const view = block("div", "gv-scene");
  view.dataset.visual = scene.type;
  mount.append(view);
  renderers[scene.type](view, scene);
}
