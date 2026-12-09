import {renderGuideScene} from "./guia-visual.js";
import {guidePractice} from "./guia-practica.js";

const stepDuration = 4800;

function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function button(text, className, handler) {
  const control = element("button", text, className);
  control.type = "button";
  control.addEventListener("click", handler);
  return control;
}

function createPractice(id) {
  const {rule, example, question, answers} = guidePractice(id);
  const practice = element("section", "", "guide-practice");
  const worked = element("p", "", "guide-worked");
  worked.append(element("strong", "Ejemplo. "), example);
  const choices = element("fieldset", "", "guide-choices");
  choices.append(element("legend", question));
  const options = element("div", "", "guide-options");
  const feedback = element("p", "", "guide-practice-feedback");
  feedback.setAttribute("role", "status");
  for (const [label, reason, correct] of answers) {
    const choice = button(label, "quiet", () => {
      for (const option of options.children) option.setAttribute("aria-pressed", String(option === choice));
      feedback.dataset.correct = String(Boolean(correct));
      feedback.textContent = correct ? `Correcto. ${reason}` : `Inténtalo de nuevo. ${reason}`;
    });
    choice.setAttribute("aria-pressed", "false");
    options.append(choice);
  }
  choices.append(options, feedback);
  practice.append(element("h3", "Empieza por la idea"), element("p", rule), worked, choices);
  return practice;
}

export function createGuidePlayer(mount, id, frames, close) {
  let index = 0;
  let timer;
  let playing = false;
  const panel = element("div", "", "guide-demo");
  const heading = element("h3", "Ejemplo guiado");
  const visual = element("div", "", "guide-diagram");
  visual.setAttribute("aria-hidden", "true");
  const frame = element("div", "", "guide-frame");
  frame.setAttribute("aria-live", "polite");
  frame.setAttribute("aria-atomic", "true");
  const count = element("p", "", "guide-count");
  const values = element("ul", "", "guide-values");
  const caption = element("p");
  const actions = element("div", "", "actions guide-actions");
  const replay = button("Repetir animación", "quiet", () => renderGuideScene(visual, id, index));
  const back = button("Anterior", "quiet", () => change(index - 1));
  const next = button("Siguiente paso", "primary", () => change(index + 1));
  const play = button("Reproducir pasos", "quiet", () => {
    if (playing) {
      stop();
      renderControls();
      return;
    }
    if (index === frames.length - 1) index = 0;
    playing = true;
    render();
    schedule();
  });
  const finish = button("Volver al juego", "quiet", close);
  frame.append(count, values, caption);
  actions.append(back, next, play, replay, finish);
  panel.append(heading, visual, frame, actions);
  mount.replaceChildren(createPractice(id), panel);

  function stop() {
    window.clearTimeout(timer);
    playing = false;
  }

  function change(nextIndex) {
    if (nextIndex < 0 || nextIndex >= frames.length) return;
    stop();
    index = nextIndex;
    render();
  }

  function schedule() {
    timer = window.setTimeout(() => {
      index += 1;
      if (index >= frames.length - 1) stop();
      render();
      if (playing) schedule();
    }, stepDuration);
  }

  function renderControls() {
    back.disabled = index === 0;
    next.disabled = index === frames.length - 1;
    play.textContent = playing ? "Pausar" : "Reproducir pasos";
    play.setAttribute("aria-pressed", String(playing));
  }

  function render() {
    const [tokens, text] = frames[index];
    count.textContent = `Paso ${index + 1} de ${frames.length}`;
    values.replaceChildren(...tokens.map(token => element("li", token)));
    caption.textContent = text;
    renderGuideScene(visual, id, index);
    renderControls();
  }

  render();
  return () => {
    stop();
    mount.replaceChildren();
  };
}
