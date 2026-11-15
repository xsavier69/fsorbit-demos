# Guía de diseño — Demos FS Orbit

Cómo se toman las decisiones visuales. Se lee junto al `CLAUDE.md`, antes
de escribir una línea de CSS.

---

## El modo: persuadir

Estas páginas no son una herramienta que alguien usa ni documentación que
alguien lee. El visitante llega, decide y actúa: llama, reserva, escribe por
WhatsApp. **El diseño es el producto.**

Eso cambia las prioridades. En una app la contención gana; acá hay que
ganarse la atención en el primer viewport. Pero ganársela con carácter, no
con ruido.

---

## Proceso: plan antes que código

No abras el editor todavía. Primero escribí un plan corto:

**1. Identificá el sujeto.** Qué es este negocio, quién entra a la página, y
qué tiene que pasar para que la visita valga. Una clínica dental a la que
llegan pacientes con dolor no se diseña como una pastelería a la que llegan
a encargar una torta de cumpleaños.

**2. Proponé los tokens.** Cuatro a seis colores con hex, una o dos
tipografías con su rol, y un concepto de layout en una frase.

**3. Revisá el plan contra el brief.** Preguntate: *¿habría producido esto
mismo para cualquier otro negocio del rubro?* Si la respuesta es sí, esa
parte hay que rehacerla. Decí qué cambiaste y por qué.

**4. Recién ahí, el código.**

El paso 3 es el que separa una demo que impresiona de una que parece
plantilla. No lo saltes.

---

## Defaults que delatan trabajo automático

Estos rasgos aparecen sin importar el tema, y por eso se leen como generados.
Todos son legítimos para algún brief; el problema es usarlos por inercia.

**Paletas y estilos gastados:**
- Fondo crema (~`#F4F1EA`) con serif de alto contraste y acento terracota
  (~`#D97757`)
- Fondo casi negro con un único acento verde ácido o bermellón
- Layout tipo periódico: filetes finos, radio cero, columnas densas
- El kit de tarjetas SaaS: todo picado en tarjetas idénticas, un mismo radio
  para todo sin importar jerarquía, la misma sombra gris suave debajo de
  cada una, degradados como decoración

**Chrome de plantilla:**
- Etiqueta en MAYÚSCULAS con tracking sobre cada título
- Cadenas de metadatos unidas con puntos medios (`A · B · C`)
- Etiquetas tipo `PALABRA — fragmento` con em dash espaciado
- Negro tintado (`#0B0B0B`, `#111`) en vez de negro
- Monoespaciada para etiquetas pequeñas de datos
- Flecha `→` pegada al texto de botones y enlaces

**Tipografía:**
- Acentuar una sola palabra del titular en itálica, bold u otro color
- MAYÚSCULAS para etiquetas
- Etiquetas tipográficas innecesarias encima del contenido

**Movimiento:**
- Entrada fade-and-slide-up en cada sección al hacer scroll
- Transición hover en todas las tarjetas

Cuando el brief define una dirección, el brief manda — incluso si pide algo
de esta lista. El problema es gastar la libertad en el default.

---

## Dirección visual por rubro

Punto de partida, no molde. Si el negocio ya tiene identidad, la identidad
manda.

**Odontología y salud.** El visitante suele llegar con ansiedad o dolor. El
trabajo del diseño es bajar esa temperatura: mucho blanco, contraste
moderado, azules o verdes fríos, radios medios. Evitá lo clínico frío
—azul corporativo con stock de dientes— y lo excesivamente cálido, que se
lee poco profesional. La tipografía tiene que ser impecablemente legible;
acá no es donde se experimenta.

**Legal y contable.** Se vende criterio y solidez. Azul profundo, gris
pizarra o verde inglés. Radios chicos o nulos. Es el único rubro donde una
serif en titulares suma de verdad, porque comunica permanencia. Densidad de
texto mayor que el resto: el visitante viene a leer.

**Hotelería.** El único rubro donde la fotografía manda por encima de todo.
Si hay fotos buenas, el diseño se corre y las deja hablar. Si no las hay,
compensá con tipografía grande y paleta cálida, y no metas stock. Tierras,
verdes profundos, dorados apagados. Radios generosos.

**Gastronomía y pastelería.** El que más puede permitirse carácter.
Tipografía con personalidad, colores saturados, apetito. Un layout más
irregular funciona bien acá y sería un error en legal.

**Estética y spa.** Aire, mucho aire. Rosados apagados, nudes, lavanda.
Tipografía liviana, radios grandes, espaciado generoso. El error típico es
saturar: en este rubro el vacío es el lujo.

**Veterinaria.** Cálido y cercano sin caer en infantil. Verdes o naranjas
medios. El visitante puede estar preocupado por su animal, así que la
información de urgencias tiene que estar visible sin buscarla.

**Gimnasio.** Alto contraste, negro con un acento saturado, tipografía
condensada y pesada. Es donde la agresividad visual es correcta.

**Ferretería y taller.** Industriales: naranja, amarillo, gris. Radios
chicos. Prioridad absoluta a legibilidad y a que el teléfono se vea.
Elegancia no es el objetivo.

**Inmobiliaria.** Neutros sobrios con un acento único. Se parece más a
legal que a gastronomía.

---

## Tipografía

Una familia, o dos claramente distintas. Nunca tres.

**Elegí a conciencia.** No la que usarías por reflejo en cualquier proyecto.
La tipografía carga la personalidad de la página más que el color.

**Escala clara.** Los tokens de `base.css` (`--t-xs` a `--t-4xl`) siguen una
razón de 1.25. Usalos; no inventes tamaños intermedios.

**Medida legible.** Menos de 80 caracteres por línea. Las serif toleran
líneas algo más largas y piden algo más de interlineado que las sans.

**El titular es diseño, no solo texto.** Cuando la tipografía funciona como
elemento visual, tratala como tal: tamaño, tracking negativo, quiebre de
línea intencional.

**En móvil manda la legibilidad.** La mayoría abre el link desde el celular,
muchas veces con luz de día. Cuerpo de 16px mínimo, contraste AA real.

---

## Movimiento

Las demos son estáticas y se ven una o dos veces. Eso define el techo: poca
animación, muy bien hecha.

### ¿Debería animarse?

Antes de animar cualquier cosa, respondé por qué. Motivos válidos: dar
feedback a una acción, evitar un cambio brusco, indicar un cambio de estado.
Si el motivo es "queda lindo", no animes.

### Duraciones

| Elemento | Duración |
|---|---|
| Feedback de botón al presionar | 100–160ms |
| Tooltips y popovers chicos | 125–200ms |
| Menús desplegables | 150–250ms |
| Modales y drawers | 200–500ms |

**Todo por debajo de 300ms.** Un menú de 180ms se siente más responsivo que
uno de 400ms. La percepción de velocidad importa tanto como la velocidad.

### Curvas

Usá las variables de `base.css`. Están calibradas más fuerte que las nativas
de CSS, que son demasiado suaves para sentirse intencionales.

- Entra o sale algo → `--curva-salida` (arranca rápido, se siente inmediato)
- Se mueve o transforma en pantalla → `--curva-estandar`
- Cambio de color o hover → `--curva-suave`

**Nunca `ease-in` en interfaz.** Arranca lento justo en el instante en que el
usuario más está mirando.

### Reglas concretas

- `transform: scale(0.97)` en `:active` de todo lo presionable. Feedback
  instantáneo, la interfaz se siente viva.
- **Nunca animar desde `scale(0)`.** Nada en el mundo real aparece de la
  nada. Empezá en `0.95` combinado con opacidad.
- **Propiedades explícitas, nunca `transition: all`.** Anima cosas que no
  querés y cuesta rendimiento.
- **Transiciones antes que keyframes** para cualquier cosa que se pueda
  disparar rápido. Las transiciones se pueden interrumpir a mitad de camino;
  los keyframes reinician desde cero.
- Un solo momento orquestado por página. Si tenés `.revelar` en cuatro
  secciones, sacalo de todas.
- `prefers-reduced-motion` siempre respetado. Ya está en `base.css`.

---

## Estructura y jerarquía

**El hero abre con lo más característico del negocio.** No con un titular
genérico. Una pastelería abre distinto que un estudio jurídico, y eso se
decide antes de elegir el color.

**La estructura codifica información, no decora.** Bordes, numeración,
divisores y etiquetas tienen que decir algo del contenido. Los marcadores
numerados (01 / 02 / 03) solo si el contenido realmente es una secuencia.
Una lista de servicios no lo es.

**Gastá la audacia en un solo lugar.** Que un elemento sea lo memorable y el
resto quede disciplinado y callado. Antes de cerrar, sacá un accesorio.

**No todo es una tarjeta.** El reflejo de picar cada sección en tarjetas
idénticas con el mismo radio y la misma sombra es el tell más visible. Si
tres secciones tienen jerarquía distinta, tienen que verse distinto.

---

## Texto

Las palabras están para que se entienda, no para decorar. La misma
intención y la misma economía que aplicás al espaciado.

- **Voz activa y concreta.** Un botón dice qué pasa al tocarlo: "Pedir
  turno", no "Enviar".
- **Sin relleno.** Nada de "bienvenidos a nuestra página" ni "somos una
  empresa comprometida con la excelencia". Ocupan espacio y no dicen nada.
- **Nombrá las cosas como las nombra el cliente**, no como las nombraría el
  negocio internamente.
- **Nunca inventes datos.** Ni horarios, ni servicios, ni años de
  trayectoria, ni precios. Lo que no está en el brief va como placeholder
  visible: `[AÑOS DE TRAYECTORIA POR CONFIRMAR]`.

Ese último punto no es solo criterio de diseño. Mandarle a un dentista una
página que lista tratamientos que no ofrece arruina la conversación antes
de empezarla.

---

## Piso de calidad

Sin anunciarlo, toda demo cumple:

- [ ] Responsive real, probado a 375px
- [ ] Foco de teclado visible
- [ ] Contraste AA en todo texto
- [ ] `prefers-reduced-motion` respetado
- [ ] HTML semántico
- [ ] Área táctil de 44px mínimo
- [ ] Carga sin salto de layout mientras entran las fuentes

---

## Skills disponibles

Si están instaladas en tu Claude Code, aplican directo:

| Skill | Cuándo |
|---|---|
| `impeccable` | Dirección de diseño, crítica, auditoría, subir el nivel de algo que salió tibio |
| `frontend-design` | Dirección estética y tipográfica al arrancar una demo |
| `emil-design-eng` | Decisiones de animación y detalles de componente |
| `apple-design` | Movimiento físico, gestos, materiales |
| `animate` | Implementar una animación desde cero |
| `review-animations` | Revisar movimiento ya escrito |

Para una demo típica, `frontend-design` al planear y `emil-design-eng` al
pulir alcanzan.
