/* GLOBAL VARIABLES + ACTIONS ON START */

const DEFAULTBORDERSIZE = 816;

const camera = document.getElementById('cameraLayer');
    let zoom;
    if (DEFAULTBORDERSIZE - window.innerHeight < 100) zoom = 1;
    else zoom = -(100-window.innerHeight)/DEFAULTBORDERSIZE;
    camera.style.transform = `translate(0px, 0px) scale(${zoom})`;
    document.documentElement.style.setProperty('--border-width', `${1/(zoom+0.0075) + 0.5}px`);
const world = document.getElementById('world');
    world.style.left = window.innerWidth/2/zoom + "px";
    world.style.top = window.innerHeight/2/zoom + "px";
let worldBorder = document.getElementById('worldBorder');
    worldBorder.style.width = DEFAULTBORDERSIZE + "px";
    worldBorder.style.height = DEFAULTBORDERSIZE + "px";
    worldBorder.style.left = -DEFAULTBORDERSIZE/2 + "px";
    worldBorder.style.top = -DEFAULTBORDERSIZE/2 + "px";
let objects = document.getElementById('objects');
let selectedBorder = document.getElementById('selectedBorder');
let selector = document.getElementById('selector');

const ui = document.getElementById('ui');
    let isOverUI = ui.matches(':hover');
    let inDialogBox = false;
    ui.addEventListener('mouseenter', () => isOverUI = true);
    ui.addEventListener('mouseleave', () => isOverUI = false);
const overlay = document.getElementById('overlay');
const contextMenu = document.getElementById('contextMenu');

document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
document.getElementById('mouseCoordinatesDisplay').textContent = "Position: --";

let selectedObjects = [];
let editHistory = [], undoHistory = [];
let currentAngle = 0, currentAngleRad = 0, centerX = 0, centerY = 0;
let mouseStartXLeftClick, mouseStartYLeftClick, mouseStartXMiddleClick, mouseStartYMiddleClick, mouseX, mouseY, previousCenterX, previousCenterY, worldStartX, worldStartY, startLeft, startTop, startWidth, startHeight, startAngle;
let handle = null, currentTarget = null;
let leftMouse = false, middleMouse = false, shiftKey = false; newSelection = false, movingObject = false, resizing = false, rotating = false, targeting = false, inAnimation = false;

const fonts = ['Arial', 'Arial Black', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New', 'Verdana', 'Trebuchet MS', 'Impact', 'Comic Sans MS', 'Palatino', 'Garamond', 'Tahoma', 'Lucida Console'];
for (const font of fonts){
    let button = document.createElement("button");
    button.textContent = font;
    button.style.fontFamily = font;
    button.onclick = () => {applyFontToSelected(font)};
    document.getElementById('fontDropdown').append(button);
}

for (const button of document.getElementById('shapeOptions').querySelectorAll('button')){
    button.style.height = getComputedStyle(button).width;
}
document.getElementById('shapeOptions').style.display = "none";

addHistory(true);
openDialogBox(document.getElementById('help'));


/* ATTACH DOCUMENT EVENT LISTENERS */

document.addEventListener('mousedown', (e) => {
    if (!contextMenu.contains(e.target)) contextMenu.style.display = "none";
    if (e.button === 0){
        mouseStartXLeftClick = e.clientX;
        mouseStartYLeftClick = e.clientY;
        leftMouse = true;

        let child = e.target;
        let obj = child.closest('.target');

        if (obj && obj.classList.contains('object') && !obj.classList.contains('selected')){
            if (!e.shiftKey){
                clearSelected(obj);
            }
            else{
                selectObject(obj, true);
            }
        }
        else if (obj && obj.classList.contains('resizehandle')){
            for (const object of selectedObjects){
                let computed = getComputedStyle(object);
                object.dataset.width = parseFloat(computed.width);
                object.dataset.height = parseFloat(computed.height);
            }
            startLeft = rotatePoint([parseFloat(selectedBorder.style.left),-parseFloat(selectedBorder.style.top)],[centerX,-centerY],-currentAngleRad)[0];
            startTop = -rotatePoint([parseFloat(selectedBorder.style.left),-parseFloat(selectedBorder.style.top)],[centerX,-centerY],-currentAngleRad)[1]; //top-left corner of selectedBorder, as visible on screen
            startWidth = parseFloat(selectedBorder.style.width);
            startHeight = parseFloat(selectedBorder.style.height);
            handle = obj;
            resizing = true;
        }
        else if (obj && obj.id === "rotationhandle"){
            startAngle = currentAngle;
            for (const object of selectedObjects){
                object.dataset.previousRotation = object.dataset.rotation;
            }
            rotating = true;
        }
        
        if (obj && (obj.classList.contains('object') || obj === selector) && (!child.closest('.text') || child.closest('.text').contentEditable === "false")){
            for (const object of selectedObjects){
                object.dataset.previousX = parseFloat(object.style.left);
                object.dataset.previousY = parseFloat(object.style.top);
            }
            selectedBorder.dataset.previousX = parseFloat(selectedBorder.style.left);
            selectedBorder.dataset.previousY = parseFloat(selectedBorder.style.top);
            previousCenterX = centerX;
            previousCenterY = centerY;

            targeting = true;
        }
    }
    else if (e.button === 1 && !leftMouse && !isOverUI && !inAnimation){ //0 = left, 1 = middle, 2 = right
        resetPanningData(); //sets worldStartX, worldStartY, mouseStartYMiddleClick,and mouseStartXMiddleClick
        middleMouse = true;
    }
});

document.addEventListener('mouseup', (e) => {
    resetPanningData();
    if (e.button === 0){
        leftMouse = false;
        if (!movingObject && !resizing && !rotating){ //to not deselect all after transformation

            let obj = e.target.closest('.object');
            if (!e.shiftKey && !isOverUI){
                clearSelected(obj);
                if (obj && obj.classList.contains('textbox')){
                    obj.firstChild.contentEditable = "true";
                }
            }
            else if (!newSelection && obj && obj.classList.contains('object')){
                deselectObject(obj);
            }
        }
        else if (Math.abs(parseFloat(selectedBorder.dataset.rotation)-currentAngle) > 1e-14 || Math.abs(parseFloat(selectedBorder.dataset.centerX)-centerX) > 1e-14 || Math.abs(parseFloat(selectedBorder.dataset.centerY)-centerY) > 1e-14){
            addHistory(true); //after any successful transform edit
            if (e.target.closest('.textbox')){
                e.target.closest('.textbox').firstChild.contentEditable = "true";
            }
            updateSelectedBorder(); //specifically, after weird resize transformations
        }

        selectedBorder.dataset.rotation = currentAngle;
        selectedBorder.dataset.centerX = centerX;
        selectedBorder.dataset.centerY = centerY;
        newSelection = false;
        movingObject = false;
        targeting = false;
        resizing = false;
        rotating = false;
    }
    else if (e.button === 1){
        middleMouse = false;
    }
});

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.getElementById('mouseCoordinatesDisplay').textContent = `Position: ${Math.round(mouseX/zoom - parseFloat(world.style.left))}px, ${-Math.round(mouseY/zoom - parseFloat(world.style.top))}px`;
    currentTarget = e.target;

    if (leftMouse){
        let obj = e.target.closest('.target');
        if (!obj){
            obj = e.target;
        }

        if (!resizing && !rotating && (targeting||movingObject)){
           if (obj.classList.contains('textbox')){
              obj.firstChild.contentEditable = "false";
              window.getSelection().removeAllRanges();
           }
            moveSelected();
        }
        else if (!rotating && resizing){
            resizeSelected();
        }
        else if (rotating){
            rotateSelected();
        }
    }
    else if (middleMouse && !inAnimation && !inDialogBox){
        world.style.left = worldStartX + (mouseX - mouseStartXMiddleClick)/zoom + "px";
        world.style.top = worldStartY + (mouseY - mouseStartYMiddleClick)/zoom + "px";
    }
});

document.addEventListener('wheel', e => {
    if (isOverUI || !(contextMenu.style.display === "none")) return;
    e.preventDefault();
    if (e.ctrlKey && !middleMouse && !leftMouse && !inAnimation){
        worldStartX = parseFloat(world.style.left);
        worldStartY = parseFloat(world.style.top);
        const scaleAmount = 1.1;
        if (e.deltaY < 0){
            zoom *= scaleAmount;
            world.style.left = worldStartX - mouseX*(scaleAmount-1)/zoom + "px";
            world.style.top = worldStartY - mouseY*(scaleAmount-1)/zoom + "px";
        }
        else{
            world.style.left = worldStartX + mouseX*(scaleAmount-1)/zoom + "px";
            world.style.top = worldStartY + mouseY*(scaleAmount-1)/zoom + "px";
            zoom /= scaleAmount;
        }
        camera.style.transform = `translate(0px, 0px) scale(${zoom})`;
        document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
        document.documentElement.style.setProperty('--border-width', `${1/(zoom+0.0075) + 0.5}px`);
    }
}, {passive: false});

document.addEventListener("keydown", e => {
    const active = document.activeElement.tagName;

    if (e.shiftKey){
        shiftKey = true;
    }

    if (inDialogBox){
        return;
    }
    else if (e.key === "b" && e.ctrlKey && !leftMouse){
        e.preventDefault();
        applyTextDecorationToSelected("bold");
    }
    else if (e.key === "i" && e.ctrlKey && !leftMouse){
        e.preventDefault();
        applyTextDecorationToSelected("italic");
    }
    else if (e.key === "u" && e.ctrlKey && !leftMouse){
        e.preventDefault();
        applyTextDecorationToSelected("underline");
    }
    else if (e.key === ">" && e.ctrlKey && e.shiftKey && !leftMouse){
        changeFontSizes(1);
    }
    else if (e.key === "<" && e.ctrlKey && e.shiftKey && !leftMouse){
        changeFontSizes(-1);
    }
    else if (active === 'INPUT' || active === 'TEXTAREA' || document.activeElement.isContentEditable){
        return;
    }
    else if (e.key === "Delete") {
        deleteSelected();
    }
    else if (e.key === "a" && e.ctrlKey && !leftMouse){
        selectAll();
    }
    else if (e.key === "z" && e.ctrlKey && !leftMouse && !middleMouse && editHistory.length > 1){
        undo();
    }
    else if (e.key === "y" && e.ctrlKey && !leftMouse && !middleMouse && undoHistory.length > 0){
        redo();
    }
}, {passive: false});

document.addEventListener("keyup", e => {
    if (!e.shiftKey){
        shiftKey = false;
    }
});

document.addEventListener('copy', e => {
    if (inDialogBox) return;
    const active = document.activeElement.tagName;
    if (active === 'INPUT' || active === 'TEXTAREA' || document.activeElement.isContentEditable) return;
    e.preventDefault();
    e.clipboardData.setData('text/html',copySelected());
}, {passive: false});

document.addEventListener('cut', e => {
    if (inDialogBox) return;
    const active = document.activeElement.tagName;
    if (active === 'INPUT' || active === 'TEXTAREA' || document.activeElement.isContentEditable) return;
    e.preventDefault();
    e.clipboardData.setData('text/html',copySelected());
    deleteSelected();
}, {passive: false});

document.addEventListener('paste', async (e) => {
    if (inDialogBox) return;
    const active = document.activeElement.tagName;
    if (active === 'INPUT' || active === 'TEXTAREA' || document.activeElement.isContentEditable) return;
    e.preventDefault();
    paste(false);
}, {passive: false});

document.addEventListener('contextmenu', (e) => {
    let obj = e.target;
    if (!ui.contains(obj)){
        if (obj.id !== "selector" && !(obj.closest('.object') && obj.closest('.object').classList.contains('selected'))){
            clearSelected(obj.closest('.object'));
        }
        e.preventDefault();
        openContextMenu(obj);
    }
}, {passive: false});