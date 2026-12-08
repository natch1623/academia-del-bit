export function element(tag, className = "", text = "") {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text) item.textContent = text;
  return item;
}

export function action(label, handler, variant = "quiet") {
  const item = element("button", variant, label);
  item.type = "button";
  item.addEventListener("click", handler);
  return item;
}

export function setPressed(control, pressed) {
  control.setAttribute("aria-pressed", String(pressed));
}

export function labelled(text, field) {
  const item = element("label", "mx-field");
  item.append(element("span", "", text), field);
  return item;
}

export function select(label, values, initial = "", handler = () => {}) {
  const control = element("select", "mx-input");
  control.setAttribute("aria-label", label);
  control.append(new Option("Elige", "", false, !initial));
  values.forEach(([value, text]) => control.append(new Option(text, value, false, value === initial)));
  control.addEventListener("change", () => handler(control.value));
  return control;
}

export function panel(mount, mood, tag, heading, text) {
  const board = element("section", `mx-board mx-${mood}`);
  const banner = element("div", "mx-banner");
  const body = element("div", "mx-body");
  const output = element("p", "mx-message");
  output.setAttribute("role", "status");
  banner.append(element("span", "mx-tag", tag), element("h2", "", heading), element("p", "", text));
  board.append(banner, body, output);
  mount.append(board);
  return {board, banner, body, output};
}

export function digits(value, width) {
  return value.toString(2).padStart(width, "0");
}

export function bitControls(width, onChange, label = "Bit") {
  const row = element("div", "mx-bits");
  const controls = Array.from({length:width}, (_, index) => {
    const bit = width - index - 1;
    const item = action("0", () => {
      value ^= 1 << bit;
      render();
      onChange(value);
    }, "mx-bit");
    item.setAttribute("aria-label", `${label} ${bit}`);
    row.append(item);
    return item;
  });
  let value = 0;
  function render() {
    controls.forEach((control, index) => {
      const symbol = (value >> (width - index - 1)) & 1;
      control.textContent = String(symbol);
      setPressed(control, Boolean(symbol));
    });
  }
  render();
  return {row, controls, reset() { value = 0; render(); }, value: () => value};
}
