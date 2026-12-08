const tokens = [
  { name: "Luna", icon: "☽", mm: 12, mv: 180, color: "#92e8ff" },
  { name: "Nova", icon: "✦", mm: 20, mv: 500, color: "#ffda7e" },
  { name: "Eclipse", icon: "◉", mm: 28, mv: 820, color: "#eeaaff" },
];
const batches = [
  [0, 1, 2], [2, 1, 0, 1], [1, 0, 2, 2], [2, 0, 1, 0, 2],
  [0, 1, 2], [2, 0, 1, 0], [1, 2, 0, 1, 2], [2, 0, 1, 2, 1, 0],
];

function aduana({ mount, level, win, effect, setInstruction }) {
  const useAdc = level >= 5;
  const bitCount = level < 7 ? 3 : 4;
  const scale = 2 ** bitCount;
  const reference = 1000;
  const quantize = mv => Math.min(scale - 1, Math.max(0, Math.floor(mv * scale / reference)));
  const perturbation = [0, -20, 25, -15, 10, -30];
  const batch = batches[level - 1];
  const beams = [10, 16, 24];
  let step = 0;
  let completed = false;
  let lowLimit = 1;
  let highLimit = scale - 1;
  let motion;

  setInstruction(useAdc
    ? "Ajusta los límites del clasificador y despacha cada ficha al buzón que le corresponde."
    : "Mira qué barreras tapa la ficha y abre su buzón. Cada barrera bloqueada vale 1.");

  const tokenGuide = tokens.map((token, index) => {
    let rules;
    if (useAdc) {
      const min = quantize(token.mv - 30);
      const max = quantize(token.mv + 25);
      rules = min === max ? `Código ${min}` : `Códigos ${min} a ${max}`;
    } else if (level <= 2) {
      rules = beams.map(mm => Number(token.mm >= mm)).join("");
    } else {
      rules = ["S1 y NO S2", "S2 y NO S3", "S3"][index];
    }
    return `<li style="--lab-color:${token.color}"><span>${token.icon} ${token.name}</span><strong>${rules}</strong></li>`;
  }).join("");

  mount.innerHTML = `
    <section class="lab-sorter" aria-label="Aduana de fichas">
      <div class="lab-track" data-lab-track>
        <div class="lab-reader" aria-label="Lectura del escáner" ${useAdc ? "hidden" : ""}>
          ${beams.map((_, index) => `<div class="lab-beam" data-beam="${index}"><span>S${index + 1}</span><b>0</b></div>`).join("")}
        </div>
        <div class="lab-display" ${useAdc ? "" : "hidden"}>
          <span>ADC de ${bitCount} bits · referencia 1 V</span>
          <strong data-lab-reading></strong>
        </div>
        <div class="lab-coin" data-lab-coin aria-hidden="true">●</div>
        <div class="lab-track-number" data-lab-count></div>
      </div>
      <ul class="lab-guide" aria-label="Tipos de fichas y sus señales">${tokenGuide}</ul>
      ${useAdc ? `
        <div class="lab-controls">
          <label>Límite L <input data-lab-low type="number" min="1" max="${scale - 2}" value="${lowLimit}"></label>
          <label>Límite H <input data-lab-high type="number" min="2" max="${scale - 1}" value="${highLimit}"></label>
          <button type="button" class="lab-action" data-lab-send>Despachar ficha</button>
        </div>
        <p class="lab-rule" data-lab-rule></p>` : `
        <div class="lab-controls lab-doors" aria-label="Buzones">
          ${tokens.map((token, index) => `<button type="button" class="lab-door" style="--lab-color:${token.color}" data-lab-door="${index}"><span aria-hidden="true">${token.icon}</span> ${token.name}</button>`).join("")}
        </div>`}
      <p class="lab-feedback" data-lab-status role="status">${useAdc ? "Cada ficha se clasifica según su código digital." : "Inspecciona la ficha e indica a qué buzón va."}</p>
      <p class="lab-note">Modelo simplificado con fichas ficticias. ${useAdc ? "El ADC cuantiza la señal en pasos uniformes." : "Una barrera bloqueada equivale a 1."}</p>
    </section>`;

  const track = mount.querySelector("[data-lab-track]");
  const coin = mount.querySelector("[data-lab-coin]");
  const counter = mount.querySelector("[data-lab-count]");
  const status = mount.querySelector("[data-lab-status]");
  const reading = mount.querySelector("[data-lab-reading]");
  const low = mount.querySelector("[data-lab-low]");
  const high = mount.querySelector("[data-lab-high]");
  const rule = mount.querySelector("[data-lab-rule]");
  const send = mount.querySelector("[data-lab-send]");
  const doors = [...mount.querySelectorAll("[data-lab-door]")];
  const sensors = [...mount.querySelectorAll("[data-beam]")];
  const measuring = () => tokens[batch[step]].mv + (level === 5 ? 0 : perturbation[(step + level - 6) % perturbation.length]);

  function updateReading() {
    const { mm } = tokens[batch[step]];
    track.style.setProperty("--lab-size", `${2.6 + mm / 14}rem`);
    track.removeAttribute("data-result");
    coin.textContent = "●";
    counter.textContent = `Ficha ${step + 1} de ${batch.length}`;
    sensors.forEach((sensor, index) => {
      const blocked = mm >= beams[index];
      sensor.dataset.blocked = String(blocked);
      sensor.querySelector("b").textContent = blocked ? "1" : "0";
    });
    if (useAdc) {
      const mv = measuring();
      const code = quantize(mv);
      reading.textContent = `${mv} mV · ${code} (${code.toString(2).padStart(bitCount, "0")})`;
    }
  }

  function animateResult(success) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !coin.animate) return;
    motion?.cancel();
    motion = coin.animate(success
      ? [{ transform: "translateX(70px) rotate(80deg)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }]
      : [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
    { duration: success ? 290 : 180, easing: "ease-out" });
  }

  function dispatch(picked) {
    if (completed) return;
    const expected = batch[step];
    if (picked !== expected) {
      track.dataset.result = "miss";
      status.textContent = `El buzón ${tokens[picked].name} rechazó la ficha. ${useAdc ? "Ajusta los límites y vuelve a despachar." : "Compara las barreras activas con la guía y prueba otro buzón."}`;
      animateResult(false);
      effect("miss");
      return;
    }

    step += 1;
    completed = step === batch.length;
    status.textContent = `${tokens[picked].icon} ${tokens[picked].name} aceptada · ${step}/${batch.length} fichas.`;
    if (completed) {
      track.dataset.result = "pass";
      coin.textContent = tokens[picked].icon;
      counter.textContent = `${batch.length} fichas clasificadas`;
      [...doors, low, high, send].filter(Boolean).forEach(control => { control.disabled = true; });
      win(`Aduana despejada. Clasificaste las ${batch.length} fichas.`);
      return;
    }
    updateReading();
    track.dataset.result = "pass";
    animateResult(true);
  }

  doors.forEach(door => door.addEventListener("click", () => dispatch(Number(door.dataset.labDoor))));
  if (useAdc) {
    function calibrate() {
      lowLimit = low.valueAsNumber;
      highLimit = high.valueAsNumber;
      const valid = low.checkValidity() && high.checkValidity() && lowLimit < highLimit;
      send.disabled = !valid;
      rule.textContent = valid ? `Luna < ${lowLimit} · Nova ${lowLimit} a ${highLimit - 1} · Eclipse ≥ ${highLimit}` : `Elige límites enteros. L debe ser menor que H y ambos deben estar entre 1 y ${scale - 1}.`;
    }
    low.required = true;
    high.required = true;
    low.addEventListener("input", calibrate);
    high.addEventListener("input", calibrate);
    send.addEventListener("click", () => {
      const code = quantize(measuring());
      dispatch(code < lowLimit ? 0 : code < highLimit ? 1 : 2);
    });
    calibrate();
  }
  updateReading();
  return () => motion?.cancel();
}

export const labGames = [{
  id: "aduana", title: "Aduana de monedas", topic: "Sensores, lógica y conversión A/D", icon: "◉",
  description: "Inspecciona fichas, calibra tu escáner y clasifica la carga antes de abrir el paso.", create: aduana,
}];
