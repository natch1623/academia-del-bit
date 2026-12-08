const stages = [
  { type: 'half', rounds: [[0, 1], [1, 1]] },
  { type: 'half', rounds: [[1, 0], [0, 0], [1, 1]] },
  { type: 'full', rounds: [[1, 0, 1], [0, 1, 0], [1, 1, 1]] },
  { type: 'full', rounds: [[1, 1, 0], [0, 0, 1], [1, 1, 1], [1, 0, 1]] },
  { type: 'compare', bits: 1, rounds: [[0, 1], [1, 1], [1, 0]] },
  { type: 'compare', bits: 2, rounds: [[2, 1], [3, 3], [1, 3]] },
  { type: 'compare', bits: 3, rounds: [[5, 6], [6, 5], [3, 3], [3, 4]] },
  { type: 'compare', bits: 4, rounds: [[7, 8], [12, 11], [9, 9], [14, 13], [10, 11]] },
];

const relations = [
  {value: '>', text: 'A pesa más', label: 'A mayor que B'},
  {value: '=', text: 'Equilibrar', label: 'A igual a B'},
  {value: '<', text: 'B pesa más', label: 'A menor que B'},
];

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function action(label, onClick, className = 'ga-button') {
  const button = element('button', className, label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function create({ mount, level = 1, win, effect, setInstruction }) {
  const stage = stages[level - 1];
  const comparing = stage.type === 'compare';
  const half = stage.type === 'half';
  const mode = comparing ? `Comparador de ${stage.bits} ${stage.bits === 1 ? 'bit' : 'bits'}` : half ? 'Semisumador' : 'Sumador completo';
  const bins = ['S', 'Cout'];
  const outputBits = [0, 0];
  let selection = '';
  let round = 0;
  let finished = false;
  let delivered = false;

  setInstruction?.(comparing ? 'Lee las dos cargas binarias. Envía la grúa hacia la de mayor magnitud o estabilízala si se equilibran.' : 'Recoge las cargas y activa las salidas de uno y de dos para despachar el total.');

  const root = element('section', 'ga');
  const scene = element('div', 'ga-scene');
  const header = element('div', 'ga-work-order');
  const rounds = element('span', 'ga-rounds');
  header.append(element('strong', 'ga-mode', mode), rounds);
  const rail = element('div', 'ga-rail');
  const trolley = element('span', 'ga-trolley');
  const hook = element('span', 'ga-hook');
  rail.setAttribute('aria-hidden', 'true');
  trolley.append(hook);
  rail.append(trolley);
  const docks = element('div', 'ga-docks');
  scene.append(header, rail, docks);

  const console = element('div', 'ga-console');
  const options = element('div', 'ga-options');
  const outgoing = element('div', 'ga-outgoing');
  const outgoingTitle = element('span', '', 'Bandeja de salida');
  const outgoingLoad = element('div', 'ga-pallet');
  const outgoingCrates = [2, 1].map((weight) => element('span', 'ga-box', String(weight)));
  outgoingLoad.setAttribute('aria-hidden', 'true');
  outgoingLoad.append(...outgoingCrates);
  outgoing.append(outgoingTitle, outgoingLoad);
  const choices = comparing ? relations.map(({text, label, value}) => {
    const choice = action(text, () => { selection = value; update(); effect?.('tap'); });
    choice.setAttribute('aria-label', label);
    options.append(choice);
    return choice;
  }) : bins.map((name, index) => {
    const choice = action('', () => { outputBits[index] ^= 1; update(); effect?.('tap'); });
    options.append(choice);
    return choice;
  });
  const submit = action('', submitLoad, 'ga-button ga-submit');
  const result = element('p', 'ga-result');
  result.setAttribute('role', 'status');
  const hint = element('details', 'ga-hint');
  hint.append(element('summary', '', 'Regla en el taller'));
  if (comparing) {
    hint.append(element('p', '', 'Empieza por el bit de mayor peso. La primera diferencia decide qué carga es mayor. Si coinciden todos, las cargas son iguales.'));
  } else {
    hint.append(element('p', '', half ? 'El semisumador agrega A y B. S representa una unidad y Cout representa dos. Las salidas se leen en orden Cout, S.' : 'Incluye el acarreo entrante Cin junto con A y B. S representa una unidad y Cout representa dos. Las salidas se leen en orden Cout, S.'));
  }
  if (!comparing) console.append(outgoing);
  console.append(options, submit, result, hint);
  root.append(scene, console);
  mount.replaceChildren(root);

  function renderDocks() {
    const values = stage.rounds[round];
    const names = ['A', 'B', 'Cin'];
    const loads = values.map((cargo, index) => {
      const text = cargo.toString(2).padStart(stage.bits || 1, '0');
      const dock = element('div', 'ga-dock');
      const pallet = element('div', 'ga-pallet');
      pallet.setAttribute('aria-hidden', 'true');
      for (const bit of text) {
        const box = element('span', 'ga-box', bit);
        box.dataset.bit = bit;
        pallet.append(box);
      }
      const ol = element('span', 'ga-order', `${names[index]} = ${text}`);
      dock.append(ol, pallet);
      return dock;
    });
    docks.replaceChildren(...loads);
    rounds.textContent = `Carga ${round + 1} de ${stage.rounds.length}`;
  }

  function update() {
    for (const [index, choice] of choices.entries()) {
      const pressed = comparing ? selection === relations[index].value : Boolean(outputBits[index]);
      if (!comparing) {
        choice.textContent = `${bins[index]} · ${outputBits[index]}`;
        choice.setAttribute('aria-label', `${index === 0 ? 'S, una unidad' : 'Acarreo Cout, dos unidades'}: ${outputBits[index]}`);
      }
      choice.setAttribute('aria-pressed', pressed);
      choice.disabled = delivered || finished;
    }
    if (!comparing) {
      const activeLoad = outputBits[0] + 2 * outputBits[1];
      outgoingTitle.textContent = `Bandeja de salida · ${activeLoad} ${activeLoad === 1 ? 'unidad' : 'unidades'}`;
      for (const [index, crate] of outgoingCrates.entries()) crate.dataset.bit = outputBits[1 - index];
    }
    const travel = {'>': 'left', '=': 'center', '<': 'right'};
    scene.dataset.lift = comparing ? travel[selection] || 'center' : delivered ? 'right' : 'center';
    scene.dataset.delivered = delivered;
    submit.textContent = delivered ? 'Siguiente carga' : comparing ? 'Mover carga' : 'Despachar carga';
    submit.disabled = finished || (comparing && selection === '' && !delivered);
  }

  function submitLoad() {
    if (finished) return;
    if (delivered) {
      round++;
      delivered = false;
      selection = '';
      outputBits.fill(0);
      renderDocks();
      result.textContent = 'La siguiente carga está en el muelle.';
      update();
      return;
    }
    const [a, b, carry = 0] = stage.rounds[round];
    const total = a + b + carry;
    const relation = a === b ? '=' : a > b ? '>' : '<';
    const load = outputBits[0] + 2 * outputBits[1];
    if (comparing ? selection !== relation : load !== total) {
      result.textContent = comparing ? 'La grúa quedó mal orientada. Revisa el primer bit distinto de izquierda a derecha.' : `El manifiesto lleva ${load}. Revisa las cargas de entrada y el peso de cada salida.`;
      return;
    }
    const resolution = comparing ? `${a.toString(2)} ${relation} ${b.toString(2)} en binario.` : `S = ${outputBits[0]} y Cout = ${outputBits[1]}. Carga total: ${total}.`;
    result.textContent = `Carga entregada. ${resolution}`;
    delivered = true;
    finished = round + 1 === stage.rounds.length;
    update();
    if (finished) win?.(`${mode} calibrado. Entregaste las ${stage.rounds.length} cargas.`);
    else effect?.('tap');
  }

  renderDocks();
  result.textContent = 'La primera carga está en el muelle.';
  update();
}

export const adderGames = [{
  id: 'grua',
  title: 'Grúa de carga',
  description: 'Despacha contenedores, mueve el acarreo y compara cargamentos binarios.',
  topic: 'Semisumador, sumador completo y comparador digital',
  icon: '▰',
  create,
}];
