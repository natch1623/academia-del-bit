const stages = [
  { initial: [10, 22, 10], enabled: [1], targets: [[10, 68, 10]] },
  { initial: [10, 22, 10], enabled: [2], targets: [[10, 22, 1]] },
  { initial: [10, 22, 10], enabled: [0, 1], targets: [[47, 22, 10]] },
  { initial: [22, 47, 1], enabled: [0, 1], targets: [[10, 68, 1]] },
  { initial: [10, 68, 10], enabled: [2], targets: [[10, 68, .01], [10, 68, 10]] },
  { initial: [10, 22, 1], enabled: [0, 1, 2], targets: [[47, 47, .1], [22, 68, 1]] },
  { initial: [22, 47, 1], enabled: [0, 1, 2], targets: [[47, 100, .01], [10, 68, .1]] },
  { initial: [22, 47, 1], enabled: [0, 1, 2], targets: [[10, 68, .01], [47, 22, 10], [22, 100, .1]] },
];

const values = [
  { name: 'Rₐ', choices: [10, 22, 47], unit: 'kΩ' },
  { name: 'Rᵦ', choices: [10, 22, 47, 68, 100], unit: 'kΩ' },
  { name: 'C', choices: [.01, .1, 1, 10], unit: 'µF' },
];

const ns = 'http://www.w3.org/2000/svg';
const fmt = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function svgElement(tag, attributes) {
  const node = document.createElementNS(ns, tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  return node;
}

function signal([ra, rb, capacitance]) {
  // kΩ × µF gives milliseconds. The ideal thresholds are 1/3 and 2/3 Vcc.
  const high = Math.LN2 * (ra + rb) * capacitance;
  const low = Math.LN2 * rb * capacitance;
  const period = high + low;
  return { period, duty: high / period, frequency: 1000 / period };
}

function scopeTrace(row, plot, duration, y) {
  const top = y - 18;
  const bottom = y + 14;
  const width = 400;
  const stride = width * plot.period / duration;
  const highWidth = stride * plot.duty;
  const count = Math.ceil(width / stride);
  // Show the envelope when the current pulse is too narrow to resolve on this timebase.
  if (count > 70) {
    row.setAttribute('d', `M0 ${top}H400 M0 ${bottom}H400`);
    row.dataset.dense = 'true';
    return;
  }
  delete row.dataset.dense;
  let d = `M0 ${top}`;
  for (let index = 0; index < count; index++) {
    const next = Math.min(width, (index + 1) * stride);
    const falling = Math.min(width, index * stride + highWidth);
    d += `H${falling}V${bottom}H${next}V${top}`;
  }
  row.setAttribute('d', d);
}

function durationLabel(ms) {
  return ms >= 1000 ? `${fmt.format(ms / 1000)} s` : `${fmt.format(ms)} ms`;
}

function readout(wave) {
  return `${fmt.format(wave.frequency)} Hz · ${fmt.format(100 * wave.duty)} % encendida`;
}

function playClock({ mount, level = 1, win, effect, setInstruction }) {
  const { initial, enabled, targets } = stages[level - 1];
  const root = element('div', '', 'abc-clock');
  const score = element('p', '', 'abc-station');
  const rhythms = element('div', '', 'abc-rhythms');
  const visuals = [['Ritmo de la torre', 'target'], ['Tu señal', 'actual']].map(([text, kind]) => {
    const container = element('div', '', 'abc-label');
    const lamp = element('i', '', `abc-lamp abc-${kind}`);
    lamp.setAttribute('aria-hidden', 'true');
    const measure = element('strong');
    container.append(lamp, element('span', text), measure);
    rhythms.append(container);
    return { lamp, measure };
  });
  const [targetLight, playerLight] = visuals;
  const scope = svgElement('svg', { viewBox: '0 0 400 102', role: 'img' });
  const reference = svgElement('path', { class: 'abc-trace abc-reference' });
  const attempt = svgElement('path', { class: 'abc-trace abc-attempt' });
  scope.append(reference, attempt);
  const caption = element('figcaption');
  const figure = element('figure', '', 'abc-scope');
  figure.append(scope, caption);
  const bench = element('div', '', 'abc-bench');
  const status = element('p', '', 'abc-status');
  const explanation = element('details', '', 'abc-explanation');
  const send = element('button', 'Enviar señal', 'abc-send');
  let components = initial.slice();
  let station = 0;
  let completed = false;
  let animations = [];

  const selectors = values.map(({ name, choices, unit }, index) => {
    const label = element('label', '', 'abc-knob');
    const select = element('select');
    select.disabled = !enabled.includes(index);
    choices.forEach((value) => {
      const option = element('option', `${fmt.format(value)} ${unit}`);
      option.value = String(value);
      select.append(option);
    });
    label.append(element('span', name), select);
    select.addEventListener('change', () => {
      components[index] = Number(select.value);
      status.textContent = 'Acerca la onda verde a la dorada. Iguala el ritmo y el tiempo encendida.';
      effect('step');
      draw();
    });
    bench.append(label);
    return select;
  });

  send.type = 'button';
  send.addEventListener('click', transmit);
  status.setAttribute('role', 'status');
  explanation.append(element('summary', 'Qué hace el temporizador 555'), element('p',
    'Este modelo astable ideal produce pulsos por sí solo. Tiempo encendido ≈ 0,693(Rₐ + Rᵦ)C. Tiempo apagado ≈ 0,693 RᵦC. La frecuencia es 1 dividida entre la suma de ambos tiempos. El porcentaje encendido corresponde al ciclo de trabajo.'
  ));
  root.append(score, rhythms, figure, bench, send, status, explanation);
  mount.append(root);
  setInstruction('Cambia las piezas para igualar el destello de la torre. Envía la señal cuando las ondas coincidan.');
  status.textContent = level === 1 ? 'Prueba otro valor de Rᵦ y observa cómo cambia el ritmo.' : 'Cambia las piezas disponibles hasta igualar los dos ritmos.';
  draw();

  function stopAnimations() {
    animations.forEach((animation) => animation.cancel());
    animations = [];
  }

  function draw() {
    const desired = signal(targets[station]);
    const current = signal(components);
    const horizon = desired.period * 2;
    const cinematicTimebase = Math.max(1, 1050 / desired.period);
    score.textContent = `Faro ${station + 1} de ${targets.length}`;
    targetLight.measure.textContent = readout(desired);
    playerLight.measure.textContent = readout(current);
    scopeTrace(reference, desired, horizon, 28);
    scopeTrace(attempt, current, horizon, 76);
    scope.setAttribute('aria-label', `Dos señales en ${durationLabel(horizon)}. Objetivo ${readout(desired)}. Tu señal ${readout(current)}.`);
    caption.textContent = `Escala de las ondas · 0–${durationLabel(horizon)}. Destellos a velocidad de demostración.${attempt.dataset.dense ? ' Tu señal supera la resolución de esta escala.' : ''}`;
    selectors.forEach((select, index) => { select.value = String(components[index]); });
    stopAnimations();
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    visuals.forEach(({ lamp }, index) => {
      if (!lamp.animate) return;
      const wave = index === 0 ? desired : current;
      const duration = Math.max(740, Math.min(6500, wave.period * cinematicTimebase));
      animations.push(lamp.animate([
        { opacity: 1, offset: 0, easing: 'step-end' },
        { opacity: .16, offset: wave.duty, easing: 'step-end' },
        { opacity: .16, offset: 1 },
      ], { duration, iterations: Infinity }));
    });
  }

  function transmit() {
    if (completed) return;
    const desired = signal(targets[station]);
    const current = signal(components);
    const periodMatches = Math.abs(current.period / desired.period - 1) < .008;
    const dutyMatches = Math.abs(current.duty - desired.duty) < .008;
    if (!periodMatches || !dutyMatches) {
      effect('miss');
      status.textContent = !periodMatches
        ? (current.period > desired.period ? 'Tu señal va más lenta. Prueba un valor menor en una de las piezas disponibles.' : 'Tu señal va más rápida. Prueba un valor mayor en una de las piezas disponibles.')
        : (current.duty > desired.duty ? 'Tu luz pasa demasiado tiempo encendida. Baja Rₐ o sube Rᵦ.' : 'Tu luz permanece poco tiempo encendida. Sube Rₐ o baja Rᵦ.');
      return;
    }
    if (station === targets.length - 1) {
      completed = true;
      send.disabled = true;
      selectors.forEach((control) => { control.disabled = true; });
      status.textContent = '¡La torre recuperó su baliza!';
      win(targets.length === 1 ? 'Sincronizaste el faro con el temporizador 555.' : `Sincronizaste los ${targets.length} faros con el temporizador 555.`);
      return;
    }
    station++;
    effect('step');
    status.textContent = 'Faro sincronizado. La siguiente torre tiene su propio ritmo.';
    draw();
  }

  return stopAnimations;
}

export const clockGames = [{
  id: 'reloj',
  title: 'Ritmo de baliza',
  description: 'Iguala el parpadeo de los faros y recupera su señal.',
  topic: 'Temporizador 555 astable',
  icon: '≋',
  create: playClock,
}];
