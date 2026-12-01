# Cómo preparar tu propia hoja de estilo · SI Agents

Esta guía explica cómo cambiar los colores del PDF que te entrega SI Agents. Si no subes nada, la app usa el estilo por defecto **SI Agents – Verde Selva (Valeria)**. También puedes elegir uno de los 5 estilos listos de la lista.

## 1. ¿Qué es una hoja de estilo?

Es un archivo de texto pequeño (termina en **.css**) que le dice a la app **qué colores usar** en tu tarea. Una hoja de estilo no cambia el contenido, solo los colores.

## 2. ¿Qué controla en tu PDF?

La app lee **7 colores**. Cada uno se usa en un lugar fijo del PDF:

| Variable | Dónde aparece en el PDF |
|---|---|
| `--pdf-top` | Fondo de la página, parte de arriba (también la portada) |
| `--pdf-bottom` | Fondo de la página, parte de abajo. Entre los dos se forma un degradado |
| `--pdf-panel` | Tarjetas, tablas, recuadros de la portada y filas de tabla |
| `--pdf-accent` | Títulos, "Agents" del encabezado, encabezados de tabla y marcos |
| `--pdf-accent2` | Subtítulos de sección ("2. Supuestos", "6. Notas"), líneas y la ola del pie de página |
| `--pdf-button` | Cifras destacadas, totales de tabla, "Puntos clave" y el botón |
| `--pdf-text` | Texto normal y datos de las tablas |

**Lo que todavía no se puede cambiar:** las fuentes (el PDF siempre usa Inria Serif para títulos y Roboto Flex para el texto), el logo y el acomodo de la portada. Si los escribes en tu archivo, la app los ignora sin romper nada.

## 3. Formatos que acepta la app

- **.css** (recomendado). La app lee los colores exactos que escribas.
- **.txt** con el mismo contenido que un .css. Funciona igual.
- **Imagen (.png, .jpg) o PDF** de algo cuyo estilo te guste, por ejemplo un póster. El agente mira la imagen y saca una paleta parecida. Es menos exacto que un .css.
- Tamaño máximo: 200 KB para .css o .txt, y 5 MB para imagen o PDF.
- **No uses Word (.doc o .docx).** El selector te deja elegirlos, pero hoy la app no saca colores de ellos y se queda con el estilo por defecto.

## 4. Plantilla lista para copiar

Copia este texto en un archivo nuevo y guárdalo como `mi-estilo.css`. También está en el archivo **plantilla_hoja_de_estilo.css**.

```css
/* SI Agents · PLANTILLA de hoja de estilo
   Cambia SOLO los 7 colores (formato #RRGGBB). */
:root {
  --pdf-top:     #FFF5E4;  /* Fondo de la página (arriba) */
  --pdf-bottom:  #FFD1D1;  /* Fondo de la página (abajo) */
  --pdf-panel:   #FFE3E1;  /* Tarjetas, tablas y recuadros */
  --pdf-accent:  #A3243C;  /* Títulos y encabezados de tabla */
  --pdf-accent2: #9A3650;  /* Subtítulos de sección y líneas */
  --pdf-button:  #A8283F;  /* Cifras destacadas, totales y botón */
  --pdf-text:    #3D2328;  /* Texto normal */
}
```

## 5. Paso a paso

1. **Elige tu paleta.** Busca una en [Color Hunt](https://colorhunt.co), [Coolors](https://coolors.co/palettes/trending) o [Adobe Color](https://color.adobe.com/es/explore). Copia los códigos que empiezan con `#`.
2. **Abre un editor de texto sencillo.** Puede ser el Bloc de notas (Windows), TextEdit en modo texto sin formato (Mac) o una app de notas que guarde .txt en el celular. No uses Word.
3. **Pega la plantilla** y cambia los 7 códigos. Usa siempre 6 caracteres después del `#`, por ejemplo `#1B262C`.
4. **Guarda el archivo** con un nombre que termine en `.css`, por ejemplo `estilo-ana.css`. Si tu editor solo guarda `.txt`, también funciona.
5. **Revisa el contraste.** Antes de subirlo, pon tu color de texto y tu color de fondo en el [verificador de contraste de WebAIM](https://webaim.org/resources/contrastchecker/). Debe decir **Pass** en "WCAG AA" (4.5:1 o más). Revisa también `--pdf-accent` y `--pdf-button` contra tu fondo y tu panel, porque también son texto.
6. **Súbelo a la app** (ver la sección 6) y genera tu tarea.
7. **Revisa el PDF.** Si algo no se lee bien, ajusta el color y vuelve a subir el archivo.

## 6. Cómo arrastrarla a la app

1. Abre SI Agents y llena tus archivos y tu prompt como siempre.
2. Busca el recuadro **✦ Hoja de estilo**.
3. **En computadora:** arrastra tu archivo `.css` desde la carpeta y suéltalo dentro del recuadro. **En celular:** toca el recuadro y elige el archivo.
4. El nombre de tu archivo aparece en el recuadro en lugar de "SI Agents – Verde Selva (Valeria)". Eso confirma que se cargó.
5. Toca **Generar tarea**. Tu estilo se aplica encima del estilo elegido, así que tus colores siempre ganan.

## 7. Consejos

- **Fondo claro, texto oscuro (o al revés).** Nunca pongas texto gris claro sobre fondo blanco ni azul marino sobre negro.
- **No hace falta poner los 7 colores.** Si solo cambias algunos, la app conserva los del estilo por defecto para el resto. Si solo pones el fondo, la app elige sola un texto blanco o casi negro para que se lea.
- **Dos colores de fondo parecidos** (`--pdf-top` y `--pdf-bottom`) se ven más elegantes que dos muy distintos.
- **El panel debe parecerse al fondo**, pero un poco más claro o más oscuro, para que las tablas se distingan.
- **Para títulos, usa un solo color fuerte** de tu paleta (`--pdf-accent`) y repítelo.
- **Prueba primero con un estilo de la lista** y luego cambia uno o dos colores. Los 5 estilos listos también son archivos .css que puedes descargar y editar.
- **Si algo sale mal,** borra la hoja (o vuelve a cargar la página) y la app regresa al estilo por defecto.

## 8. Estilos listos en la lista

| Estilo | Para | Fondo | Panel | Títulos | Acento | Texto |
|---|---|---|---|---|---|---|
| SI Agents – Verde Selva (Valeria) | Por defecto | #00112D → #1A2613 | #0B334F | #CB9A47 | #FECE61 | #FFFFFF |
| Rosa Melocotón | Chicas | #FFF5E4 → #FFD1D1 | #FFE3E1 | #A3243C | #A8283F | #3D2328 |
| Rosa Algodón | Chicas | #F9F5F6 → #FDCEDF | #F8E8EE | #8E2453 | #9C2760 | #3A2430 |
| Rosa Lavanda | Chicas | #F6F6F6 → #FFE2E2 | #FFFFFF | #5B5878 | #9E3A5A | #2E2C40 |
| Azul Noche | Chicos | #1B262C → #0F4C75 | #13364F | #7CC4F2 | #BBE1FA | #FFFFFF |
| Azul Acero | Chicos | #F9F7F7 → #DBE2EF | #FFFFFF | #112D4E | #112D4E | #1B2533 |

![Vista previa de los estilos](si-agents_estilos_preview.png)
