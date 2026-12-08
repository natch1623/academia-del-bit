import {useEffect, useRef, useState} from "react";
import {clearedRanks, firstAvailableRank, gamePaths, games, gameUrl} from "./catalog.js";

function paintNetwork(context, width, height, lit, seconds) {
  context.clearRect(0, 0, width, height);
  context.lineWidth = 1;
  for (const [index, [start, finish]] of gamePaths.entries()) {
    const from = games[start];
    const to = games[finish];
    const x1 = from.x * width / 100;
    const y1 = from.y * height / 100;
    const x2 = to.x * width / 100;
    const y2 = to.y * height / 100;
    const elbow = (x1 + x2) / 2;
    const strong = lit[start] && lit[finish];
    const active = lit[start] || lit[finish];
    context.strokeStyle = strong ? from.sector.accent : active ? "#957e59" : "#4a4858";
    context.globalAlpha = strong ? .75 : .72;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(elbow, y1);
    context.lineTo(elbow, y2);
    context.lineTo(x2, y2);
    context.stroke();
    if (seconds === null || (!active && index % 4 !== 0)) continue;

    const first = Math.abs(elbow - x1);
    const second = Math.abs(y2 - y1);
    const length = first * 2 + second;
    const step = (seconds * (active ? 55 : 22) + 19 * index) % length;
    const direction = Math.sign(x2 - x1);
    const x = step < first ? x1 + step * direction : step < first + second ? elbow : elbow + (step - first - second) * direction;
    const y = step < first ? y1 : step < first + second ? y1 + (step - first) * Math.sign(y2 - y1) : y2;
    context.fillStyle = active ? from.sector.accent : "#aaa3c9";
    context.globalAlpha = active ? 1 : .68;
    context.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
  context.globalAlpha = 1;
}

function WireLayer({progress}) {
  const canvas = useRef(null);

  useEffect(() => {
    const node = canvas.current;
    const context = node.getContext("2d");
    if (!context) return;
    const lit = games.map(game => clearedRanks(progress, game.id) > 0);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0;
    let height = 0;
    let onscreen = true;
    let lastPaint = 0;

    function animate(timestamp) {
      if (timestamp - lastPaint > 28) {
        paintNetwork(context, width, height, lit, timestamp / 1000);
        lastPaint = timestamp;
      }
      frame = requestAnimationFrame(animate);
    }

    function update() {
      cancelAnimationFrame(frame);
      paintNetwork(context, width, height, lit, null);
      if (onscreen && !document.hidden && !reduced.matches) frame = requestAnimationFrame(animate);
    }

    const size = new ResizeObserver(() => {
      width = node.clientWidth;
      height = node.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.ceil(width * scale);
      node.height = Math.ceil(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      update();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    size.observe(node);
    visibility.observe(node);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [progress]);

  return <canvas ref={canvas} aria-hidden="true" />;
}

export function CityNetwork({progress}) {
  const [selected, setSelected] = useState(games[0]);
  const lit = games.filter(game => clearedRanks(progress, game.id)).length;
  const count = clearedRanks(progress, selected.id);

  return (
    <section className="city-network" aria-labelledby="network-title">
      <div className="network-header">
        <h2 id="network-title">La red de la ciudad</h2>
        <span aria-label={`${lit} de ${games.length} distritos encendidos`}><b>{lit}</b> / {games.length} en línea</span>
      </div>
      <div className="network-grid">
        <WireLayer progress={progress} />
        {games.map(game => {
          const restored = clearedRanks(progress, game.id) > 0;
          return <a
            className="network-node"
            key={game.id}
            href={gameUrl(game.id, firstAvailableRank(progress, game.id))}
            style={{left: `${game.x}%`, top: `${game.y}%`, "--accent":game.sector.accent}}
            data-lit={restored}
            data-active={game.id === selected.id}
            aria-label={`${game.title}, ${restored ? "encendido" : "apagado"}`}
            title={game.title}
            onPointerEnter={() => setSelected(game)}
            onFocus={() => setSelected(game)}
          >{game.symbol}</a>;
        })}
      </div>
      <div className="network-caption" style={{"--accent":selected.sector.accent}}>
        <span><i />{selected.title}</span><small>{count ? `${count}/8 rangos` : "Pendiente"}</small>
      </div>
    </section>
  );
}
