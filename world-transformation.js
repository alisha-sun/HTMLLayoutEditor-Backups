/* WORLD TRANSFORMATION FUNCTIONS */

function resizeBorder(){
    let width = document.getElementById('widthInput').value;
    let height = document.getElementById('heightInput').value;
    if (!width || !height){
        document.getElementById('resizeErrorMsg').style.visibility = "visible";
    }
    else{
        worldBorder.style.width = Math.abs(width) + "px";
        worldBorder.style.height = Math.abs(height) + "px";
        worldBorder.style.left = -Math.abs(width)/2 + "px";
        worldBorder.style.top = -Math.abs(height)/2 + "px";
        addHistory(true);
        closeDialogBox(document.getElementById('resizeBorderInput'));
    }
}

function returnToOrigin(){
    let counter = 0;
    if (!(parseFloat(world.style.left) === window.innerWidth/2) || !(parseFloat(world.style.top) === window.innerHeight/2)){
        inAnimation = true;
        document.getElementById('mouseCoordinatesDisplay').textContent = "Position: --";
        document.getElementById('zoomDisplay').textContent = "Zoom: --";
        counter++;
        world.style.transition = "left 0.35s ease, top 0.35s ease";
        world.style.left = window.innerWidth/2 + "px";
        world.style.top = window.innerHeight/2 + "px";
        world.addEventListener('transitionend', () => {
             counter--;
             world.style.transition = '';
             if (counter===0) inAnimation = false;
             resetPanningData();
             document.getElementById('mouseCoordinatesDisplay').textContent = `Position: ${Math.round(mouseX/zoom - parseFloat(world.style.left))}px, ${-Math.round(mouseY/zoom - parseFloat(world.style.top))}px`;
             document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
        }, { once: true });
    }
    if (zoom !== 1){
        inAnimation = true;
        counter++;
        camera.style.transition = "transform 0.35s ease";
        camera.style.transform = "translate(0px, 0px) scale(1)";
        zoom = 1;
        requestAnimationFrame(borderScaling);
        camera.addEventListener('transitionend', () => {
             counter--;
             camera.style.transition = "";
             if (counter ===0) inAnimation = false;
             resetPanningData();
             document.getElementById('mouseCoordinatesDisplay').textContent = `Position: ${Math.round(mouseX/zoom - parseFloat(world.style.left))}px, ${-Math.round(mouseY/zoom - parseFloat(world.style.top))}px`;
             document.getElementById('zoomDisplay').textContent = `Zoom: ${Math.round(zoom*100)/100}`;
        }, { once: true });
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