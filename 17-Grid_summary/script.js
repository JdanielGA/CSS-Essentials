/* VARIABLES GLOBALES */
const gridContainer = document.getElementById('grid-container');
const explanationText = document.getElementById('explanation-text');
const cssOutput = document.getElementById('css-output');
let selectedItem = null;

/* CONFIGURACIÓN INICIAL */
document.addEventListener('DOMContentLoaded', () => {
    updateGrid();
});

/* FUNCIÓN PRINCIPAL: ACTUALIZAR EL GRID Y EXPLICACIONES */
function updateGrid() {
    // 1. Leer valores de los inputs
    const cols = document.getElementById('g-columns').value;
    const rows = document.getElementById('g-rows').value;
    const gap = document.getElementById('g-gap').value;
    const justifyItems = document.getElementById('justify-items').value;
    const alignItems = document.getElementById('align-items').value;
    const justifyContent = document.getElementById('justify-content').value;
    const alignContent = document.getElementById('align-content').value;
    const autoFlow = document.getElementById('auto-flow').value;

    // 2. Aplicar estilos al contenedor
    gridContainer.style.gridTemplateColumns = cols;
    gridContainer.style.gridTemplateRows = rows;
    gridContainer.style.gap = `${gap}px`;
    gridContainer.style.justifyItems = justifyItems;
    gridContainer.style.alignItems = alignItems;
    gridContainer.style.justifyContent = justifyContent;
    gridContainer.style.alignContent = alignContent;
    gridContainer.style.gridAutoFlow = autoFlow;

    // Actualizar visualizador de rango
    document.getElementById('gap-val').innerText = `${gap}px`;

    // 3. Generar Explicación Dinámica
    let explanation = "";

    // Explicación de Columnas
    if (cols.includes('repeat')) {
        explanation += "Estás usando <code>repeat()</code>, lo cual crea patrones repetitivos de columnas automáticamente. ";
        if (cols.includes('auto-fit') || cols.includes('auto-fill')) {
            explanation += "Con <code>auto-fit/fill</code>, el grid es <strong>responsivo</strong>: crea tantas columnas como quepan sin necesidad de media queries. ";
        }
    } else if (cols.includes('fr')) {
        explanation += "Usar <code>fr</code> (fracción) distribuye el espacio disponible proporcionalmente. ";
    } else {
        explanation += "Estás definiendo columnas con tamaños fijos o automáticos. ";
    }

    // Explicación de Alineación
    if (justifyItems !== 'stretch' || alignItems !== 'stretch') {
        explanation += `<br>Los ítems se están alineando dentro de sus celdas usando <strong>${justifyItems}</strong> (horizontal) y <strong>${alignItems}</strong> (vertical). `;
    }

    // Explicación de Flujo
    if (autoFlow === 'row dense') {
        explanation += "<br>El modo <strong>Dense</strong> está activado: el grid intentará rellenar huecos vacíos con elementos pequeños que vengan después.";
    }

    explanationText.innerHTML = explanation || "Configuración básica de Grid activa.";

    // 4. Generar Código CSS
    updateCSSOutput();
}

/* FUNCIÓN: ACTUALIZAR ÍTEM SELECCIONADO */
function selectItem(element) {
    // Quitar selección previa
    if (selectedItem) selectedItem.classList.remove('selected');
    
    selectedItem = element;
    selectedItem.classList.add('selected');

    // Activar UI
    document.getElementById('item-controls').classList.remove('disabled');
    document.getElementById('selected-badge').innerText = `Item ${element.innerText}`;
    document.getElementById('selected-badge').classList.add('active');

    // Leer estilos inline actuales (o computados si no hay inline)
    // Nota: Para simplificar, leemos lo que guardamos en style, si no, vacío
    const s = element.style;
    
    // Parsear valores complejos como "1 / 3"
    const parseGridVal = (val) => val ? val.split(' / ') : ['',''];

    const colVals = parseGridVal(s.gridColumn);
    const rowVals = parseGridVal(s.gridRow);

    document.getElementById('i-col-start').value = colVals[0] || '';
    document.getElementById('i-col-end').value = colVals[1] || '';
    document.getElementById('i-row-start').value = rowVals[0] || '';
    document.getElementById('i-row-end').value = rowVals[1] || '';
    document.getElementById('i-zindex').value = s.zIndex || 0;
    document.getElementById('i-align-self').value = s.alignSelf || 'auto';

    updateCSSOutput();
}

function updateItem() {
    if (!selectedItem) return;

    const colStart = document.getElementById('i-col-start').value;
    const colEnd = document.getElementById('i-col-end').value;
    const rowStart = document.getElementById('i-row-start').value;
    const rowEnd = document.getElementById('i-row-end').value;
    const zIndex = document.getElementById('i-zindex').value;
    const alignSelf = document.getElementById('i-align-self').value;

    // Construir propiedades shorthand
    // Si hay start pero no end, solo poner start. Si hay los dos, "start / end"
    const colProp = (colStart && colEnd) ? `${colStart} / ${colEnd}` : (colStart || '');
    const rowProp = (rowStart && rowEnd) ? `${rowStart} / ${rowEnd}` : (rowStart || '');

    selectedItem.style.gridColumn = colProp;
    selectedItem.style.gridRow = rowProp;
    selectedItem.style.zIndex = zIndex;
    selectedItem.style.alignSelf = alignSelf;

    updateCSSOutput();
    
    // Explicación específica del ítem
    explanationText.innerHTML = `<strong>Editando Item ${selectedItem.innerText}:</strong><br>`;
    if(colProp) explanationText.innerHTML += `Posicionado explícitamente en columnas: <code>${colProp}</code>.<br>`;
    if(zIndex > 0) explanationText.innerHTML += `Elevado en el eje Z (capa ${zIndex}), puede superponerse a otros.`;
}

/* GENERADOR DE CÓDIGO FINAL */
function updateCSSOutput() {
    const s = gridContainer.style;
    
    let css = `.container {
  display: grid;
  grid-template-columns: ${document.getElementById('g-columns').value};
  grid-template-rows: ${document.getElementById('g-rows').value};
  gap: ${s.gap};
  justify-items: ${s.justifyItems};
  align-items: ${s.alignItems};
  justify-content: ${s.justifyContent};
  align-content: ${s.alignContent};
  grid-auto-flow: ${s.gridAutoFlow};
}`;

    if (selectedItem) {
        const is = selectedItem.style;
        css += `\n\n/* Item ${selectedItem.innerText} */
.item-selected {
  grid-column: ${is.gridColumn || 'auto'};
  grid-row: ${is.gridRow || 'auto'};
  z-index: ${is.zIndex || 0};
  align-self: ${is.alignSelf || 'auto'};
}`;
    }

    cssOutput.innerText = css;
}

/* UTILIDADES: AGREGAR/QUITAR ÍTEMS */
function addGridItem() {
    const count = gridContainer.children.length + 1;
    const div = document.createElement('div');
    div.className = 'grid-item';
    div.innerText = count;
    div.onclick = function() { selectItem(this); };
    gridContainer.appendChild(div);
}

function removeGridItem() {
    if (gridContainer.children.length > 0) {
        // Si el que borramos es el seleccionado, limpiar UI
        if (gridContainer.lastElementChild === selectedItem) {
            selectedItem = null;
            document.getElementById('item-controls').classList.add('disabled');
            document.getElementById('selected-badge').innerText = "Ninguno";
        }
        gridContainer.removeChild(gridContainer.lastElementChild);
    }
}

/* UTILIDADES: PRESETS Y HELPERS */
function setInput(id, value) {
    document.getElementById(id).value = value;
    updateGrid();
}

function loadPreset(type) {
    if (type === 'basic') {
        setInput('g-columns', 'repeat(3, 1fr)');
        setInput('g-rows', '100px 100px');
    } else if (type === 'holy-grail') {
        // Simular Holy Grail simplificado en columnas
        setInput('g-columns', '200px 1fr 150px');
        setInput('g-rows', '100px 1fr 50px');
        document.getElementById('g-gap').value = 10;
        document.getElementById('justify-items').value = 'stretch';
    } else if (type === 'gallery') {
        setInput('g-columns', 'repeat(auto-fit, minmax(100px, 1fr))');
        setInput('g-rows', '100px');
        document.getElementById('auto-flow').value = 'row dense';
    }
    updateGrid();
}