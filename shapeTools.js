/* SHAPE STYLE FUNCTIONS */

function applyShapeColorToSelected(){
	let shapes = currentLayer.querySelectorAll('.shape.selected');
    if (shapes.length === 0) return;

    let color = document.getElementById('shapeColorInput').value;

    for (const shape of shapes){
        if (shape.firstChild.tagName === 'svg'){
            shape.firstChild.firstChild.style.fill = color;
        }
        else{
            shape.firstChild.style.backgroundColor = color;
        }
    }
    
    addHistory(true);
}

function applyBorderColorToSelected(){
	let shapes = currentLayer.querySelectorAll('.shape.selected');
    if (shapes.length === 0) return;

    let color = document.getElementById('borderColorInput').value;

    for (const shape of shapes){
        if (shape.firstChild.tagName === 'svg'){
            shape.firstChild.firstChild.setAttribute('stroke', color);
        }
        else{
            shape.firstChild.style.outlineColor = color;
        }
    }
    
    addHistory(true);
}


/* SHAPE TOOL USER INTERFACE EVENTS */

function resetShapeColorInput(shapes){
    const shapeColorInput = document.getElementById('shapeColorInput');

    let color;
    if (shapes[0].firstChild.tagName === "svg") color = shapes[0].firstChild.firstChild.style.fill;
    else color = shapes[0].firstChild.style.backgroundColor;

    for (const shape of shapes){
        if (shape.firstChild.tagName === "svg" && color !== shape.firstChild.firstChild.style.fill){
            shapeColorInput.value = "#000000";
            return;
        }
        else if (shape.firstChild.tagName === "DIV" && color !== shape.firstChild.style.backgroundColor){
            shapeColorInput.value = "#000000";
            return;
        }
    }
    console.log(color)
    shapeColorInput.value = rgbToHex(color);
}

function resetBorderColorInput(shapes){
    const borderColorInput = document.getElementById('borderColorInput');
    const borderColorButton = document.getElementById('borderColorButton').firstChild;

    let color;
    if (shapes[0].firstChild.tagName === "svg") color = shapes[0].firstChild.firstChild.getAttribute('stroke');
    else color = rgbToHex(shapes[0].firstChild.style.outlineColor);

    for (const shape of shapes){
        if (shape.firstChild.tagName === "svg" && color !== shape.firstChild.firstChild.getAttribute('stroke')){
            borderColorInput.value = "#000000";
            borderColorButton.style.outlineColor = "#000000";
            return;
        }
        else if (shape.firstChild.tagName === "DIV" && color !== rgbToHex(shape.firstChild.style.outlineColor)){
            borderColorInput.value = "#000000";
            borderColorButton.style.outlineColor = "#000000";
            return;
        }
    }

    borderColorInput.value = color;
    borderColorButton.style.outlineColor = color;
}