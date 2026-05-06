/* LAYERS PANEL FUNCTIONS */

//TODO: Refactor - instead of further layers being bigger, make them the same size, but when creating new elements, make THOSE smaller. This might reduce lag because the browser doesn't have to render like 30000px if u have a far layer, AND you wont have to zoom out as far to edit your layers, which will also reduce lag

function addLayer(layerTabButton){
    let layerTab = layerTabButton.closest('.layerTab');
    let layerIndex = parseFloat(layerTab.querySelector('.layerIndex').textContent);
    let distance = layerTab.querySelector('.layerDistanceInput').value;
    let layer = layersArray[layerIndex-1].layer;

    let newLayerTab = document.createElement("div");
    newLayerTab.className = "layerTab VBox";
    newLayerTab.innerHTML = 
`<div class="HBox" style="background:white; padding: 2px;"><div class="layerIndex">${layerIndex+1}</div><input class="layerNameInput" type='text' onchange="renameLayer(this)" style="width: 60px; color: gray" value="Unnamed" onfocus="focusInput(this)" onblur="blurInput(this)" data-default="Unnamed"></input></div>
<div class="HBox" style="background:white; padding: 2px;"><div style="margin-right: -2px">Distance:</div><input class="layerDistanceInput" type="number" onchange="changeDistance(this)" value="${distance}"></input></div>
<div class="HBox" style="background:white; padding: 2px;"><button onclick="addLayer(this)" style="width: 15px; height: 15px; padding: 0px">+</button><button class="deleteLayerButton" onclick="deleteLayer(this)" style="width: 15px; height: 15px; padding: 0px">x</button><button class="openLayerButton" onclick="openLayer(this)">Open</button></div>`;

    let newLayer = document.createElement("div");
    newLayer.className = "layer";
    newLayer.dataset.distance = distance;
    newLayer.dataset.name = "";

    layersArray.splice(layerIndex,0,{layerTab: newLayerTab, layer: newLayer});
    layersArray[0].layerTab.querySelector('.deleteLayerButton').disabled = false;

    for (let i = layerIndex+1; i < layersArray.length; i++){
        layersArray[i].layerTab.querySelector('.layerIndex').textContent = parseFloat(layersArray[i].layerTab.querySelector('.layerIndex').textContent) + 1;
    }
    for (let i = 0; i <= layerIndex; i++){ //index = layerIndex+1-1
        layersArray[i].layer.style.zIndex = layersArray.length - i;
    }

    layerTab.after(newLayerTab);
    layer.after(newLayer);

    //setLayerVisibility(); setLayerPositions(); //no need for this because the layer is blank anyway. both of these will be updated when the layer is opened
    addHistory(true);
}

function deleteLayer(layerTabButton){
    if (layersArray.length === 1) return; //shouldn't be necessary

    let layerTab = layerTabButton.closest('.layerTab');
    let index = parseFloat(layerTab.querySelector('.layerIndex').textContent) - 1;
    let layer = layersArray[index].layer;

    if (layer === currentLayer){
        if (index === 0){
            openLayer(layersArray[1].layerTab);
        }
        else{
            openLayer(layersArray[index-1].layerTab);
        }
    }

    layersArray.splice(index,1);
    if (layersArray.length === 1) layersArray[0].layerTab.querySelector('.deleteLayerButton').disabled = true;
    for (let i = index; i < layersArray.length; i++){
        layersArray[i].layerTab.querySelector('.layerIndex').textContent = parseFloat(layersArray[i].layerTab.querySelector('.layerIndex').textContent) - 1;
    }
    for (let i = 0; i < layersArray.length; i++){
        layersArray[i].layer.style.zIndex = layersArray.length - i;
    }
    layerTab.remove();
    layer.remove();

    addHistory(true);
}

function openLayer(layerTabButton){
    let layerTab = layerTabButton.closest('.layerTab');
    let index = parseFloat(layerTab.querySelector('.layerIndex').textContent) - 1;
    let layer = layersArray[index].layer;

    currentLayerTab.querySelector('.openLayerButton').disabled = false;
    currentLayer.classList.remove('current');
    currentLayerTab.style.outline = "none";
    
    currentLayerTab = layerTab;
    currentLayer = layer;

    currentLayerTab.querySelector('.openLayerButton').disabled = true;
    currentLayer.classList.add('current');
    currentLayerTab.style.outline = "2px solid black";

    setLayerVisibility();
    setLayerPositions2();
    updateWorldBorder();
    clearSelected();
}

function changeDistance(layerDistanceInput){
    let layerTab = layerDistanceInput.closest('.layerTab');
    let index = parseFloat(layerTab.querySelector('.layerIndex').textContent) - 1;
    let layer = layersArray[index].layer;
    let newIndex;

    if (layerDistanceInput.value <= 0 || layerDistanceInput.value === ""){
        layerDistanceInput.value = parseFloat(layer.dataset.distance);
        return;
    }
    else if (layerDistanceInput.value > 4){
        layerDistanceInput.value = 4;
    }

    layer.dataset.distance = layerDistanceInput.value;

    if (layersArray.length===1) {
        addHistory(true);
        return;
    }

    layersArray.splice(index,1);

    if (parseFloat(layer.dataset.distance) < parseFloat(layersArray[0].layer.dataset.distance)){
        newIndex=0;
        layersArray[0].layer.before(layer);
        layersArray[0].layerTab.before(layerTab);
        layersArray.splice(0,0,{layerTab: layerTab, layer: layer});
    }
    else{
        for (let i = layersArray.length-1; i >= 0; i--){
            if (parseFloat(layersArray[i].layer.dataset.distance) <= parseFloat(layer.dataset.distance)){
                newIndex = i+1;
                layerTab.querySelector('.layerIndex').textContent = newIndex+1;
                layersArray[i].layer.after(layer);
                layersArray[i].layerTab.after(layerTab);
                layersArray.splice(newIndex,0,{layerTab: layerTab, layer: layer});
                break;
            }
        }
    }
    layerTab.querySelector('.layerIndex').textContent = newIndex+1;
    layer.style.zIndex = layersArray.length - newIndex;

    if (newIndex < index){
        for (let i = newIndex+1; i <= index; i++){
            layersArray[i].layerTab.querySelector('.layerIndex').textContent = parseFloat(layersArray[i].layerTab.querySelector('.layerIndex').textContent) + 1;
            layersArray[i].layer.style.zIndex = layersArray.length - i;
        }
    }
    else if (newIndex > index){
        for (let i = index; i <= newIndex-1; i++){
            layersArray[i].layerTab.querySelector('.layerIndex').textContent = parseFloat(layersArray[i].layerTab.querySelector('.layerIndex').textContent) - 1;
            layersArray[i].layer.style.zIndex = layersArray.length - i;
        }
    }

    setLayerVisibility();
    setLayerPositions();
    updateWorldBorder();
    addHistory(true);
}

function renameLayer(layerNameInput){
    let layerTab = layerNameInput.closest('.layerTab');
    let index = parseFloat(layerTab.querySelector('.layerIndex').textContent) - 1;
    let layer = layersArray[index].layer;
    
    layer.dataset.name = layerNameInput.value;
    addHistory(true);
}

function setLayerVisibility(){
    if (document.getElementById('showLowerLayers').checked){
        let flag = false;
        for (let i = layers.children.length-1; i >= 0; i--){
            let layer = layers.children[i];
            if (flag) layer.style.display = "none";
            else {
                layer.style.display = "block";
                if (layer === currentLayer){
                    layer.style.pointerEvents = "auto";
                    flag = true;
                }
                else layer.style.pointerEvents = "none";
            }
        }
    }
    else{
        for (const layer of layers.children){
            if (layer === currentLayer){
                layer.style.pointerEvents = "auto";
                layer.style.display = "block";
            }
            else{
                layer.style.pointerEvents = "none";
                layer.style.display = "none";
            }
        }
    }
}

function reloadLayers(){ //this is really jank but it fixes the lag when changing distances with show lower layers on. I have no idea why this happens or why this fixes it, but it does
    for (const layer of layers.children) layer.style.display = "none"; //TODO: figure out why this fixes the lag and if there's a better way to do it. If not, fix the flashing that happens when this is called
    console.log("reloading");
    setTimeout(() => {
        let flag = false;
        for (let i = layers.children.length-1; i >= 0; i--){
            let layer = layers.children[i];
            if (flag) layer.style.display = "none";
            else {
                layer.style.display = "block";
                if (layer === currentLayer){
                    layer.style.pointerEvents = "auto";
                    flag = true;
                }
                else layer.style.pointerEvents = "none";
            }
        }
    });
}


/* ON UNDO/REDO/IMPORT */

function reconstructLayersPanel(){ //assuming layers are already sorted by distance
    layerIndex = 1;
    layersPanel = document.getElementById('layersPanel');
    layersPanel.innerHTML = "";
    layersArray = [];

    let layerTab;
    for (const layer of layers.children){
        let newLayerTab = document.createElement("div");
        newLayerTab.className = "layerTab VBox";
        newLayerTab.innerHTML = 
    `<div class="HBox" style="background:white; padding: 2px;"><div class="layerIndex">${layerIndex}</div><input class="layerNameInput" type='text' onchange="renameLayer(this)" style="width: 60px; color: black" value="${layer.dataset.name}" onfocus="focusInput(this)" onblur="blurInput(this)" data-default="Unnamed"></input></div>
    <div class="HBox" style="background:white; padding: 2px;"><div style="margin-right: -2px">Distance:</div><input class="layerDistanceInput" type="number" onchange="changeDistance(this)" value="${layer.dataset.distance}"></input></div>
    <div class="HBox" style="background:white; padding: 2px;"><button onclick="addLayer(this)" style="width: 15px; height: 15px; padding: 0px">+</button><button class="deleteLayerButton" onclick="deleteLayer(this)" style="width: 15px; height: 15px; padding: 0px">x</button><button class="openLayerButton" onclick="openLayer(this)">Open</button></div>`;
    
    if (!layer.dataset.name){
        newLayerTab.querySelector('.layerNameInput').value = newLayerTab.querySelector('.layerNameInput').dataset.default;
        newLayerTab.querySelector('.layerNameInput').style.color = "gray";
    }

        if (layer.classList.contains('current')){
            newLayerTab.querySelector('.openLayerButton').disabled = true;
            newLayerTab.style.outline = "2px solid black";
            currentLayerTab = newLayerTab;
        }

        layersArray.splice(layerIndex,0,{layerTab: newLayerTab, layer: layer});

        if (layerTab) layerTab.after(newLayerTab);
        else layersPanel.appendChild(newLayerTab);

        layerIndex++;
    }

    if (layersArray.length === 1) layersArray[0].layerTab.querySelector('.deleteLayerButton').disabled = true;
}