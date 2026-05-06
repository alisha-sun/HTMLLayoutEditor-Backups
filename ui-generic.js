/* GENERIC USER INTERFACE EVENTS */

function openContextMenu(obj){
    contextMenu.innerHTML = "";

    let button;

    if (obj.id!=="selector" && !obj.closest('.object')){
        button = document.createElement("button");
        button.textContent = "Paste";
        button.onclick = async () => {paste(false); contextMenu.style.display = "none";};
        contextMenu.append(button);

        button = document.createElement("button");
        button.textContent = "Paste here";
        button.onclick = async () => {paste(true); contextMenu.style.display = "none";};
        contextMenu.append(button);
    }
    else{
        button = document.createElement("button");
        button.textContent = "Copy";
        button.onclick = async () => {await navigator.clipboard.write([
                new ClipboardItem({
                    "text/html": copySelected()
                })
            ]);
            contextMenu.style.display = "none";
        };
        contextMenu.append(button);

        button = document.createElement("button");
        button.textContent = "Delete";
        button.onclick = () => {deleteSelected(); contextMenu.style.display = "none";};
        contextMenu.append(button);
    }

    if (obj.closest('.textbox')){
        obj.closest('.textbox').firstChild.contentEditable = "true";

        button = document.createElement("button");
        button.textContent = "Underline";
        button.onclick = () => {
            applyTextDecorationToSelected("underline");
            addHistory(true);
            contextMenu.style.display = "none";
        };
        contextMenu.append(button);

        button = document.createElement("button");
        button.textContent = "Bold";
        button.onclick = () => {
            applyTextDecorationToSelected("bold");
            addHistory(true);
            contextMenu.style.display = "none";
        };
        contextMenu.append(button);

        button = document.createElement("button");
        button.textContent = "Italic";
        button.onclick = () => {
            applyTextDecorationToSelected("italic");
            addHistory(true);
            contextMenu.style.display = "none";
        };
        contextMenu.append(button);
    }

    contextMenu.style.display = "block";
    contextMenu.style.left = mouseX + "px";
    contextMenu.style.top = (mouseY-parseFloat(getComputedStyle(contextMenu).height)) + "px";
}

function openDialogBox(box){
    inDialogBox = true;

    for (const input of box.querySelectorAll('input')){ 
        if (!input.dataset.reset) continue;

        if (input.dataset.reset.includes("default")){
            if (input.type === "text"){
                input.value = input.dataset.default;
                input.style.color = "gray";
            }
            else if (input.type === "number"){
                input.value = "";
            }
        }

        if (input.dataset.reset.includes("disable")){
            input.disabled = true;
        }
        else if (input.dataset.reset.includes("enable")){
            input.disabled = false;
        }
    }

    for (const msg of box.querySelectorAll('.errorMsg')){
        if (!msg.dataset.reset) continue;

        if (msg.dataset.reset.includes("hide")){
            msg.style.visibility = "hidden";
        }

        if (msg.dataset.reset.includes("default")){
            msg.textContent = msg.dataset.default;
        }
    }

    box.style.display = "flex";
    overlay.style.display = "block";
}

function closeDialogBox(element){
    inDialogBox = false;
    element.closest('.dialogBox').style.display = "none";
    overlay.style.display = "none";
    resetPanningData();
}

function focusInput(input){
    if (input.style.color === "gray"){
        input.style.color = "black";
        input.value = ''
    };
}

function blurInput(input){
    if (input.value === ''){
        input.value = input.dataset.default;
        input.style.color = "gray";
    }
}

function updateObjectToolbar(){
    const toolbar = document.getElementById("objectToolbar");
    const textTools = document.getElementById("textTools");

    document.getElementById('fontDropdown').style.display = "none";

    if (selectedObjects.length === 0){
        toolbar.style.display = "none";
        return;
    }

    const textboxes = currentLayer.querySelectorAll('.textbox.selected');

    if (textboxes.length === 0){
        textTools.style.display = "none";
    }
    else{
        resetFontNameInput(textboxes);
        resetFontSizeInput(textboxes);
        resetTextColorInput(textboxes);

        textTools.style.display = "flex";
        toolbar.style.display = "flex";
    }

    const shapes = currentLayer.querySelectorAll('.shape.selected');

    if (shapes.length === 0){
        shapeTools.style.display = "none";
    }
    else{
        resetShapeColorInput(shapes);
        resetBorderColorInput(shapes);

        shapeTools.style.display = "flex";
        toolbar.style.display = "flex";
    }
}