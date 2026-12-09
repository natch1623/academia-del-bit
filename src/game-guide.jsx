import {useCallback, useEffect, useId, useRef, useState} from "react";
import {gameGuides} from "../dist/guia-juegos.js";
import {createGuidePlayer} from "../dist/guia-reproductor.js";

export function GameGuide({id}) {
  const guide = gameGuides[id];
  const panelId = useId();
  const toggle = useRef(null);
  const player = useRef(null);
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    toggle.current.focus();
  }, []);

  useEffect(() => {
    if (open) return createGuidePlayer(player.current, id, guide.demo, close);
  }, [open, id, guide, close]);

  return (
    <aside className="game-guide" aria-label="Cómo jugar">
      <div className="guide-header">
        <div>
          <h2>Cómo jugar</h2>
          <p>Empieza con un ejemplo sencillo y prueba una respuesta con explicación.</p>
        </div>
        <button className="quiet" type="button" aria-expanded={open} aria-controls={panelId} ref={toggle}
          onClick={() => setOpen(value => !value)}>
          {open ? "Ocultar guía" : "Aprender y practicar"}
        </button>
      </div>
      <div className="guide-content" id={panelId} hidden={!open}>
        <div className="guide-player-mount" ref={player} />
        <div className="guide-instructions">
          <h3>Cómo se aplica en el juego</h3>
          <p>{guide.concept}</p>
          <h3>Qué tienes que hacer</h3>
          <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
        </div>
      </div>
    </aside>
  );
}
