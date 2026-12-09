function guide(concept, steps, demo) {
  return {concept, steps, demo};
}

export const gameGuides = {
  bateria: guide(
    "Cada posición binaria vale el doble que la de su derecha. Un bit en 1 aporta su peso al total.",
    ["Lee cuántas unidades pide la estación. Si el código empieza con 0x, está en hexadecimal.",
      "Enciende las celdas que sumen esa cantidad y mira el indicador de carga.",
      "Envía la energía cuando el total coincida. En rangos altos, suma primero las dos lecturas."],
    [
      [["Pedido 14", "Pesos 8 / 4 / 2 / 1"], "Ejemplo de cuatro celdas. Empieza por el mayor peso que cabe en 14."],
      [["8 + 4 + 2", "1 apagado"], "Activa 8, 4 y 2. El peso 1 haría que la carga se pase del objetivo."],
      [["Bits 1110", "Total 14"], "Lee los interruptores de izquierda a derecha. Ese código representa la carga correcta."],
    ],
  ),
  reparacion: guide(
    "Una compuerta aplica una regla a sus entradas. Dos circuitos son equivalentes si sus salidas coinciden para todas las combinaciones.",
    ["Selecciona un módulo y lee de dónde toma sus entradas. G1, G2 y G3 son salidas de otros módulos.",
      "Instala una compuerta en cada módulo y pulsa Lanzar pulsos.",
      "Compara Salió con Objetivo. Usa la primera fila que falla para decidir qué módulo cambiar."],
    [
      [["A=0", "B=1", "Objetivo=1"], "Tomemos una fila de prueba. Queremos una salida alta aunque A esté en cero."],
      [["AND", "Salida=0"], "AND sólo da 1 cuando las dos entradas valen 1. Aquí falla."],
      [["OR", "Salida=1"], "OR sí pasa esta prueba. Todavía faltan las demás filas antes de dar por reparado el circuito."],
    ],
  ),
  aduana: guide(
    "Las barreras producen bits según estén tapadas. Un ADC convierte la lectura en un código entero que puedes clasificar con umbrales.",
    ["En los primeros rangos lee las barreras S1, S2 y S3. Cada barrera tapada vale 1.",
      "Compara el patrón con la guía de fichas y elige el buzón.",
      "Cuando uses ADC, pon un límite entre cada par de clases y pulsa Despachar ficha. Usa los intervalos completos de la guía."],
    [
      [["S1=1", "S2=1", "S3=0"], "Una ficha bloquea dos barreras. Busca su patrón o su regla en la guía."],
      [["L=3", "H=8", "Código=5"], "En un ejemplo con ADC, los límites separan los códigos menores de 3, del 3 al 7, y desde 8."],
      [["3 ≤ 5 < 8", "Buzón medio"], "El código cae en el intervalo central. Despacha y comprueba las demás fichas con los mismos límites."],
    ],
  ),
  spectral: guide(
    "Una fila de la tabla tiene una dirección binaria. Σm enumera filas donde F vale 1 y ΠM las filas donde F vale 0.",
    ["Lee el símbolo Σm o ΠM y la lista de índices de la transmisión.",
      "Ajusta los bits de dirección o toca el canal correspondiente. Pulsa Enviar pulso.",
      "Marca todos los canales de la lista. Si colocaste uno de más, sintonízalo y retira el pulso."],
    [
      [["ΠM(3, 5)", "F=0 en 3 y 5"], "En esta transmisión se buscan ceros. Los números indican las filas, no los valores de salida."],
      [["011", "Canal 3"], "Convierte 3 a binario y envía un pulso en ese canal."],
      [["101", "Canal 5"], "Sintoniza 5 y envía el segundo pulso. El resto de los canales queda sin marcar."],
    ],
  ),
  orbit: guide(
    "En Karnaugh, las celdas contiguas difieren en un solo bit. El mapa se envuelve, así que sus bordes opuestos también son vecinos.",
    ["Elige una plantilla, por ejemplo 2 × 1, y mueve su origen hasta los unos que quieres agrupar.",
      "Fija el grupo si cubre al menos un uno nuevo y no pisa ningún cero. Puedes incluir X.",
      "Cubre todas las luces con el presupuesto de grupos. Retira el último grupo si otra plantilla aprovecha mejor el espacio."],
    [
      [["Fila AB=10", "Columnas C=0 y C=1"], "Supón que las dos celdas de esta fila valen 1. Una plantilla de 2 × 1 cubre ambas."],
      [["100 · 101", "C cambia"], "C toma los dos valores dentro del mismo grupo y desaparece del producto."],
      [["A=1", "B=0", "A B′"], "A y B se mantienen. El término que aporta este grupo es A B′."],
    ],
  ),
  "forja-karnaugh": guide(
    "Un grupo de Karnaugh es un rectángulo con 1, 2, 4, 8 o 16 celdas. Agrupa unos para SOP y ceros para POS. Puedes usar X para agrandar el grupo.",
    ["Lee si el rango pide suma de productos o producto de sumas.",
      "Toca sólo las celdas del grupo y pulsa Fijar grupo. Recuerda que se puede cerrar a través de un borde.",
      "Valida el circuito cuando todas las celdas objetivo estén cubiertas. En el último rango también se comprueba el número de literales."],
    [
      [["Filas AB = 00 y 01", "Columnas CD = 11 y 10"], "En este mapa aparte, los cuatro cruces de esas filas y columnas valen 1."],
      [["Selecciona 2, 3, 6 y 7", "Fijar grupo"], "Las cuatro celdas forman un rectángulo 2 × 2. B y D cambian dentro del grupo."],
      [["A=0 y C=1", "SOP A′ C", "POS (A + C′)"], "Si agrupas unos, el producto es A′ C. Si esas mismas posiciones fueran ceros, la suma sería (A + C′)."],
    ],
  ),
  "cazador-unos": guide(
    "Un minitérmino es un producto que vale 1 en una fila concreta. El bit 0 da un literal negado y el bit 1, uno directo.",
    ["Conecta las filas cuyo valor es 1. Si ves Σm, usa los índices. Si ves ΠM, usa sus filas complementarias.",
      "Pulsa Verificar conexiones. En cada fila aceptada, elige un literal para cada variable.",
      "Instala todos los productos para armar la suma de minitérminos."],
    [
      [["Fila 110", "Índice 6", "F=1"], "Esta fila forma parte de la lista Σm. A y B están en 1 y C está en 0."],
      [["A", "B", "C′"], "Elige las tres polaridades para que todos los literales valgan 1 en esa fila."],
      [["A B C′", "m₆=1 en 110"], "El producto sólo se activa con la combinación 110."],
    ],
  ),
  "cazador-ceros": guide(
    "Un maxitérmino es una suma que vale 0 en una fila concreta. El bit 0 da un literal directo y el bit 1, uno negado.",
    ["Conecta las filas cuyo valor es 0. Si ves ΠM, usa los índices. Si ves Σm, toma las filas que faltan.",
      "Pulsa Verificar conexiones. En cada fila aceptada, elige los literales que se apagan en esa combinación.",
      "Instala esas sumas. Su producto será cero cuando se anule cualquiera de ellas."],
    [
      [["Fila 101", "Índice 5", "F=0"], "Los tres literales de esta suma deben resultar cero en 101."],
      [["A′", "B", "C′"], "Invierte A y C porque están en 1. B ya vale 0."],
      [["(A′ + B + C′)", "M₅=0 en 101"], "Con esos literales, la suma sólo es cero en la fila 101."],
    ],
  ),
  marquesina: guide(
    "En BCD, cuatro bits describen un dígito decimal de 0 a 9. En el tablero, a–g nombran las siete barras que dibujan ese dígito.",
    ["Lee el número pedido. En los rangos que muestran BCD, conviértelo a un dígito decimal.",
      "Toca los segmentos necesarios y observa el número que estás formando.",
      "Pulsa Encender letrero. Usa el recuento de segmentos que faltan o sobran para corregir."],
    [
      [["BCD 0001", "Dígito 1"], "0001 representa el número uno en este dígito."],
      [["b arriba a la derecha", "c abajo a la derecha"], "Enciende las dos barras derechas. La barra central no hace falta."],
      [["b + c", "Letrero 1"], "Verifica la forma que ves antes de energizar el letrero."],
    ],
  ),
  enrutador: guide(
    "Un MUX elige una de varias entradas. Un DEMUX entrega una entrada a una de varias salidas. Los bits selectores indican el índice.",
    ["Lee el origen y el destino de la carga. El rango te indica si ajustas un MUX, un DEMUX o ambos.",
      "Convierte cada número de canal a binario. Coloca sus bits en el banco de selectores correspondiente.",
      "Comprueba la ruta encendida y pulsa Despachar. Ajusta los bits si la carga llegó al canal equivocado."],
    [
      [["Origen I2", "MUX=10"], "En un tablero de cuatro canales, el selector 10 conduce la entrada 2."],
      [["Dest. Y3", "DEMUX=11"], "El segundo selector es independiente. Pon 11 para abrir la salida 3."],
      [["I2 → canal común → Y3"], "Cuando ambos lados coinciden con la orden, despacha el paquete."],
    ],
  ),
  grua: guide(
    "En un sumador, S vale una unidad y Cout, dos. Un comparador decide con el primer bit distinto empezando por el de mayor peso.",
    ["En modo suma, lee A y B e incluye Cin si el tablón lo muestra.",
      "Coloca los bits S y Cout en la bandeja y despacha la carga.",
      "En modo comparación, elige menor, igual o mayor. Sigue desde el bit más significativo hasta hallar una diferencia."],
    [
      [["A=1", "B=0", "Cin=1"], "El sumador completo incorpora el acarreo que viene de la etapa anterior."],
      [["1 + 0 + 1 = 2", "Cout=1", "S=0"], "Dos se escribe 10 en binario. La salida se lee Cout, S."],
      [["1010 frente a 1001", "1010 > 1001"], "En comparación, coinciden los dos primeros bits. La siguiente diferencia decide."],
    ],
  ),
  "pulso-faro": guide(
    "Un flip-flop conserva Q entre flancos activos. D copia. T alterna cuando vale 1. En JK, 11 alterna y 00 conserva. El SR de este juego marca X en la combinación prohibida.",
    ["Lee el tipo de flip-flop, la Q inicial y el patrón que debe mostrar el faro.",
      "Ajusta las entradas para obtener el próximo bit y pulsa el reloj. En los rangos con dos flancos, identifica cuál es activo.",
      "Lee Q en el faro. Cuando falle un pulso, usa el resultado que muestra el tablero para ajustar la siguiente jugada."],
    [
      [["Tipo T", "Q=0", "Objetivo Q=1"], "Necesitas invertir la salida en el próximo flanco activo."],
      [["T=1", "Antes del flanco Q=0"], "Cambiar T prepara la entrada. La salida todavía conserva su valor."],
      [["Flanco activo", "Q pasa a 1"], "Ahora sí cambia la salida. Con T=0 en el siguiente flanco, quedaría en 1."],
    ],
  ),
  "tren-binario": guide(
    "Un registro mueve todos los bits al mismo tiempo con cada pulso. En este tren, el bit nuevo entra por la izquierda.",
    ["Lee la carga objetivo y el número exacto de pulsos permitidos.",
      "Elige Cargar 0 o Cargar 1 y pulsa. Si la entrada es automática, observa qué bit llega antes de accionar el reloj.",
      "Compara los vagones con la palabra objetivo. Usa Deshacer pulso si un bit quedó en la posición equivocada."],
    [
      [["Vagones 010", "Cargar 1"], "La palabra inicial del ejemplo es 010 y entra un 1 por la izquierda."],
      [["010 → 101", "Un pulso"], "El 0 derecho sale. Los dos bits restantes se mueven a la derecha y el 1 nuevo entra."],
      [["101 → 010", "Cargar 0 y pulsar"], "La posición depende del orden de entrada. Cuenta los pulsos, incluso si el patrón que quieres aparece antes."],
    ],
  ),
  reloj: guide(
    "El 555 astable genera una onda periódica. El periodo es tiempo alto más tiempo bajo. La frecuencia es 1/T y el ciclo útil indica la fracción en alto.",
    ["Compara Tu señal con la onda objetivo en la misma escala horizontal.",
      "Prueba las resistencias o el capacitor que el rango permita cambiar. Mira tanto la frecuencia como el porcentaje encendida.",
      "Pulsa Enviar señal cuando las dos formas de onda coincidan. Completa todas las ondas del rango."],
    [
      [["T=20 ms", "Alto=12 ms", "f=50 Hz"], "En este ejemplo, la baliza está encendida durante el 60 % de su periodo."],
      [["Duplica C", "T=40 ms", "Alto=24 ms"], "Si las resistencias siguen iguales, el capacitor hace que ambos tiempos duren el doble."],
      [["f=25 Hz", "Ciclo útil=60 %"], "La onda es más lenta, pero mantiene la misma proporción de tiempo encendida."],
    ],
  ),
  "torre-contadores": guide(
    "Un contador módulo N recorre N estados estables. En uno síncrono los bits reciben el mismo reloj. En cascada pueden aparecer estados breves antes de estabilizarse.",
    ["Lee si el contador sube o baja, el módulo y la palabra inicial.",
      "Ajusta los bits de Predicción Q hasta formar el siguiente estado estable y pulsa Probar predicción.",
      "Usa Avanzar reloj para ver la propagación. Pasa a la siguiente prueba al estabilizarse."],
    [
      [["Módulo 16", "Ascendente", "Q=1011"], "El siguiente número estable después de 11 es 12."],
      [["Predicción 1100", "Síncrono 1011 → 1100"], "En el modelo síncrono los tres bits que necesitan cambiar lo hacen en el mismo flanco."],
      [["Cascada 1011 → 1010 → 1000 → 1100"], "En cascada puedes ver pasos intermedios. La predicción que se evalúa es 1100."],
    ],
  ),
  "central-estados": guide(
    "Cada estado almacena cuánto del patrón llevas reconocido. Moore decide la salida por el estado. Mealy usa el estado y el bit que acaba de entrar.",
    ["Lee el patrón. S0 recuerda un prefijo vacío, S1 recuerda el primero y así sucesivamente.",
      "Completa la tabla. Si se rompe una coincidencia, conserva el prefijo más largo que todavía coincide al final.",
      "Marca el estado de alarma en Moore o la salida de cada transición en Mealy. Pulsa Simular secuencia."],
    [
      [["Patrón 01", "S0 + 0 → S1"], "El cero recibido coincide con el comienzo del patrón. La máquina recuerda ese cero."],
      [["S1 + 0 → S1"], "Otro cero no completa el patrón, pero sí puede ser el inicio de una coincidencia nueva."],
      [["Ahora entra 1", "Sale Z=1"], "En Moore se entra al estado que representa 01. En Mealy la transición que completa 01 produce la alarma."],
    ],
  ),
  "operacion-apagon": guide(
    "Una misma función se puede representar en una tabla, en Karnaugh, con compuertas o un MUX. El flip-flop D guarda la salida de esa función.",
    ["Selecciona las filas que pide Σm o ΠM y agrúpalas en el mapa.",
      "Elige una expresión equivalente y asigna cada salida de la tabla a la entrada D correspondiente del MUX.",
      "Para cada selector A B, predice Q y da el flanco. La misión termina cuando la traza completa coincide."],
    [
      [["Función A", "F=0, 0, 1, 1"], "En orden 00, 01, 10, 11 se encienden las dos filas con A=1."],
      [["Σm(2, 3)", "Karnaugh → A"], "Agrupa las celdas vecinas 10 y 11. B cambia y desaparece de la expresión."],
      [["D0–D3=0011", "Selector 10", "Q=1 al dar flanco"], "10 selecciona D2. El flip-flop copia su valor después del flanco."],
    ],
  ),
  "convoy-rescate": guide(
    "La paridad cuenta unos, el comparador decide una ruta y un bus compartido sólo debe tener una salida habilitada. Z significa alta impedancia.",
    ["Convierte la palabra a binario. Ajusta el bit de paridad hasta obtener el total par o impar que se pide.",
      "Calcula la carga en binario y compárala con la referencia para elegir ruta.",
      "Habilita sólo el equipo que envía la palabra correcta. Verifica el bus y captura el dato en el flanco."],
    [
      [["Palabra 1011", "Paridad par=1"], "Hay tres unos en la palabra. El bit extra hace que el total sea cuatro."],
      [["1011 + 0010 = 1101", "1101 > 1100"], "La carga calculada es 13 y supera por uno a la referencia de este ejemplo."],
      [["Un transmisor", "BUS=1101", "Capturar"], "Con dos emisores hay contención. Con ninguno, el bus queda en Z."],
    ],
  ),
  "taller-jk": guide(
    "Para diseñar con JK, convierte cada transición Q→Q siguiente en entradas J y K. La X indica que ese valor puede quedar libre al simplificar.",
    ["Sigue el ciclo del enunciado y escribe el próximo estado de cada código. Usa XXX para estados libres cuando el rango lo permita.",
      "Completa J y K de cada bit. Agrupa después los unos de los seis mapas e instala una ecuación por entrada.",
      "Da el reloj común a los tres flip-flops y verifica que el ciclo vuelve al inicio."],
    [
      [["Transición de ejemplo 000 → 101", "Q₂: 0→1"], "Estudia sólo Q₂. Esa salida empieza en cero y debe quedar en uno."],
      [["J₂=1", "K₂=X"], "Pon 1 en el mapa J₂ donde el estado actual es 000. En el mapa K₂ pon X en la misma posición."],
      [["Mapas J₂ / K₂", "Reloj común"], "Repite con los demás bits. Las ecuaciones se evalúan con el estado actual antes de que el reloj actualice las tres salidas."],
    ],
  ),
  "sensor-miente": guide(
    "Los bits definen el tamaño de los escalones de amplitud. El muestreo decide cuántas veces por segundo registras la señal y qué frecuencias puedes distinguir.",
    ["Guarda primero tu predicción. La demostración se puede abrir desde el laboratorio.",
      "Mueve sólo un control por vez. Compara la frecuencia aparente y el escalón ideal antes y después del cambio.",
      "Vuelve al inciso. Resuelve una variante sin la gráfica ni la demostración para desbloquear la revancha."],
    [
      [["Entrada 620 Hz", "800 muestras/s", "Aparente 180 Hz"], "En este ejemplo aparte, 620 Hz supera la mitad del muestreo. Las muestras parecen tomadas de un tono más lento."],
      [["8 → 16 bits", "800 muestras/s", "Aparente 180 Hz"], "El escalón baja y las muestras representan mejor la amplitud. Los instantes de muestreo siguen iguales."],
      [["1.600 muestras/s", "Aparente 620 Hz"], "Con el nuevo muestreo, la mitad es 800 Hz. El tono de 620 Hz cabe y se distingue."],
    ],
  ),
};

export const classicGuides = {
  compuertas: guide(gameGuides.reparacion.concept, [
    "En el tutorial mueve A y B para ver cómo cambia la luz. En cada rango, lee primero la misión.",
    "Haz las combinaciones de entrada que pide el reto o instala las puertas si el tablero te da esa opción.",
    "Comprueba el circuito con los pulsos de prueba. Acertar abre la revancha con tiempo.",
  ], gameGuides.reparacion.demo),
  min: guide(gameGuides["cazador-unos"].concept, [
    "Lee el orden de las variables. Convierte el índice a binario cuando el reto da un número de fila.",
    "Arma o elige el producto negando las letras cuyos bits valen 0.",
    "Si el reto pide Σm, marca todas las filas de salida 1. Comprueba tu respuesta.",
  ], gameGuides["cazador-unos"].demo),
  max: guide(gameGuides["cazador-ceros"].concept, [
    "Lee el orden de las variables. Convierte el índice a binario cuando el reto da un número de fila.",
    "Arma o elige la suma negando las letras cuyos bits valen 1.",
    "Si el reto pide ΠM, marca todas las filas de salida 0. Comprueba tu respuesta.",
  ], gameGuides["cazador-ceros"].demo),
  flip: guide(gameGuides["pulso-faro"].concept, [
    "Identifica el tipo de flip-flop y copia la salida Q inicial del reto.",
    "Lee las entradas y aplica la regla en el flanco activo. Si no hay flanco activo, repite el último Q.",
    "Completa la secuencia o elige el circuito del contador, según el rango. La revancha con tiempo se habilita al acertar.",
  ], gameGuides["pulso-faro"].demo),
  tabla: guide(
    "Cada fila de una tabla representa una combinación de entradas. La salida se calcula con la regla escrita en el reto.",
    ["Lee la expresión, la compuerta o la condición que se da al empezar.",
      "Calcula una fila cada vez. Completa los bits, corrige filas o elige la expresión, según el tablero.",
      "Comprueba todas las filas. Cuando aciertes, podrás intentar la revancha con tiempo."],
    [
      [["A=1", "B=0", "Regla A AND B"], "Sustituye los valores de la fila en la regla."],
      [["1 AND 0", "F=0"], "AND exige dos unos. En esta fila, la salida vale cero."],
      [["A=1", "B=1", "F=1"], "En la fila con dos unos, la salida cambia a 1."],
    ],
  ),
};
