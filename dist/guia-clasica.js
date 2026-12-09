import {classicGuides} from "./guia-juegos.js";
import {createGuidePlayer} from "./guia-reproductor.js";

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

const ranks = document.querySelector(".ranks");
const requested = location.pathname.endsWith("clasico.html") ? "compuertas" : new URLSearchParams(location.search).get("modo");
const key = Object.hasOwn(classicGuides, requested) ? requested : "tabla";
const guide = classicGuides[key];

if (ranks) {
  const box = node("details", "", "game-guide classic-guide");
  const body = node("div", "", "guide-content");
  const instructions = node("div", "", "guide-instructions");
  const list = node("ol");
  guide.steps.forEach(step => list.append(node("li", step)));
  instructions.append(node("h3", "Qué estás aprendiendo"), node("p", guide.concept), node("h3", "Qué tienes que hacer"), list);
  const example = node("div", "", "guide-player-mount");
  const summary = node("summary", "Cómo jugar y ver una demostración");
  body.append(instructions, example);
  box.append(summary, body);
  let stop;
  box.addEventListener("toggle", () => {
    if (box.open) {
      stop ??= createGuidePlayer(example, key, guide.demo, () => {
        box.open = false;
        summary.focus();
      });
    } else {
      stop?.();
      stop = undefined;
    }
  });
  ranks.before(box);
}
