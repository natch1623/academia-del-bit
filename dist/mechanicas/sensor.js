import {action, element, labelled, panel, select, setPressed} from "./mission-ui.js";

const cases = [
  [900,1000,2400,700,1000,1100,1600],
  [1100,1600,3000,900,1400,780,1200],
  [720,1000,2000,1000,1500,640,1000],
  [1300,1800,3600,1600,2400,1800,2500],
  [1350,1000,3500,1450,1100,1700,1200],
  [1850,1400,4500,2180,1600,1980,1500],
  [2450,1700,6000,2360,1800,2600,1900],
  [2750,1600,7000,3170,1900,2910,1700],
];

const explanations = [
  ["bits", "Aumentar los bits reduce el escalón de amplitud y elimina el alias."],
  ["rate", "La frecuencia de muestreo fija el límite de reconstrucción. Los bits cambian el escalón de amplitud."],
  ["both", "Si duplico los bits, también se duplica la frecuencia de muestreo."],
];
const headings = ["Predicción", "Laboratorio ADC", "Volver al inciso", "Variante sin pistas"];
const fmt = new Intl.NumberFormat("es-PA", {maximumFractionDigits:4});
const labels = ["#9c85de", "#ffce75", "#8cf4ed"];

export function alias(input, rate) {
  return input - Math.round(input / rate) * rate;
}

export function sensorScenario(level) {
  const [input, rate, fast, transferInput, transferRate, timedInput, timedRate] = cases[level - 1];
  return {original:{input,rate}, fast, transfer:{input:transferInput, rate:transferRate}, timed:{input:timedInput, rate:timedRate}};
}

function format(value) {
  return fmt.format(value);
}

function sample(input, time) {
  return .82 * Math.sin(2 * Math.PI * input * time);
}

export function quantize(volts, bits) {
  const levels = 2 ** bits;
  const code = Math.min(levels - 1, Math.max(0, Math.round((volts + 1) * levels / 2)));
  return -1 + 2 * code / levels;
}

function drawTrace(canvas, input, rate, bits, interval) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  const start = 22;
  const end = width - 14;
  const middle = height / 2 - 5;
  const extent = middle - 22;
  const x = time => start + time * (end - start) / interval;
  const y = value => middle - value * extent;
  for (let index = 0; index <= 6; index++) {
    const time = interval * index / 6;
    ctx.strokeStyle = "#3b3250";
    ctx.beginPath();
    ctx.moveTo(x(time), 12);
    ctx.lineTo(x(time), height - 23);
    ctx.stroke();
  }
  for (const value of [-1,-.5,0,.5,1]) {
    ctx.strokeStyle = value ? "#352b49" : "#685b7f";
    ctx.beginPath();
    ctx.moveTo(start, y(value));
    ctx.lineTo(end, y(value));
    ctx.stroke();
  }
  ctx.fillStyle = "#ddd2ed";
  ctx.font = "11px system-ui";
  ctx.fillText("V", 6, 16);
  ctx.fillText("0", start, height - 7);
  const timeLabel = `${format(interval * 1000)} ms`;
  ctx.fillText(timeLabel, end - ctx.measureText(timeLabel).width, height - 7);

  const folded = alias(input, rate);
  const drawLine = (frequency, color, weight, dash) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.setLineDash(dash);
    ctx.beginPath();
    for (let index = 0; index <= end - start; index++) {
      const time = interval * index / (end - start);
      if (index === 0) ctx.moveTo(x(time), y(sample(frequency, time)));
      else ctx.lineTo(x(time), y(sample(frequency, time)));
    }
    ctx.stroke();
  };
  drawLine(folded, labels[1], 2.7, []);
  drawLine(input, labels[0], 1.5, [5, 3]);
  ctx.setLineDash([]);
  ctx.fillStyle = labels[2];
  for (let index = 0; index <= Math.floor(rate * interval); index++) {
    const time = index / rate;
    ctx.beginPath();
    ctx.arc(x(time), y(quantize(sample(input, time), bits)), 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function game({mount, level, win, fail, effect, setInstruction, setGuideAvailable, mastered = false}) {
  const {original, fast, transfer, timed} = sensorScenario(level);
  const {body, output} = panel(mount, "sensor", "Práctica tipo Parcial 1 · Conversión A/D", "El sensor miente",
    "Predice qué leerá el sensor. Después aísla el problema y resuelve una variante sin el osciloscopio.");
  const meter = element("ol", "mx-stage-strip sensor-stages");
  const items = headings.map(text => element("li", "", text));
  const screen = element("div", "mx-inset sensor-screen");
  meter.append(...items);
  body.append(meter, screen);
  setInstruction("El rango se gana al resolver una variante nueva sin pistas. El cronómetro queda disponible después.");
  let disposeGraph;
  let timedStart;
  let won = mastered;
  let best = null;
  const recordKey = `academia-sensor-tiempo-${level}`;
  try { best = Number(localStorage.getItem(recordKey)) || null; } catch {}

  function show(index, children, allowGuide = index === 1) {
    if (disposeGraph) { disposeGraph(); disposeGraph = undefined; }
    setGuideAvailable?.(allowGuide);
    output.textContent = "";
    items.forEach((item, position) => {
      item.dataset.done = String(position < index);
      if (position === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    screen.replaceChildren(...children);
    const heading = screen.querySelector("h3");
    if (index !== 0 && heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  }

  function brief({input, rate}) {
    return element("p", "sensor-brief",
      `Un sensor recibe un tono de ${format(input)} Hz. El ADC ideal cubre de −1 a +1 V, usa 8 bits y toma ${format(rate)} muestras/s. Supón que no hay filtro antialias.`);
  }

  const returnToInciso = () => assessment(original, "Resuelve el inciso original", 2, () => {
    effect("step");
    assessment(transfer, "Resuelve una variante nueva", 3, complete);
  });

  function prediction() {
    const bits = select("Predicción al subir a 16 bits", [["amplitude", "El escalón de amplitud se hace menor"], ["rate", "Se toman más muestras por segundo"], ["neither", "No cambia ninguna resolución"]]);
    const aliasControl = select("Predicción sobre la frecuencia aparente", [["same", "Se mantiene"], ["fix", "Vuelve a la frecuencia original"], ["higher", "Se duplica"]]);
    const submit = action("Comprobar mi predicción", () => {
      if (!bits.value || !aliasControl.value) return fail("Elige una predicción en cada campo antes de abrir el laboratorio.");
      effect("step");
      const predicted = {bits:bits.value, apparent:aliasControl.value};
      if (predicted.bits === "amplitude" && predicted.apparent === "same") {
        const next = element("div", "actions");
        next.append(action("Resolver el inciso sin abrir el laboratorio", returnToInciso, "primary"),
          action("Explorar el laboratorio", () => lab(predicted)));
        show(0, [element("h3", "", "Predicción acertada"), brief(original),
          element("p", "sensor-question", "Puedes probar el inciso directamente o abrir el laboratorio con su demostración."),
          next]);
        next.querySelector("button").focus();
      } else {
        lab(predicted);
      }
    }, "primary");
    const actions = element("div", "actions");
    actions.append(submit);
    if (won) actions.append(action("Revancha con tiempo", startTimed));
    show(0, [
      element("h3", "", "Lee el inciso y predice"),
      brief(original),
      element("p", "mx-readout", "La demostración se abre en el laboratorio, después de tu predicción."),
      element("p", "sensor-question", "Si cambias de 8 a 16 bits y mantienes el muestreo, ¿qué pasará?"),
      labelled("Resolución de amplitud", bits),
      labelled("Frecuencia aparente", aliasControl),
      actions,
    ]);
  }

  function lab(predictionResult = null) {
    const seen = {bits:false, rate:false};
    const rateOptional = predictionResult?.apparent === "same" && predictionResult.bits !== "amplitude";
    let bits = 8;
    let rate = original.rate;
    const interval = Math.max(.006, Math.min(.02, 1.5 / Math.max(60, Math.abs(alias(original.input, rate)))));
    const stats = element("div", "sensor-stats");
    const canvas = element("canvas", "sensor-wave");
    canvas.setAttribute("role", "img");
    const legend = element("ul", "sensor-legend");
    ["Señal de entrada", "Tono aparente ideal", "Muestras cuantizadas"].forEach((text, index) => {
      const tag = element("li");
      const swatch = element("i");
      swatch.style.background = labels[index];
      tag.append(swatch, element("span", "", text));
      legend.append(tag);
    });
    const bitsLabel = element("div", "sensor-controls");
    const rateLabel = element("div", "sensor-controls");
    const controls = element("div", "sensor-lab-controls");
    const diagnosis = element("p", "sensor-outcome");
    diagnosis.setAttribute("role", "status");
    const observed = element("p", "mx-readout");
    const onward = action("Volver al inciso sin pistas", () => {
      effect("step");
      returnToInciso();
    }, "primary");
    const actions = element("div", "actions");
    actions.append(onward);
    const bitButtons = [8, 16].map(value => action(`${value} bits`, () => {
      bits = value;
      if (bits === 16 && rate === original.rate) seen.bits = true;
      reflect();
      effect("tick");
    }));
    const rateButtons = [original.rate, fast].map(value => action(`${format(value)} muestras/s`, () => {
      if (!seen.bits && value !== original.rate) return fail("Primero cambia a 16 bits y observa con el muestreo inicial.");
      rate = value;
      if (rate === fast) seen.rate = true;
      reflect();
      effect("step");
    }));
    bitsLabel.append(element("b", "", "Bits del ADC"), ...bitButtons);
    rateLabel.append(element("b", "", "Frecuencia de muestreo"), ...rateButtons);
    controls.append(bitsLabel, rateLabel);

    function reflect() {
      const folded = Math.abs(alias(original.input, rate));
      const step = 2 / 2 ** bits * 1000;
      bitButtons.forEach((button, index) => setPressed(button, bits === [8, 16][index]));
      rateButtons.forEach((button, index) => {
        setPressed(button, rate === [original.rate, fast][index]);
        button.disabled = index === 1 && !seen.bits;
      });
      const cards = [["Entrada", `${format(original.input)} Hz`], ["Frecuencia aparente", `${format(folded)} Hz`], ["Escalón ideal (1 LSB)", `${format(step)} mV`]];
      stats.replaceChildren(...cards.map(([label, value]) => {
        const card = element("div");
        card.append(element("span", "", label), element("strong", "", value));
        return card;
      }));
      canvas.setAttribute("aria-label", `Entrada de ${original.input} hercios, tono aparente de ${folded} hercios, muestreo de ${rate} muestras por segundo y ${bits} bits.`);
      if (!seen.bits) diagnosis.textContent = "Cambia a 16 bits con el muestreo inicial. Compara el escalón y el tono aparente.";
      else if (!seen.rate) {
        const predicted = predictionResult?.bits === "amplitude" && predictionResult?.apparent === "same";
        diagnosis.textContent = `${predictionResult ? (predicted ? "Tu predicción coincidió. " : "Contrasta el resultado con tu predicción. ") : ""}El escalón bajó de ${format(2000 / 256)} a ${format(2000 / 65536)} mV. El alias se mantuvo en ${format(Math.abs(alias(original.input, original.rate)))} Hz. ${rateOptional ? "Puedes volver al inciso o probar el muestreo rápido." : "Cambia ahora sólo el muestreo."}`;
      } else if (rate === fast) diagnosis.textContent = `Con ${format(fast)} muestras/s, Nyquist queda en ${format(fast / 2)} Hz. La entrada de ${format(original.input)} Hz queda dentro del intervalo y el tono aparente coincide con ella.`;
      else diagnosis.textContent = `Al regresar a ${format(original.rate)} muestras/s, reaparece el tono de ${format(folded)} Hz. La resolución de amplitud sigue dependiendo de los bits.`;
      observed.textContent = seen.rate ? "Cambios de resolución y muestreo comprobados." : seen.bits ? "Cambio de resolución comprobado." : "Comparación pendiente.";
      onward.disabled = !seen.bits || (!rateOptional && !seen.rate);
      drawTrace(canvas, original.input, rate, bits, interval);
    }

    show(1, [element("h3", "", "Aísla el problema"), controls, stats, canvas, legend, diagnosis, observed, actions]);
    const resize = new ResizeObserver(() => drawTrace(canvas, original.input, rate, bits, interval));
    resize.observe(canvas);
    disposeGraph = () => resize.disconnect();
    reflect();
  }

  function assessment(scenario, title, index, success, isTimed = false) {
    const frequency = element("input", "mx-input");
    const sampling = element("input", "mx-input");
    for (const field of [frequency, sampling]) {
      field.type = "number";
      field.inputMode = "numeric";
      field.min = "0";
      field.step = "1";
    }
    const reason = select("Justificación de tu respuesta", explanations);
    const form = element("form", "sensor-form");
    const submit = element("button", "primary", "Comprobar mi respuesta");
    submit.type = "submit";
    form.addEventListener("submit", event => {
      event.preventDefault();
      const expected = Math.abs(alias(scenario.input, scenario.rate));
      const reject = message => {
        if (isTimed) output.textContent = message;
        else fail(message);
      };
      if (frequency.value === "" || sampling.value === "" || !reason.value) return reject("Completa las tres respuestas.");
      const samplingValid = Number.isFinite(Number(sampling.value)) && Number(sampling.value) > 2 * scenario.input;
      if (Number(frequency.value) !== expected || !samplingValid || reason.value !== "rate") {
        const wrong = Number(frequency.value) !== expected ? frequency : !samplingValid ? sampling : reason;
        wrong.focus();
        return reject(isTimed ? "Todavía hay una respuesta por corregir." : "Todavía hay una respuesta por corregir. Vuelve a intentarlo o repite el laboratorio.");
      }
      success(expected);
    });
    form.append(labelled("¿Qué frecuencia aparente verías? (Hz)", frequency),
      labelled("¿Qué muestreo elegirías para recuperar el tono? (muestras/s)", sampling),
      labelled("¿Por qué funciona ese cambio?", reason), submit);
    const options = element("div", "actions");
    options.append(action(isTimed ? "Salir de la revancha" : "Volver al laboratorio", isTimed ? prediction : () => lab()));
    show(index, [element("h3", "", title), brief(scenario),
      element("p", "sensor-question", isTimed ? "Revancha opcional. El tiempo sólo cuenta al entregar las tres respuestas correctas." :
        "Responde sin la gráfica. Ganarás el rango después de resolver una variante nueva."),
      form, options]);
    if (index === 2) output.textContent = "Las mediciones del laboratorio ya no están visibles.";
  }

  function complete(expected) {
    won = true;
    show(4, [element("h3", "", "Diagnóstico transferido"),
      element("p", "sensor-brief", `En la variante nueva detectaste ${format(expected)} Hz y elegiste un muestreo que conserva el tono original. Ahora puedes probarte con tiempo.`),
      action("Revancha con tiempo", startTimed, "primary")], true);
    win("Rango ganado. Resolviste una variante nueva sin pistas.");
  }

  function startTimed() {
    timedStart = performance.now();
    assessment(timed, "Revancha con tiempo", 4, () => {
      const seconds = (performance.now() - timedStart) / 1000;
      if (best === null || seconds < best) {
        best = seconds;
        try { localStorage.setItem(recordKey, String(best)); } catch {}
      }
      show(4, [element("h3", "", "Revancha completada"),
        element("p", "sensor-brief", `Tiempo ${format(Math.round(seconds * 10) / 10)} s · Mejor ${format(Math.round(best * 10) / 10)} s`),
        action("Repetir con tiempo", startTimed, "primary")], true);
    }, true);
  }
  prediction();
  return () => { if (disposeGraph) disposeGraph(); };
}

export const sensorGames = [
  {id:"sensor-miente", title:"El sensor miente", description:"Haz una predicción, separa cuantización de aliasing y resuelve un inciso nuevo.", topic:"Práctica tipo Parcial 1 · ADC, resolución y muestreo", create:game},
];
