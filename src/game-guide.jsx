import {useId, useRef, useState} from "react";
import {gameGuides} from "../dist/guia-juegos.js";

export function GameGuide({id}) {
  const guide = gameGuides[id];
  const panelId = useId();
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [values, caption] = guide.demo[index];
  const last = index === guide.demo.length - 1;

  function close() {
    setOpen(false);
    toggle.current.focus();
  }

  return (
    <aside className="game-guide" aria-label="Cómo jugar">
      <div className="guide-header">
        <div>
          <h2>Cómo jugar</h2>
          <p>Lee el concepto y practica con un ejemplo guiado.</p>
        </div>
        <button className="quiet" type="button" aria-expanded={open} aria-controls={panelId} ref={toggle}
          onClick={() => setOpen(value => !value)}>
          {open ? "Ocultar guía" : "Ver demostración"}
        </button>
      </div>
      <div className="guide-content" id={panelId} hidden={!open}>
        <div className="guide-instructions">
          <h3>Qué estás aprendiendo</h3>
          <p>{guide.concept}</p>
          <h3>Qué tienes que hacer</h3>
          <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
        </div>
        <div className="guide-demo">
          <h3>Ejemplo guiado</h3>
          <div className="guide-frame" aria-live="polite" aria-atomic="true">
            <p className="guide-count">Paso {index + 1} de {guide.demo.length}</p>
            <ul className="guide-values">{values.map(value => <li key={value}>{value}</li>)}</ul>
            <p>{caption}</p>
          </div>
          <div className="actions">
            <button className="quiet" type="button" disabled={index === 0} onClick={() => setIndex(value => value - 1)}>Anterior</button>
            {last
              ? <button className="primary" type="button" onClick={close}>Volver al juego</button>
              : <button className="primary" type="button" onClick={() => setIndex(value => value + 1)}>Siguiente paso</button>}
          </div>
        </div>
      </div>
    </aside>
  );
}
