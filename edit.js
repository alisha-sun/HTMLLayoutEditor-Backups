/* EDITING FUNCTIONS */

function undo(){
    undoHistory.push(editHistory.pop());

    world.innerHTML = editHistory[editHistory.length-1].world;

    worldWidth = editHistory[editHistory.length-1].worldWidth;
    worldHeight = editHistory[editHistory.length-1].worldHeight;
    currentAngle = editHistory[editHistory.length-1].currentAngle;
    currentAngleRad = editHistory[editHistory.length-1].currentAngleRad;
    centerX = editHistory[editHistory.length-1].centerX;
    centerY = editHistory[editHistory.length-1].centerY;

    layers = document.getElementById('layers');
    currentLayer = layers.querySelector('.current');
    reconstructLayersPanel();

    selectedObjects = Array.from(document.querySelectorAll('.target.selected'));
    selectedBorder = document.getElementById('selectedBorder');
    selector = document.getElementById('selector');
    worldBackground = document.getElementById('worldBackground');
    worldBorder = document.getElementById('worldBorder');

    setLayerVisibility();
    setLayerPositions();
    updateObjectToolbar();
}

function redo(){
    world.innerHTML = undoHistory[undoHistory.length-1].world;

    worldWidth = undoHistory[undoHistory.length-1].worldWidth
    worldHeight = undoHistory[undoHistory.length-1].worldHeight;
    currentAngle = undoHistory[undoHistory.length-1].currentAngle;
    currentAngleRad = undoHistory[undoHistory.length-1].currentAngleRad;
    centerX = undoHistory[undoHistory.length-1].centerX;
    centerY = undoHistory[undoHistory.length-1].centerY

    layers = document.getElementById('layers');
    currentLayer = layers.querySelector('.current');
    reconstructLayersPanel();

    selectedObjects = Array.from(document.querySelectorAll('.target.selected'));
    selectedBorder = document.getElementById('selectedBorder');
    selector = document.getElementById('selector');
    worldBackground = document.getElementById('worldBackground');
    worldBorder = document.getElementById('worldBorder');
    editHistory.push(undoHistory.pop());

    setLayerVisibility();
    setLayerPositions();
    updateObjectToolbar();
}

function copySelected(){
    if (selectedObjects.length === 0) return;
    let s = `<div data-width='${selectedBorder.style.width}' data-height='${selectedBorder.style.height}' data-angle='${currentAngleRad}'>`;
    for (const object of selectedObjects){
        s = s + object.outerHTML;
    }
    return s + `</div>`;
}

async function paste(atContextMenu){
    let x,y;
    if (atContextMenu){
        x = parseFloat(contextMenu.style.left)/zoom - parseFloat(world.style.left);
        y = (parseFloat(contextMenu.style.top)+parseFloat(getComputedStyle(contextMenu).height))/zoom - parseFloat(world.style.top);
    }
    else if (document.querySelector("input[name='pasteSetting']:checked").value === "atMouse"){
        x = mouseX/zoom - parseFloat(world.style.left);
        y = mouseY/zoom - parseFloat(world.style.top);
    }

    let data = (await navigator.clipboard.read())[0];
    const types = data.types;

    if (types.includes('text/plain')){
        data = await data.getType('text/plain');
        data = await data.text();
        if (!x || !y) createTextbox(data);
        else createTextbox(data,x,y);
        return;
    }

    if (types.includes('text/html')){
        data = await data.getType('text/html');
        data = await data.text();

        const container = document.createElement('div');
        container.innerHTML = data;
        data = container.firstChild;

        const width = parseFloat(container.firstChild.dataset.width);
        const height = parseFloat(container.firstChild.dataset.height);
        const angle = parseFloat(container.firstChild.dataset.angle);
        
        if (isNaN(width) || isNaN(height) || isNaN(angle)) return;

        clearSelected();
        addHistory(true);

        for (const child of data.querySelectorAll('*')){
            if (child && child.classList.contains('object')){ //not fully tested
                let point = [width*child.dataset.distanceFromLeft,-height*child.dataset.distanceFromTop];
                if (x && y){
                child.style.left = (x + distanceInDirection(point, 0+angle)) + "px"; //pivot is [0,0] implicitly
                child.style.top = -(-y + distanceInDirection(point, Math.PI/2+angle)) + "px";
                }
                currentLayer.appendChild(child);
                //child.classList.add("selected"); //shouldn't be necessary because there's no way to copy something without it being selected
                selectedObjects.push(child);
            }
        }
        container.remove();

        currentAngleRad = angle;
        currentAngle = angle*180/Math.PI;

        for (const object of selectedObjects){
            console.log(0);
            if (object.classList.contains('image')){
                const img = object.querySelector('img');
                img.addEventListener('load', () => {
                    console.log("d");
                    updateSelectedBorder();
                });
            }
        }

        updateSelectedBorder();
        updateObjectToolbar();
    }
}

function deleteSelected(){
    if (selectedObjects.length === 0) return;

    for (const object of selectedObjects){
        object.remove();
    }

    selectedObjects = [];

    updateSelectedBorder();
    updateObjectToolbar();
    addHistory(true);
}

function addHistory(realEdit){
    if (realEdit) {undoHistory = [];}
    else {editHistory.pop();} //because nothing REALLY changed except the object selection. No need for two of the same state to be stored in the edit history. Replace the old one
    editHistory.push({
        world: world.innerHTML,
        currentAngle: currentAngle,
        currentAngleRad: currentAngleRad,
        centerX: centerX,
        centerY: centerY,
        worldWidth: worldWidth,
        worldHeight: worldHeight
    });
}