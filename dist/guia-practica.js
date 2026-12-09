function lesson(rule, example, question, answers) {
  return {rule, example, question, answers};
}

const lessons = {
  bateria: lesson(
    "Piensa en interruptores de distinto valor. Un 1 suma el valor de su posición. Un 0 deja esa posición apagada.",
    "Con pesos 8, 4, 2 y 1, el código 0101 enciende 4 y 1. En total hay 5.",
    "Para hacer 6 con los mismos pesos, ¿qué código necesitas?",
    [["0110", "Enciende 4 y 2. La suma es 6.", true], ["0101", "Ese código enciende 4 y 1. Para llegar a 6, cambia el 1 por el 2."]],
  ),
  reparacion: lesson(
    "Una compuerta decide si se enciende una luz. AND pide las dos entradas en 1. OR pide al menos una.",
    "Con A=1 y B=0, AND da 0 y OR da 1.",
    "¿Qué sale de OR si ahora A=0 y B=0?",
    [["1", "OR necesita que alguna entrada esté encendida. Aquí ambas valen 0."], ["0", "Ninguna entrada está en 1, así que OR deja la salida en 0.", true]],
  ),
  aduana: lesson(
    "Cada buzón recibe un intervalo de números. Si el número alcanza un límite, entra al buzón cuyo intervalo empieza ahí.",
    "Si el buzón medio empieza en 3 y el alto en 8, el código 7 todavía cae en el medio.",
    "¿A qué buzón va una ficha con el código 8?",
    [["Al alto", "El intervalo del buzón alto empieza en 8.", true], ["Al medio", "El buzón medio termina en 7. El 8 es el primer código del buzón alto."]],
  ),
  spectral: lesson(
    "Separa la dirección de la salida. El número entre paréntesis identifica una fila. El símbolo indica qué salida buscar.",
    "Σm(2) indica que F vale 1 en la fila 2. ΠM(2) indica que F vale 0 en esa fila.",
    "¿Qué indica ΠM(5) sobre la fila 5?",
    [["F vale 1", "Σm enumera los unos. ΠM enumera las filas donde F vale 0."], ["F vale 0", "El 5 identifica la fila y ΠM indica que su salida es 0.", true]],
  ),
  orbit: lesson(
    "Al unir dos unos que sólo se diferencian en un bit, ese bit deja de importar para encender la salida.",
    "En las filas 100 y 101, A y B se quedan iguales. C toma ambos valores, así que puedes quitar C.",
    "Si unes las filas 010 y 110, ¿qué letra desaparece?",
    [["A", "El primer bit pasa de 0 a 1. B sigue en 1 y C sigue en 0.", true], ["C", "Mira el último bit de las dos filas. C sigue en 0. La que cambia es A."]],
  ),
  "forja-karnaugh": lesson(
    "En un mapa de Karnaugh, cada casilla representa una combinación. Para simplificar, pregunta qué bits siguen iguales en todo el grupo.",
    "Si 010 y 011 valen 1, C puede ser 0 o 1. Basta pedir A=0 y B=1. Se escribe A′B, donde A′ significa «A vale 0».",
    "Si 110 y 111 valen 1, ¿qué condición enciende ambas casillas?",
    [["A=1 y C=1", "Eso deja fuera 110, donde C=0. C cambia dentro del grupo."], ["A=1 y B=1", "A y B valen 1 en las dos casillas. C cambia, así que queda AB.", true]],
  ),
  "cazador-unos": lesson(
    "Un minitérmino es un producto lógico que da 1 en una sola fila. Todas sus partes tienen que valer 1 en esa fila.",
    "Para A B = 01, usa A′B. A′ vale 1 porque A es 0. B ya vale 1.",
    "¿Qué producto da 1 sólo en la fila A B = 10?",
    [["AB′", "A vale 1 y B′ convierte el 0 de B en 1. El producto da 1.", true], ["A′B", "En 10, A′ y B valen 0. Ese producto da 1 en la fila 01."]],
  ),
  "cazador-ceros": lesson(
    "Un maxitérmino es una suma lógica que se apaga en una sola fila. Para apagarla, todas sus partes deben valer 0.",
    "En la fila A B = 01, la suma A + B′ da 0. A ya vale 0 y B′ convierte el 1 de B en 0.",
    "¿Qué suma se apaga en la fila A B = 10?",
    [["A + B′", "En 10, A ya está en 1. Para obtener cero, necesitas A′ y dejar B como está."], ["A′ + B", "Con A=1 y B=0, cada parte vale 0. La suma lógica se apaga.", true]],
  ),
  marquesina: lesson(
    "El código dice qué número dibujar. Los segmentos son las barras con las que lo dibujas.",
    "0001 significa 1. Para dibujarlo enciendes las dos barras derechas.",
    "Para dibujar el 7 a partir del 1, ¿qué barra añades?",
    [["La de arriba", "Las dos barras derechas y la superior forman el 7.", true], ["La del centro", "La barra central corta el dígito por la mitad. El 7 lleva la barra superior."]],
  ),
  enrutador: lesson(
    "El MUX elige la entrada por donde llega el dato. El DEMUX elige la salida por donde lo envías.",
    "Para entrar por I2 y salir por Y3, pones 10 en el MUX y 11 en el DEMUX.",
    "Si el origen sigue en I2 y el destino cambia a Y1, ¿qué ajustas?",
    [["MUX a 01", "Eso cambiaría el origen a I1. Para cambiar la salida, ajusta el DEMUX."], ["DEMUX a 01", "01 selecciona Y1. El MUX se queda en 10 para mantener I2.", true]],
  ),
  grua: lesson(
    "Con un solo bit sólo puedes escribir 0 o 1. Si la suma llega a 2, la posición de la izquierda se lleva el acarreo.",
    "1 + 1 + 0 = 2, que se escribe 10. El 1 es el acarreo y el 0 es la suma de esa posición.",
    "¿Qué sale, en orden acarreo y suma, si calculas 1 + 1 + 1?",
    [["11", "El resultado es 3. El 1 izquierdo vale 2 y el derecho vale 1.", true], ["01", "01 sólo representa 1. La suma completa es 3, así que también hay acarreo."]],
  ),
  "pulso-faro": lesson(
    "El flip-flop guarda un bit llamado Q. Preparas la entrada y el reloj indica cuándo puede cambiar lo guardado.",
    "En un flip-flop T, si Q=0 y pones T=1, Q sigue en 0 mientras esperas. En el flanco activo, cambia a 1.",
    "Ahora Q=1 y T=1. Si llega otro flanco activo, ¿qué queda guardado?",
    [["1", "T=1 pide invertir el valor guardado cada vez que llega el flanco activo."], ["0", "T=1 invierte Q en el flanco activo. Como Q era 1, pasa a 0.", true]],
  ),
  "tren-binario": lesson(
    "El tren tiene espacios fijos. Con el pulso entra un bit por la izquierda, todos se mueven un espacio y el de la derecha sale.",
    "Si ves 101 y entra un 0, después del pulso ves 010.",
    "Si ahora los vagones dicen 110 y entra un 0, ¿qué ves después de un pulso?",
    [["011", "Sale el 0 derecho. Los dos unos se corren y el 0 nuevo entra por la izquierda.", true], ["100", "Eso corresponde a mover hacia la izquierda. En este tren la entrada está a la izquierda y los demás se mueven a la derecha."]],
  ),
  reloj: lesson(
    "El período es lo que dura una vuelta completa de la onda. El ciclo útil es la parte de esa vuelta que pasa encendida.",
    "Si una vuelta dura 10 ms y está encendida 5 ms, el ciclo útil es 50 %.",
    "Si la vuelta dura 20 ms y sigue encendida 5 ms, ¿qué porcentaje queda encendida?",
    [["50 %", "5 ms era la mitad de 10 ms. Ahora la vuelta dura 20 ms."], ["25 %", "5 de 20 ms es la cuarta parte del período.", true]],
  ),
  "torre-contadores": lesson(
    "El módulo dice cuántos estados tiene el contador antes de repetir. Uno ascendente que empieza en 0 termina en módulo menos uno.",
    "Módulo 4 recorre 00, 01, 10, 11 y vuelve a 00.",
    "Un contador ascendente módulo 8 está en 111. ¿Cuál es el próximo estado estable?",
    [["000", "111 es 7, el último de los ocho estados. El contador vuelve a cero.", true], ["1000", "1000 representa 8. Este contador sólo recorre los estados de 0 a 7 antes de reiniciar."]],
  ),
  "central-estados": lesson(
    "Cada estado recuerda qué parte del código has visto. Si buscas 01, un 0 puede ser el comienzo de una coincidencia.",
    "Después de recibir 0 y luego 1, la máquina detecta 01 y activa la alarma.",
    "Si primero llega 0 y luego llega otro 0, ¿qué conviene recordar?",
    [["Que no hay ningún comienzo", "El primer cero no completó el patrón. El segundo cero sí puede iniciar otro."], ["Que el último bit fue 0", "Si llega un 1 después, los dos últimos bits forman 01.", true]],
  ),
  "operacion-apagon": lesson(
    "Sigue el dato de principio a fin. La tabla dice qué valor corresponde a cada entrada. El MUX elige ese valor y el reloj permite guardarlo.",
    "Si D2 vale 1 y el selector es 10, el MUX entrega 1. El flip-flop D lo copia cuando llega el flanco activo.",
    "Q está en 0. Cambias el selector y el MUX entrega 1, pero el reloj aún no llega. ¿Qué vale Q?",
    [["0", "El MUX ya cambió. La memoria conserva su bit hasta el flanco.", true], ["1", "Ese 1 está en la entrada D. Espera el flanco para que se copie a Q."]],
  ),
  "convoy-rescate": lesson(
    "Un bit de paridad ajusta si el total de unos es par o impar. Cuenta sólo los unos, incluido el bit que añades.",
    "1011 tiene tres unos. Para paridad par añades un 1 y llegas a cuatro.",
    "¿Qué bit añades a 1010 para que la paridad sea par?",
    [["1", "Ya hay dos unos. Agregar otro haría el total impar."], ["0", "1010 ya tiene dos unos. Agregar cero conserva un total par.", true]],
  ),
  "taller-jk": lesson(
    "Toma un solo bit Q a la vez. Si empieza en 0, J decide si sube a 1. Si empieza en 1, K decide si baja a 0.",
    "Para pasar de 0 a 1, escribe J=1 y K=X. X significa que K puede tomar cualquiera de los dos valores en esa fila.",
    "Para que Q pase de 1 a 0, ¿qué necesitas en esa fila?",
    [["J=X y K=1", "Con Q inicial en 1, K=1 lo baja a 0. En esa transición J puede ser 0 o 1.", true], ["J=1 y K=X", "Esa regla sirve para subir desde 0. Si empiezas en 1 y quieres bajar, fija K=1."]],
  ),
  "sensor-miente": lesson(
    "El sensor mide la altura de una onda en instantes separados. Los bits ajustan la precisión de cada altura. El muestreo ajusta cuántas alturas mide por segundo.",
    "Al cambiar de 8 a 16 bits, cada medición puede aproximar mejor la altura. Los instantes de medición siguen iguales.",
    "Si la onda parece más lenta porque las mediciones están muy separadas, ¿qué control debes probar?",
    [["La cantidad de bits", "Más bits mejoran la altura medida. El tiempo entre mediciones sigue igual."], ["La frecuencia de muestreo", "Aumentarla reduce el tiempo entre mediciones. Así puedes distinguir cambios más rápidos de la onda.", true]],
  ),
  tabla: lesson(
    "Cada fila es una prueba independiente. Pones los bits de esa fila en la expresión y sólo calculas su salida.",
    "Para F=A AND B, la fila 10 da 0 porque AND necesita dos unos.",
    "Para esa misma expresión, ¿qué salida tiene la fila 11?",
    [["1", "Ahora las dos entradas valen 1, justo lo que pide AND.", true], ["0", "En la fila anterior había un cero. En 11 hay dos unos."]],
  ),
};

const classicIds = {compuertas:"reparacion", min:"cazador-unos", max:"cazador-ceros", flip:"pulso-faro"};

export function guidePractice(id) {
  return lessons[classicIds[id] ?? id];
}
