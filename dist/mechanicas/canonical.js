import {action, digits, element, panel, setPressed} from "./mission-ui.js";

const layouts = [
  [2, [1, 2]],
  [2, [0, 1, 3]],
  [3, [1, 3, 6]],
  [3, [0, 2, 3, 5]],
  [4, [0, 2, 5, 7, 8, 12, 15]],
  [4, [0, 1, 3, 4, 5, 9, 11, 13]],
  [4, [1, 4, 5, 6, 9, 12, 13]],
  [4, [0, 2, 4, 7, 8, 11, 13, 14]],
];

function expression(row, width, max) {
  const literals = [...digits(row, width)].map((bit, index) => `ABCD`.charAt(index) + ((bit === "1") === max ? "′" : ""));
  return max ? `(${literals.join(" + ")})` : literals.join("");
}

function createCanonical(max) {
  return ({mount, level, win, fail, effect, setInstruction}) => {
    const [width, source] = layouts[level - 1];
    const count = 2 ** width;
    const active = max ? 0 : 1;
    const alternate = level >= 7;
    const formal = level >= 5 && level <= 6;
    const all = Array.from({length:count}, (_, index) => index);
    const target = all.filter(index => alternate ? !source.includes(index) : source.includes(index));
    const found = new Set();
    let progress = 0;
    let done = false;
    const symbol = max ? "ΠM" : "Σm";
    const opposite = max ? "Σm" : "ΠM";
    const polarity = max ? "un cero" : "un uno";
    const noun = max ? "maxitérmino" : "minitérmino";
    const title = max ? "Aísla las líneas en cero" : "Recupera las líneas en uno";
    const display = alternate ? `F = ${opposite}(${source.join(", ")})`
      : formal ? `F = ${symbol}(${source.join(", ")})` : `${width} entradas · ${count} filas`;
    const {body, output} = panel(mount, max ? "zero" : "one", display, title,
      alternate ? `Convierte a ${symbol}: conecta todas las filas que quedan fuera de la lista.`
        : formal ? `Conecta los índices de ${symbol} y después arma sus literales.`
          : `Conecta sólo las filas donde F valga ${active}.`);
    const grid = element("div", "mx-rows");
    const marker = element("p", "mx-readout");
    const bank = element("div", "mx-inset");
    const connect = action("Verificar conexiones", verifyRows, "primary");
    setInstruction(`Primero conecta las filas con ${polarity}. Después elige la polaridad de cada literal en los términos del circuito.`);

    for (const index of all) {
      const result = target.includes(index) ? active : 1 - active;
      const control = action("", () => {
        if (found.has(index)) found.delete(index);
        else found.add(index);
        setPressed(control, found.has(index));
        marker.textContent = `${found.size} filas conectadas`;
        effect("tick");
      }, "mx-channel");
      const bits = digits(index, width);
      control.setAttribute("aria-label", `Fila ${index}, ${bits}${!formal && !alternate ? `, F igual a ${result}` : ""}`);
      setPressed(control, false);
      control.append(element("span", "", `#${index}`), element("strong", "", bits), element("span", "mx-output", formal || alternate ? "?" : String(result)));
      grid.append(control);
    }
    marker.textContent = "0 filas conectadas";
    body.append(grid, marker, connect, bank);

    function verifyRows() {
      const missing = target.find(index => !found.has(index));
      const extra = [...found].find(index => !target.includes(index));
      if (extra !== undefined) return fail(`La fila ${extra} corresponde a F = ${1 - active}. Desconéctala.`);
      if (missing !== undefined) return fail(`Falta conectar la fila ${missing}.`);
      grid.querySelectorAll("button").forEach(button => { button.disabled = true; });
      connect.disabled = true;
      grid.hidden = true;
      connect.hidden = true;
      marker.textContent = `${symbol}(${target.join(", ")})`;
      output.textContent = "Conexiones verificadas. Arma los términos.";
      effect("step");
      drawTerm();
    }

    function drawTerm() {
      const index = target[progress];
      const values = Array(width).fill(null);
      const term = element("p", "mx-formula");
      const controls = element("div", "mx-literals");
      [..."ABCD".slice(0, width)].forEach((letter, column) => {
        const group = element("div", "mx-choice");
        const buttons = [false, true].map(negated => action(letter + (negated ? "′" : ""), () => {
          values[column] = negated;
          reflect();
          effect("tick");
        }));
        function reflect() {
          buttons.forEach((button, polarity) => setPressed(button, values[column] === Boolean(polarity)));
          term.textContent = values.map((value, pos) => value === null ? "□" : "ABCD"[pos] + (value ? "′" : "")).join(max ? " + " : "");
        }
        group.append(...buttons);
        controls.append(group);
        reflect();
      });
      const install = action("Instalar término", () => {
        if (done) return;
        if (values.some(value => value === null)) return fail("Elige la polaridad de todos los literales.");
        const firstError = [...digits(index, width)].findIndex((bit, column) => values[column] !== ((bit === "1") === max));
        if (firstError >= 0) {
          const letter = "ABCD"[firstError];
          return fail(`${letter} tiene la polaridad contraria para la fila ${index}. Este término debe valer ${active} en esa fila.`);
        }
        progress++;
        if (progress < target.length) {
          output.textContent = `${noun} de la fila ${index} instalado.`;
          effect("step");
          drawTerm();
          bank.querySelector("button")?.focus();
          return;
        }
        done = true;
        const full = target.map(row => expression(row, width, max)).join(max ? " · " : " + ");
        bank.replaceChildren(element("p", "mx-readout", display), element("p", "mx-formula mx-wrap-formula", `F = ${full}`));
        output.textContent = "Todos los términos pasaron la verificación.";
        win(`Circuito restaurado: ${symbol}(${target.join(", ")}).`);
      }, "primary");
      bank.replaceChildren(element("h3", "", `Arma el ${noun} de #${index}`), element("p", "mx-readout", `${digits(index, width)} · ${progress + 1}/${target.length}`), term, controls, install);
    }
  };
}

export const canonicalGames = [
  {id:"cazador-unos", title:"Cazador de unos", description:"Energiza filas y construye los productos que encienden el circuito.", topic:"Minitérminos, Σm y suma de productos", create:createCanonical(false)},
  {id:"cazador-ceros", title:"Cazador de ceros", description:"Aísla líneas apagadas y ajusta la polaridad de cada bloque.", topic:"Maxitérminos, ΠM y producto de sumas", create:createCanonical(true)},
];
