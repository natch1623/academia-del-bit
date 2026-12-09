import {classicGuides} from "./guia-juegos.js";

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

const ranks = document.querySelector(".ranks");
const key = location.pathname.endsWith("clasico.html") ? "compuertas" : new URLSearchParams(location.search).get("modo");
const guide = classicGuides[key] ?? classicGuides.tabla;

if (ranks) {
  const box = node("details", "", "game-guide classic-guide");
  const body = node("div", "", "guide-content");
  const instructions = node("div", "", "guide-instructions");
  const list = node("ol");
  guide.steps.forEach(step => list.append(node("li", step)));
  instructions.append(node("h3", "Qué estás aprendiendo"), node("p", guide.concept), node("h3", "Qué tienes que hacer"), list);
  const example = node("div", "", "guide-demo");
  example.append(node("h3", "Ejemplo guiado"));
  for (const [index, [values, caption]] of guide.demo.entries()) {
    const frame = node("div", "", "guide-example");
    const codes = node("ul", "", "guide-values");
    values.forEach(value => codes.append(node("li", value)));
    frame.append(node("p", `Paso ${index + 1}`, "guide-count"), codes, node("p", caption));
    example.append(frame);
  }
  body.append(instructions, example);
  box.append(node("summary", "Cómo jugar y ver un ejemplo"), body);
  ranks.before(box);
}
