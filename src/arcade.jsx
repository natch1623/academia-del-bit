import {useCallback, useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {CityNetwork} from "./network.jsx";
import {Coverage} from "./coverage.jsx";
import {bench} from "./bench.js";
import {GameGuide} from "./game-guide.jsx";
import {useArcadeAudio} from "./audio.js";
import {notes} from "../dist/study.js";
import {
  completed, clearedRanks, firstAvailableRank, games, gamesById, gameUrl,
  missions, progressKey, ranks, readProgress, route, sectors,
} from "./catalog.js";

const gallery = [
  "bateria", "sensor-miente", "forja-karnaugh", "taller-jk", "operacion-apagon", "torre-contadores", "cazador-unos",
  "cazador-ceros", "central-estados", "convoy-rescate", "enrutador", "spectral", "reloj", "reparacion",
  "marquesina", "orbit", "pulso-faro", "aduana", "grua", "tren-binario",
].map(id => gamesById.get(id));

function Header({study, audio}) {
  const soundLabels = {
    off:["Activar", "Activar sonido y oír la prueba"],
    pending:["Iniciar", "Iniciar sonido y oír la prueba"],
    on:["Activado", "Silenciar sonido"],
    blocked:["Reintentar", "Reintentar sonido"],
  };
  const [label, description] = soundLabels[audio.status];
  return (
    <header className="topbar">
      <div className="topbar-content">
        <a className="brand" href="#" aria-label="La Academia del Bit, inicio"><span aria-hidden="true">ϟ</span> Academia del Bit</a>
        <nav aria-label="Modos de juego">
          <a aria-current={study ? undefined : "page"} href="#arcade">Arcade</a>
          <a aria-current={study ? "page" : undefined} href="#semestral">Semestral</a>
        </nav>
        <button className="sound-control" type="button" aria-label={description}
          aria-pressed={audio.status === "on"} data-audio-state={audio.status}
          data-audio-playing={audio.playing} data-audio-signal={audio.signal} onClick={audio.toggle}>
          <span aria-hidden="true" className="sound-bars"><i /><i /><i /><i /></span>
          Sonido <b>{label}</b>
        </button>
      </div>
    </header>
  );
}

function Artwork({game, className = ""}) {
  return <div className={`station-art ${className}`} data-sector={game.sector.art} data-game={game.id} aria-hidden="true">
    <div className="art-scan" /><span>{game.symbol}</span>
  </div>;
}

function RankPips({progress, id}) {
  return <span className="rank-pips" aria-hidden="true">
    {ranks.map((rank, index) => <i key={rank} data-lit={completed(progress, id, index + 1)} />)}
  </span>;
}

function Home({progress, filter, setFilter}) {
  const stations = gallery.filter(game => filter === "todos" || game.sector.id === filter);
  const total = games.reduce((sum, game) => sum + clearedRanks(progress, game.id), 0);
  const first = games[0];
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker"><span /> Arcade de circuitos lógicos</p>
            <h1 id="home-title">La Academia<br />del Bit<span>.</span></h1>
            <p>La ciudad se apagó. Repara sus máquinas y devuelve la electricidad, distrito por distrito.</p>
            <div className="actions">
              <a className="primary" href={gameUrl(first.id, firstAvailableRank(progress, first.id))}>Jugar ahora</a>
              <a className="quiet" href="#arcade">Ver los juegos</a>
            </div>
          </div>
          <CityNetwork progress={progress} />
        </div>
      </section>
      <section className="machine-section wrap" id="arcade" aria-labelledby="arcade-title">
        <div className="section-heading">
          <h2 id="arcade-title" tabIndex={-1}>Elige tu máquina</h2>
          <p><b>{total}</b> de {games.length * ranks.length} rangos completados</p>
        </div>
        <div className="sector-filters" role="group" aria-label="Filtrar juegos">
          <button type="button" aria-pressed={filter === "todos"} onClick={() => setFilter("todos")}>Todos</button>
          {sectors.map(sector => <button type="button" key={sector.id} style={{"--accent":sector.accent}} aria-pressed={filter === sector.id} onClick={() => setFilter(sector.id)}><i />{sector.title}</button>)}
        </div>
        <div className="machine-grid">
          {stations.map(game => {
            const count = clearedRanks(progress, game.id);
            return <a className="machine-card" key={game.id} href={gameUrl(game.id, firstAvailableRank(progress, game.id))} style={{"--accent":game.sector.accent}}>
              <Artwork game={game} />
              <div className="machine-copy">
                <p className="machine-topic">{game.topic}</p>
                <h3>{game.title}</h3>
                <p className="machine-description">{game.description}</p>
                <div className="machine-progress"><RankPips progress={progress} id={game.id} /><span>{count}/8</span></div>
              </div>
            </a>;
          })}
        </div>
      </section>
    </>
  );
}

function Study({progress}) {
  const cleared = missions.filter(([id, rank]) => completed(progress, id, rank)).length;
  const firstOpen = missions.find(([id, rank]) => !completed(progress, id, rank));
  return (
    <section className="study-page wrap" aria-labelledby="study-title">
      <div className="study-banner">
        <h1 id="study-title" tabIndex={-1}>Ruta del semestral</h1>
        <p>Practica los cuatro bloques de Teams y conecta lo aprendido en dos misiones finales.</p>
        <div className="actions">
          {firstOpen && <a className="primary" href={gameUrl(...firstOpen, true)}>{cleared ? "Continuar práctica" : "Empezar práctica"}</a>}
          <span className="study-total">{cleared} de {missions.length} retos completados</span>
        </div>
        <progress value={cleared} max={missions.length} aria-label="Progreso del semestral" />
      </div>
      <aside className="study-jk study-sensor">
        <div><h2>El sensor miente</h2><p>Predice, prueba el ADC y vuelve al inciso sin pistas.</p></div>
        <a className="primary" href={gameUrl("sensor-miente", 1, true)}>Abrir inciso del sensor</a>
      </aside>
      <aside className="study-jk">
        <div><h2>Diseña el contador de las diapositivas</h2><p>001 → 010 → 101 → 111 → 001</p></div>
        <a className="primary" href={gameUrl("taller-jk", 1, true)}>Abrir ejercicio JK</a>
      </aside>
      <div className="study-grid">
        {route.map((block, index) => <article className="study-block" key={block.title} data-sector={sectors[index].art} style={{"--accent":sectors[index].accent}}>
          <div className="study-block-head">
            <span className="block-number" aria-label={`Bloque ${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
            <h2>{block.title}</h2>
            <p>{block.focus}</p>
          </div>
          <ul className="study-list">
            {block.challenges.map(([id, level]) => <li key={`${id}-${level}`}>
              <a href={gameUrl(id, level, true)}>
                <span>{gamesById.get(id).title}<small>{ranks[level - 1]}</small></span>
                {completed(progress, id, level) && <b aria-label="Completado">✓</b>}
              </a>
            </li>)}
          </ul>
        </article>)}
      </div>
      <Coverage />
    </section>
  );
}

function Board({game, level, attempt, feedback, setFeedback, registerWin, soundEffect, mastered, guideAvailable, setGuideAvailable}) {
  const target = useRef(null);
  const [instruction, setInstruction] = useState(game.description);
  const [effect, setEffect] = useState(null);
  const serial = useRef(0);
  const mastery = useRef(mastered);
  const guide = bench[game.id];

  useEffect(() => { mastery.current = mastered; }, [mastered]);

  useEffect(() => {
    const mount = target.current;
    let active = true;
    let finished = false;
    setInstruction(game.description);
    setEffect(null);
    const display = kind => {
      soundEffect(kind);
      setEffect({kind, num: ++serial.current});
    };
    const cleanup = game.create({
      mount,
      level,
      mastered:mastery.current,
      setGuideAvailable(value) { if (active) setGuideAvailable(value); },
      setInstruction(text) { if (active) setInstruction(text); },
      effect(kind) { if (active && !finished) display(kind); },
      fail(text) {
        if (!active || finished) return;
        setFeedback({kind:"fail", text});
        display("fail");
      },
      win(text) {
        if (!active || finished) return;
        finished = true;
        registerWin(text);
        display("win");
      },
    });
    const controlSound = event => {
      if (event.type === "change" ? event.target.matches("select, input") : event.target.closest("button")) soundEffect("ui");
    };
    mount.addEventListener("click", controlSound);
    mount.addEventListener("change", controlSound);
    return () => {
      active = false;
      mount.removeEventListener("click", controlSound);
      mount.removeEventListener("change", controlSound);
      if (typeof cleanup === "function") cleanup();
      mount.replaceChildren();
    };
  }, [game, level, attempt, registerWin, setFeedback, soundEffect, setGuideAvailable]);

  return (
    <div className="game-board">
      <p className="instruction">{instruction}</p>
      {guideAvailable && <GameGuide id={game.id} />}
      <div className="cabinet" data-win={feedback?.kind === "win"} data-game={game.id}>
        {guide && <div className="bench-rail">
          <ol aria-label="Flujo del tablero">{guide.slice(0, 3).map(step => <li key={step}>{step}</li>)}</ol>
          <details><summary>Ver controles</summary><p>{guide[3]}</p></details>
        </div>}
        <div className="cabinet-rail" aria-hidden="true"><span /><span /><span /></div>
        <div className="cabinet-mount" ref={target} />
        {effect && <div key={effect.num} className={`game-flash game-flash-${effect.kind}`} aria-hidden="true">
          {effect.kind === "win" && Array.from({length: 18}, (_, index) => {
            const angle = index * Math.PI / 9;
            const distance = 54 + (index % 4) * 27;
            return <i key={index} style={{"--x":`${Math.cos(angle) * distance}px`, "--y":`${Math.sin(angle) * distance}px`, "--delay":`${index % 3 * 22}ms`}} />;
          })}
        </div>}
      </div>
    </div>
  );
}

function Play({game, level, study, progress, saveRank, soundEffect}) {
  const [attempt, setAttempt] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [guideAvailable, setGuideAvailable] = useState(game.id !== "sensor-miente");
  const results = useRef(null);
  const [tip, source] = notes[game.id];
  const back = study ? "#semestral" : "#arcade";
  const win = feedback?.kind === "win";
  const registerWin = useCallback(text => {
    setFeedback({kind:"win", text});
    saveRank(game.id, level);
  }, [game.id, level, saveRank]);

  useEffect(() => {
    if (!win || results.current.getBoundingClientRect().bottom <= window.innerHeight) return;
    results.current.scrollIntoView({
      block:"nearest",
      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [win]);

  let next = level < ranks.length ? [gameUrl(game.id, level + 1, study), "Siguiente rango"] : [back, "Ver otras máquinas"];
  if (study) {
    const index = missions.findIndex(([id, rank]) => id === game.id && rank === level);
    const following = index === -1 ? null : missions[index + 1];
    next = following ? [gameUrl(...following, true), "Siguiente reto del semestral"] : [back, "Ver ruta del semestral"];
  }
  const other = games.find(item => item.id !== game.id && clearedRanks(progress, item.id) === 0)
    ?? games.find(item => item.id !== game.id);
  const districtCount = games.filter(item => clearedRanks(progress, item.id)).length;

  function restart() {
    setFeedback(null);
    setAttempt(turn => turn + 1);
  }

  return (
    <section className="play-page wrap" aria-labelledby="game-title" style={{"--accent":game.sector.accent}}>
      <a className="back-link" href={back}>{study ? "Volver a la ruta del semestral" : "Volver a las máquinas"}</a>
      <div className="game-banner" data-sector={game.sector.art}>
        <div className="game-banner-copy">
          <p>{game.topic}</p>
          <h1 id="game-title" tabIndex={-1}>{game.title}</h1>
        </div>
        <span aria-hidden="true">{game.symbol}</span>
      </div>
      <div className="play-layout">
        <aside className="rank-column" aria-label="Selección de rango">
          <div className="rank-heading"><b>Rangos</b><span>{clearedRanks(progress, game.id)}/8</span></div>
          <ol>
            {ranks.map((rank, index) => <li key={rank}>
              <a href={gameUrl(game.id, index + 1, study)} aria-current={level === index + 1 ? "step" : undefined} className="rank-item">
                <span className="rank-index">{index + 1}</span><strong>{rank}</strong>
                {completed(progress, game.id, index + 1) && <i aria-label="Completado">✓</i>}
              </a>
            </li>)}
          </ol>
        </aside>
        <div className="play-main">
          <Board {...{game, level, attempt, feedback, setFeedback, registerWin, soundEffect, guideAvailable, setGuideAvailable}}
            mastered={completed(progress, game.id, level)} />
          <div className="results" data-result={feedback?.kind} ref={results}>
            <div role="status" aria-live="polite">
              {feedback && <p className="feedback">{feedback.text}</p>}
              {win && <p className="reward">{districtCount} de {games.length} distritos con energía</p>}
            </div>
            <div className="actions">
              {win && <a className="primary" href={next[0]}>{next[1]}</a>}
              {win && !study && <a className="quiet" href={gameUrl(other.id, firstAvailableRank(progress, other.id))}>Probar otra máquina</a>}
              <button className="quiet" type="button" onClick={restart}>Reiniciar partida</button>
            </div>
          </div>
          <details className="field-note" open={game.id === "sensor-miente" ? win || undefined : study || undefined}
            hidden={game.id === "sensor-miente" && (!win || !guideAvailable)}>
            <summary>Ficha de repaso</summary>
            <p>{tip}</p>
            <p className="reference">Material de repaso · {source}</p>
          </details>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [hash, setHash] = useState(location.hash);
  const [progress, setProgress] = useState(readProgress);
  const [filter, setFilter] = useState("todos");
  const audio = useArcadeAudio();

  useEffect(() => {
    const change = () => setHash(location.hash);
    const syncProgress = event => { if (event.key === progressKey) setProgress(readProgress()); };
    window.addEventListener("hashchange", change);
    window.addEventListener("storage", syncProgress);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("storage", syncProgress);
    };
  }, []);

  const [page, id, rank, mode] = hash.slice(1).split("/");
  const game = page === "jugar" ? gamesById.get(id) : undefined;
  const study = page === "semestral" || Boolean(game && mode === "semestral");
  const level = /^[1-8]$/.test(rank) ? Number(rank) : 1;

  useEffect(() => {
    if (page === "content") return;
    const anchor = game ? "game-title" : study ? "study-title" : page === "arcade" ? "arcade-title" : "home-title";
    const heading = document.getElementById(anchor);
    if (anchor !== "home-title") heading?.focus({preventScroll:true});
    if (page === "arcade") document.getElementById("arcade")?.scrollIntoView({block:"start"});
    else window.scrollTo(0, 0);
  }, [page, game, study, level]);

  const saveRank = useCallback((id, rank) => {
    const stored = readProgress();
    setProgress(previous => {
      const saved = {...previous, ...stored, [id]:{...previous[id], ...stored[id], [rank]:true}};
      return saved;
    });
  }, []);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(progress);
      if (localStorage.getItem(progressKey) !== serialized) localStorage.setItem(progressKey, serialized);
    } catch {
      // Play remains available if the browser blocks storage.
    }
  }, [progress]);

  return <>
    <a className="skip" href="#content" onClick={event => {
      event.preventDefault();
      document.getElementById("content").focus();
    }}>Ir al contenido</a>
    <Header {...{study, audio}} />
    <main id="content" tabIndex={-1}>
      {game ? <Play key={`${game.id}-${level}-${study}`} {...{game, level, study, progress, saveRank}} soundEffect={audio.play} />
        : study ? <Study progress={progress} /> : <Home {...{progress, filter, setFilter}} />}
    </main>
    <footer className="footer"><div className="wrap"><b>La Academia del Bit</b><a href="clasico.html">Abrir arcade clásico</a></div></footer>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
