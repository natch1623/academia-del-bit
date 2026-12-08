export const ranks = ["Tutorial", "Fácil", "Intermedio", "Difícil", "Muy difícil", "Extremo", "Demonio", "Legendario"];

export const route = [
  {
    title: "Introducción a los sistemas digitales",
    focus: "Valor posicional, aritmética binaria y tablas de compuertas",
    challenges: [["sensor-miente", 1], ["bateria", 2], ["reparacion", 2], ["bateria", 7], ["aduana", 5]],
  },
  {
    title: "Operaciones y álgebra booleana",
    focus: "Formas canónicas, simplificación y mapas de Karnaugh",
    challenges: [["spectral", 3], ["cazador-unos", 2], ["cazador-ceros", 2], ["orbit", 3], ["forja-karnaugh", 5], ["forja-karnaugh", 6], ["reparacion", 6]],
  },
  {
    title: "Lógica combinacional",
    focus: "Selectores, rutas de datos y decodificación BCD",
    challenges: [["enrutador", 3], ["marquesina", 3], ["grua", 3], ["grua", 6]],
  },
  {
    title: "Lógica secuencial",
    focus: "Flancos, diagramas temporales, contadores y registros",
    challenges: [["pulso-faro", 3], ["pulso-faro", 4], ["pulso-faro", 5], ["tren-binario", 3], ["reloj", 2], ["torre-contadores", 2], ["torre-contadores", 4], ["central-estados", 2], ["taller-jk", 1]],
  },
  {
    title: "Misiones integradas",
    focus: "Códigos, tablas, aritmética, compuertas, enrutamiento y memoria en una misma partida",
    challenges: [["operacion-apagon", 4], ["convoy-rescate", 5]],
  },
];

export const notes = {
  bateria: ["En binario cada posición representa una potencia de 2, de derecha a izquierda 1, 2, 4, 8… En hexadecimal las posiciones pesan 1, 16, 256… y A–F valen 10–15. Si una suma excede el ancho de palabra binario, el bit que sale es el acarreo.", "Sistemas de Numeración y Aritmética Binaria · Conversión y operaciones; Guía Didáctica, p. 12"],
  reparacion: ["AND exige que ambas entradas valgan 1. OR se activa si al menos una vale 1. XOR se activa cuando las entradas son distintas. La burbuja de salida indica negación. De Morgan permite transformar (AB)′ en A′+B′ y (A+B)′ en A′B′.", "Compuertas Lógicas y Ecuaciones Booleanas · Leyes de De Morgan; Guía Didáctica, p. 12"],
  spectral: ["Σm enumera las filas en que F vale 1. ΠM enumera las filas en que F vale 0. Numera cada fila con el valor decimal de sus entradas en binario.", "Ecuaciones Booleanas e Introducción a los Circuitos Lógicos Combinacionales"],
  orbit: ["Agrupa potencias de dos en el mapa de Karnaugh. Los bordes opuestos son adyacentes. Conserva las variables que se mantienen constantes dentro de cada grupo. Si A y B cambian dentro del grupo y C siempre vale 0, ese grupo aporta solo C′.", "Ecuaciones Booleanas · Mapas de Karnaugh; Guía Didáctica, p. 13"],
  enrutador: ["En un MUX los selectores eligen una entrada para una salida compartida. En un DEMUX el mismo código elige cuál salida recibe la entrada. Con n selectores hay hasta 2ⁿ canales.", "Introducción a los Circuitos Lógicos Combinacionales y material de MUX/DEMUX"],
  marquesina: ["BCD codifica cada dígito decimal con cuatro bits. De 1010 a 1111 quedan fuera de los diez dígitos. En cátodo común un 1 enciende el segmento ideal. En ánodo común la lógica de excitación se invierte.", "Instrucciones · Diseño de Decodificador y Taller de Lógica Combinacional"],
  "pulso-faro": ["Un flip-flop conserva Q entre flancos activos. En el flanco, D copia la entrada, T conmuta si T vale 1 y JK conmuta si J y K valen 1.", "Circuitos Secuenciales y Líneas de tiempo · Flip Flops en Python"],
  "tren-binario": ["Un pulso de reloj mueve el circuito al siguiente estado. Un contador de n bits puede representar hasta 2ⁿ estados y un registro de desplazamiento mueve la información una posición por pulso.", "Circuitos Secuenciales y Laboratorio · Circuitos Lógicos Combinacionales y Señales de Reloj"],
  aduana: ["Un detector puede identificar monedas con una combinación de sensores bloqueados. Si la lectura es analógica, el ADC la aproxima a uno de sus códigos discretos y el diseño debe tolerar pequeñas variaciones cerca del umbral.", "Laboratorio · Detección de monedas; Laboratorio · Conversión Analógica-Digital con Python"],
  grua: ["En un semisumador, S = A ⊕ B y Cout = AB. En un sumador completo se incorpora Cin. Al comparar dos palabras binarias, empieza por el bit más significativo y decide en la primera diferencia.", "Taller de Lógica Combinacional; Instrucciones Generales para Exposiciones, tema de semisumadores y comparadores; Guía Didáctica, p. 13"],
  reloj: ["En el 555 astable ideal, t alto ≈ ln(2)(RA+RB)C y t bajo ≈ ln(2)RBC. El periodo es la suma de ambos tiempos. La frecuencia es el inverso del periodo y el ciclo útil es la proporción del tiempo en alto.", "Laboratorio · Circuitos Lógicos Combinacionales y Señales de Reloj; actividad Aplicaciones del 555"],
  "cazador-unos": ["Un minitérmino vale 1 en una sola fila. Usa un literal directo donde la entrada vale 1 y negado donde vale 0. Para pasar de Σm a ΠM de la misma función, toma los índices complementarios.", "Ecuaciones Booleanas · Formas canónicas"],
  "cazador-ceros": ["Un maxitérmino vale 0 en una sola fila. Usa un literal directo donde la entrada vale 0 y negado donde vale 1. El producto de esos términos permite reconstruir la función.", "Ecuaciones Booleanas · Formas canónicas"],
  "forja-karnaugh": ["Los bordes opuestos son adyacentes en orden Gray. Las celdas X pueden agrandar grupos, sin obligación de cubrirlas. Agrupa unos para SOP y ceros para POS. En POS, una variable fija en 1 aparece negada dentro de la suma.", "Ecuaciones Booleanas · Mapas de Karnaugh de cuatro variables"],
  "torre-contadores": ["Todos los flip-flops de un contador síncrono reciben el mismo reloj. En cascada, una etapa dispara a la siguiente y pueden aparecer estados de paso. El juego usa propagación lógica por etapas y reset ideal.", "Circuitos Secuenciales · Contadores y Laboratorio de Señales de Reloj"],
  "central-estados": ["Moore produce Z según el estado alcanzado. Mealy determina Z con el estado anterior y el bit que entra. Con flip-flops D, la palabra binaria del siguiente estado se conecta a las entradas D.", "Circuitos Secuenciales · Diseño y máquinas de estados"],
  "operacion-apagon": ["Minitérminos, maxitérminos y circuitos equivalentes deben representar la misma tabla. En un MUX, el selector binario define el índice de la entrada elegida. En el flanco activo el registro D captura esa salida.", "Álgebra booleana, circuitos combinacionales y circuitos secuenciales"],
  "convoy-rescate": ["Paridad par significa un total par de unos contando el bit de paridad. En un bus de tres estados, Z equivale a desconectar la salida. La contención aparece si varios dispositivos conducen el bus al mismo tiempo.", "Sistemas de numeración, códigos y salidas de tres estados"],
  "taller-jk": ["Para una transición 0→0 se requiere J=0, K=X. Para 0→1, J=1, K=X. Para 1→0, J=X, K=1. Para 1→1, J=X, K=0. La X de excitación significa que ese valor puede elegirse al simplificar. El rango Legendario obliga a recuperar también los estados sin usar.", "Ejemplo y ejercicio de diseño de circuitos secuenciales de las diapositivas aportadas"],
  "sensor-miente": ["Los bits definen el tamaño del escalón de amplitud, ΔV = rango / 2ᴺ. El muestreo define qué frecuencias se pueden reconstruir en banda base. Para un solo tono ideal, usa fs > 2f si quieres conservar ese tono. Si se pliega, su alias queda entre 0 y fs/2.", "Conversión analógico-digital · Muestreo y cuantización"],
};
