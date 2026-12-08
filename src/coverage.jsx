import {gameUrl, gamesById} from "./catalog.js";

const blocks = [
  ["Numeración y códigos", [
    ["Bases y conversiones", "convoy-rescate", 3],
    ["Aritmética binaria", "convoy-rescate", 4],
    ["BCD", "marquesina", 3, "Parcial · Lee códigos válidos"],
    ["Gray", "convoy-rescate", 4],
    ["ASCII", "convoy-rescate", 5, "Parcial · Letras A–Z"],
    ["Paridad par e impar", "convoy-rescate", 2],
  ]],
  ["Álgebra booleana, compuertas y familias", [
    ["Compuertas y símbolos", "reparacion", 6],
    ["Tablas de verdad y representaciones", "operacion-apagon", 1],
    ["Leyes de Boole y De Morgan", "operacion-apagon", 5, "Parcial · Equivalencia de expresiones"],
    ["Minitérminos y suma de productos", "cazador-unos", 1],
    ["Maxitérminos y producto de sumas", "cazador-ceros", 1],
    ["Karnaugh", "forja-karnaugh", 5],
    ["Familias TTL y CMOS"],
    ["Introducción a VHDL"],
  ]],
  ["Lógica combinacional", [
    ["Diseño combinacional, AND-OR y AOI", "reparacion", 4, "Parcial · Montaje y prueba"],
    ["NAND y NOR universales", "reparacion", 6, "Parcial · Uso de ambas puertas"],
    ["Retardos y hazards"],
    ["Semisumadores, sumadores completos y restadores", "grua", 3, "Parcial · Suma en circuito"],
    ["Comparadores", "grua", 6],
    ["Codificadores, prioridad y decodificadores", "marquesina", 3, "Parcial · Decodificación BCD"],
    ["MUX y DEMUX", "enrutador", 3],
    ["Salidas de tres estados", "convoy-rescate", 1],
  ]],
  ["Lógica secuencial", [
    ["Cerrojos y memoria", "pulso-faro", 5, "Parcial · SR con reloj"],
    ["Reloj y diagramas temporales", "pulso-faro", 6, "Parcial · Flancos y trazas"],
    ["Flip-flops D, JK y T", "pulso-faro", 4],
    ["Registros y desplazamiento", "tren-binario", 3],
    ["Contadores", "torre-contadores", 4],
    ["Tablas, asignación de estados y síntesis D/JK", "taller-jk", 1],
    ["Máquinas de Moore y Mealy", "central-estados", 2],
  ]],
];

export function Coverage() {
  const summary = {direct:0, partial:0, pending:0};
  for (const [, topics] of blocks) for (const [, game,, detail] of topics) {
    if (game && detail) summary.partial++;
    else if (game) summary.direct++;
    else summary.pending++;
  }
  return <details className="coverage">
    <summary>Cobertura de los 29 temas <small>{summary.direct} con práctica directa · {summary.partial} parciales · {summary.pending} pendientes</small></summary>
    <div className="coverage-grid">
      {blocks.map(([title, topics]) => <section key={title}><h2>{title}</h2><ul>
        {topics.map(([topic, game, rank, detail]) => <li key={topic}>
          <b>{topic}</b>
          {game ? <><a href={gameUrl(game, rank, true)}>{gamesById.get(game).title}</a>{detail && <small>{detail}</small>}</>
            : <small>Pendiente de práctica jugable</small>}
        </li>)}
      </ul></section>)}
    </div>
  </details>;
}
