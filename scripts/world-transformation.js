/* WORLD TRANSFORMATION FUNCTIONS */

function worldPan(){
    world.style.left = worldStartX + (mouseX - mouseStartXMiddleClick)/zoom + "px";
    world.style.top = worldStartY + (mouseY - mouseStartYMiddleClick)/zoom + "px";
    setLayerPositions();
}

function worldZoom(e){
    worldStartX = parseFloat(world.style.left);
    worldStartY = parseFloat(world.style.top);
    const scaleAmount = 1.1;
    if (e.deltaY < 0 && zoom*scaleAmount <= 50){
        zoom *= scaleAmount;
        world.style.left = worldStartX - mouseX*(scaleAmount-1)/zoom + "px";
        world.style.top = worldStartY - mouseY*(scaleAmount-1)/zoom + "px";
    }
    else if (e.deltaY > 0 && zoom/scaleAmount >= .2){
        world.style.left = worldStartX + mouseX*(scaleAmount-1)/zoom + "px";
        world.style.top = worldStartY + mouseY*(scaleAmount-1)/zoom + "px";
        zoom /= scaleAmount;
    }
    camera.style.transform = `translate(0px, 0px) scale(${zoom})`;
    document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
    document.documentElement.style.setProperty('--border-width', `${1/(zoom+0.0075) + 0.5}px`);

    setLayerPositions();
}

function resizeBorder(){
    let width = document.getElementById('widthInput').value;
    let height = document.getElementById('heightInput').value;
    if (!width || !height){
        document.getElementById('resizeErrorMsg').style.visibility = "visible";
    }
    else{
        worldWidth = parseFloat(width);
        worldHeight = parseFloat(height);
        updateWorldBorders();
        addHistory(true);
        closeDialogBox(document.getElementById('resizeBorderInput'));
    }
}

function returnToOrigin(){ //TODO: smooth parallax animation while returning to origin. Probably have to implement our own animation loop with requestAnimationFrame and not use CSS transitions at all, because we need to update the positions of the layers on every frame, which we can't do with CSS transitions. We also need to update the mouse coordinates and zoom level displays on every frame, which we also can't do with CSS transitions. Also this causes lag for some reason. reloadLayers() doesn't help
    if (inAnimation) return;
    let counter = 0;
    if (!(parseFloat(world.style.left) === window.innerWidth/2) || !(parseFloat(world.style.top) === window.innerHeight/2)){
        inAnimation = true;
        document.getElementById('mouseCoordinatesDisplay').textContent = "Position: --";
        document.getElementById('zoomDisplay').textContent = "Zoom: --";
        counter++;
        world.style.transition = "left 0.35s ease, top 0.35s ease";
        world.addEventListener('transitionend', () => {
             counter--;
             world.style.transition = '';
             if (counter===0) {
                 inAnimation = false;
                 if (document.getElementById('showLowerLayers').checked) reloadLayers();
             }
             resetPanningData();
             document.getElementById('mouseCoordinatesDisplay').textContent = `Position: ${Math.round(mouseX/zoom - parseFloat(world.style.left))}px, ${-Math.round(mouseY/zoom - parseFloat(world.style.top))}px`;
             document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
        }, { once: true });
        world.style.left = window.innerWidth/2 + "px";
        world.style.top = window.innerHeight/2 + "px";
    }
    if (zoom !== 1){
        inAnimation = true;
        counter++;
        camera.style.transition = "transform 0.35s ease";
        camera.addEventListener('transitionend', () => {
             counter--;
             camera.style.transition = "";
             if (counter ===0){
                 inAnimation = false;
                 if (document.getElementById('showLowerLayers').checked) reloadLayers();
              }
             resetPanningData();
             document.getElementById('mouseCoordinatesDisplay').textContent = `Position: ${Math.round(mouseX/zoom - parseFloat(world.style.left))}px, ${-Math.round(mouseY/zoom - parseFloat(world.style.top))}px`;
             document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
        }, { once: true });
        camera.style.transform = "translate(0px, 0px) scale(1)";
        zoom = 1;
        requestAnimationFrame(borderScaling);
    }
}
function borderScaling(){
    if (!inAnimation) return;
    document.documentElement.style.setProperty('--border-width', `${1/((new DOMMatrix(getComputedStyle(camera).transform).a)+0.0075) + 0.5}px`);
    requestAnimationFrame(borderScaling);
}

function resetPanningData(){
     mouseStartXMiddleClick = mouseX;
     mouseStartYMiddleClick = mouseY;
     worldStartX = parseFloat(world.style.left);
     worldStartY = parseFloat(world.style.top);
}


/* LAYER TRANSFORMATION FUNCTIONS */

function setLayerVisibility(){
    if (document.getElementById('showLowerLayers').checked){
        worldBackground.style.display = "none";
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
        worldBackground.style.display = "block";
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

function setLayerPositions(){
    if (document.querySelector("input[name='layerViewSetting']:checked").value === "parallax"){
        for (const layer of layers.children){
            let scale = 1/(2**(parseFloat(layer.dataset.distance)-parseFloat(currentLayer.dataset.distance)));
            let offsetLeft = -(parseFloat(world.style.left)-window.innerWidth/2/zoom) + (parseFloat(world.style.left)-window.innerWidth/2/zoom)*scale;
            let offsetTop = -(parseFloat(world.style.top)-window.innerHeight/2/zoom) + (parseFloat(world.style.top)-window.innerHeight/2/zoom)*scale;
            layer.style.transform = `translate(${offsetLeft}px, ${offsetTop}px) scale(1)`;
        }
    }
    else{
        for (const layer of layers.children) layer.style.transform = `translate(0px, 0px) scale(1)`;
    }
}


/* HELPER FUNCTIONS */

function getScale(layer){
    return 1/(2**(parseFloat(layer.dataset.distance)-1));
}

function updateWorldBorders(){
    worldBackground.style.width = worldWidth + "px";
    worldBackground.style.height = worldHeight + "px";
    worldBackground.style.left = -worldWidth/2 + "px";
    worldBackground.style.top = -worldHeight/2 + "px";
    for (const layerBorder of layers.querySelectorAll('.layerBorder')){
        layerBorder.style.width = worldWidth + "px";
        layerBorder.style.height = worldHeight + "px";
        layerBorder.style.left = -worldWidth/2 + "px";
        layerBorder.style.top = -worldHeight/2 + "px";
    }
}