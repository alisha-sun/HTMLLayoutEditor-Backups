/* FONT STYLING FUNCTIONS */

function applyFontToSelected(font){
    let textboxes = currentLayer.querySelectorAll('.textbox.selected');
    if (textboxes.length === 0) return;

    let fontNameInput = document.getElementById('fontNameInput');
    fontNameInput.value = font;
    fontNameInput.style.color = "black";
    fontNameInput.style.fontFamily = font;

    for (const textbox of textboxes) textbox.firstChild.style.fontFamily = font;
    
    document.getElementById('fontDropdown').style.display = "none";
    updateSelectedBorder();
    addHistory(true);
}

function changeFontSizes(amount){
    let textboxes = currentLayer.querySelectorAll('.textbox.selected');
    if (textboxes.length === 0) return;

    let fontSizeInput = document.getElementById('fontSizeInput');
    if (fontSizeInput.value === ""){
        for (const textbox of textboxes){
            let newSize = parseFloat(textbox.firstChild.style.fontSize) + amount;
            if (newSize > 0) textbox.firstChild.style.fontSize = newSize + "px";
        }
        updateSelectedBorder();
        addHistory(true);
    }
    else{
        let newSize = parseFloat(fontSizeInput.value) + amount;
        if (newSize > 0) fontSizeInput.value = newSize;
        else fontSizeInput.value = 1;
        applyFontSizeToSelected();
    }
}
function applyFontSizeToSelected(){
    let textboxes = currentLayer.querySelectorAll('.textbox.selected');
    if (textboxes.length === 0) return;

    let size = document.getElementById('fontSizeInput').value + "px";
    for (const textbox of textboxes){
        textbox.firstChild.style.fontSize = size;
    }
    updateSelectedBorder();
    addHistory(true);
}

function applyTextColorToSelected(){
    if (selectedObjects.length === 0) return;
    else if (selectedObjects.length === 1){
        if (selectedObjects[0].classList.contains('textbox')){
            applyTextColor(selectedObjects[0].firstChild);
            addHistory(true);
            return;
        }
        else{
            return;
        }
    }
    for (const object of selectedObjects){
        if (object.classList.contains('textbox')){
            object.firstChild.contentEditable = "true";
            applyTextColor(object.firstChild);
            object.firstChild.contentEditable = "false";
            window.getSelection().removeAllRanges();
        }
    }
    addHistory(true);
}
function applyTextColor(text){
    let color = document.getElementById("textColorInput").value;
    document.getElementById("textColorButton").style.color = color;

    if (window.getSelection().rangeCount === 0 || window.getSelection().toString() === ""){
        const range = document.createRange();
        range.selectNodeContents(text);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand('foreColor', false, color);
        window.getSelection().removeAllRanges();
    }
    else{
        document.execCommand('foreColor', false, color);
    }
}

function applyTextDecorationToSelected(decor){
    if (selectedObjects.length === 0) return;
    else if (selectedObjects.length === 1){
        applyTextDecoration(selectedObjects[0].firstChild, decor);
        addHistory(true);
        return;
    }
    for (const object of selectedObjects){
        if (object.classList.contains('textbox')){
            object.firstChild.contentEditable = "true";
            applyTextDecoration(object.firstChild, decor);
            object.firstChild.contentEditable = "false";
            window.getSelection().removeAllRanges();
        }
    }
    addHistory(true);
}
function applyTextDecoration(text, decor){
    if (window.getSelection().rangeCount === 0 || window.getSelection().toString() === ""){
        const range = document.createRange();
        range.selectNodeContents(text);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand(decor);
        window.getSelection().removeAllRanges();
    }
    else{
        document.execCommand(decor);
    }
}


/* TEXT TOOL USER INTERFACE EVENTS */

function searchFonts(){
    let font = document.getElementById('fontNameInput').value.toLowerCase();
    for (const button of document.getElementById('fontDropdown').children){
        if (button.textContent.toLowerCase().slice(0,font.length) === font){
            button.style.display = "block";
        }
        else{
            button.style.display = "none";
        }
    }
}

function openFontDropdown(){
    let fontDropdown = document.getElementById('fontDropdown');
    fontDropdown.style.display = "flex";
    for (const button of fontDropdown.children) button.style.display = "block";
}

function resetFontNameInput(textboxes){
    if (textboxes.length === 0) return;

    const fontNameInput = document.getElementById('fontNameInput');

    const font = textboxes[0].firstChild.style.fontFamily;
    for (const textbox of textboxes){
        if (textbox.firstChild.style.fontFamily !== font){
            fontNameInput.value = "--";
            fontNameInput.style.color = "gray";
            return;
        }
    }

    fontNameInput.value = font;
    fontNameInput.style.color = "black";
    fontNameInput.style.fontFamily = font;
}

function resetTextColorInput(textboxes){
    const textColorInput = document.getElementById('textColorInput');
    const textColorButton = document.getElementById('textColorButton');

    const color = getTextColor(textboxes[0].firstChild);
    if (color === null){
        textColorInput.value = "#000000";
        textColorButton.style.color = "#000000";
        return;
    }

    for (const textbox of textboxes){
        if (getTextColor(textbox.firstChild) !== color){
            textColorInput.value = "#000000";
            textColorButton.style.color = "#000000";
            return;
        }
    }
    textColorInput.value = color;
    textColorButton.style.color = color;
}

function resetFontSizeInput(textboxes){
    const fontSizeInput = document.getElementById('fontSizeInput');
    const fontSize = textboxes[0].firstChild.style.fontSize;

    for (const textbox of textboxes){
        if (textbox.firstChild.style.fontSize !== fontSize){
            fontSizeInput.value = "";
            return;
        }
    }
    fontSizeInput.value = parseFloat(fontSize);
}


/* HELPER FUNCTIONS */

function getTextColor(text){ //used in updateObjectToolbar()
    let children = text.querySelectorAll('*');
    let color = null;

    for (const child of children){
        if (color === null){
            if (child.color) color = child.color;
            else if (child.style.color) color = rgbToHex(child.style.color);
        }
        else{
            if (child.color && child.color !== color) return null;
            else if (child.style.color && rgbToHex(child.style.color) !== color) return null;
        }
    }
    return color;
}