/* IMPORT AND EXPORT FUNCTIONS */

function importHTML(input){
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const html = e.target.result;
        document.getElementById('fileInput').value = '';
        const start = html.indexOf('<div id="cameraLayer"');
        const end = html.lastIndexOf('</div>');

        const container = document.createElement('div');
        container.innerHTML = html.slice(start, end+6);
        let importedLayers = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#layers');
        let width = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#worldBackground').style.width;
        let height = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#worldBackground').style.height;

        if (!importedLayers || !width || !height){return;}

        worldWidth = parseFloat(width);
        worldHeight = parseFloat(height);

        layers.innerHTML = "";

        selectedObjects = [];

        currentLayer = importedLayers.firstChild;
        currentLayer.classList.add('current');

        for (const layer of importedLayers.querySelectorAll('.layer')){
            layers.appendChild(layer);
        }


        reconstructLayersPanel();
        setLayerVisibility();
        setLayerPositions();
        updateWorldBorder();

        updateSelectedBorder();
        updateObjectToolbar();
        addHistory(true);
        container.remove();
    };
    reader.readAsText(file);
}

function exportAsHTML(){
    let MINZOOM, MAXZOOM;
    let ZOOM = 1;
    if (document.getElementById('allowZooming').checked){
        if (document.getElementById('minZoom').checked){
            MINZOOM = parseFloat(document.getElementById('minZoomInput').value);
        }
        else{
            MINZOOM = 0;
        }
        if (document.getElementById('maxZoom').checked){
            MAXZOOM = parseFloat(document.getElementById('maxZoomInput').value);
        }
        else{
            MAXZOOM = Infinity;
        }

        let errorMsg = document.getElementById('exportErrorMsg');

        if (isNaN(MINZOOM) && isNaN(MAXZOOM)){
            errorMsg.textContent = "*Please enter min and max zoom";
            errorMsg.style.visibility = "visible";
            return;
        }
        else if (isNaN(MINZOOM)){
            errorMsg.textContent = "*Please enter min zoom";
            errorMsg.style.visibility = "visible";
            return;
        }
        else if (isNaN(MINZOOM)){
            errorMsg.textContent = "*Please enter max zoom";
            errorMsg.style.visibility = "visible";
            return;
        }
        else if (MINZOOM < 0 || MAXZOOM < 0){
            errorMsg.textContent = "*Values must be positive";
            errorMsg.style.visibility = "visible";
            return;
        }
        else if (MAXZOOM < MINZOOM){
            errorMsg.textContent = "*Min zoom must be less than max zoom";
            errorMsg.style.visibility = "visible";
            return;
        }
    }

    const clone = camera.cloneNode(true);
    clone.style.transform = "translate(0px, 0px) scale(1)";
    const worldClone = clone.querySelector('#world');
    worldClone.querySelector('#selectedBorder').remove();
    worldClone.querySelector('#selector').remove();
    worldClone.querySelector('#worldBorder').remove();
    for (const obj of worldClone.querySelectorAll('.object')){
        obj.firstChild.contentEditable = "false";
        obj.classList.remove("selected");
    }

    for (const layer of worldClone.querySelectorAll('.layer')){
        layer.classList.remove('current'); //not working?
        layer.style.display = "block";
    }

    let worldBackgroundClone = worldClone.querySelector('#worldBackground');
    worldBackgroundClone.style.width = worldWidth + "px";
    worldBackgroundClone.style.height = worldHeight + "px";
    worldBackgroundClone.style.left = -worldWidth/2 + "px";
    worldBackgroundClone.style.top = -worldHeight/2 + "px";

    let title = document.getElementById('title').value;

    let html =
`<!DOCTYPE html>
<html>

<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>
    body, html{
        margin: 0;
        padding: 0;
        overflow: hidden;
        height: 100%;
        width: 100%;
        user-select: none;
        font-family: sans-serif;
    }

    #cameraLayer{
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        transform-origin: 0 0;
    }
    #world{
        width: 0px;
        height: 0px;
        position: relative;
    }
    #layers{
        position: absolute;
        left: 0px;
        top: 0px;
        height: 0px;
        width: 0px;
        z-index: 2;
    }
    #layers .layer{
        position: absolute;
        left: 0px;
        top: 0px;
        height: 0px;
        width: 0px;
    }
    #worldBackground{
        position: relative;
        background: none;
        outline: none;
    }
    .object{
        position: absolute;
        transform-origin: 0 0;
    }
    .object img{
        width: 100%;
        height: 100%;
        object-fit: fill;
        display: block;
    }
    .textbox{
        padding: 10px;
        display: block;
        box-sizing: border-box;
    }
    .textbox .text{
        padding: 0px;
        width: 100%;
        height: 100%;
        overflow-wrap: break-word;
        display: block;
        box-sizing: border-box;
        font-size: 12px;
    }
    .circle{
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }
    .rectangle{
        width: 100%;
        height: 100%;
    }
    .polygon{
        width: 100%;
        height: 100%;
    }

</style>
</head>

<body>
${clone.outerHTML}

<script>
const worldBackground = document.getElementById('worldBackground');
const camera = document.getElementById('cameraLayer');
const layers = document.getElementById('layers');
let zoom = 1;`;

if (document.getElementById('allowZooming').checked){
    html +=`
const MINZOOM = ${MINZOOM};
    let minZoom = MINZOOM;`
    if (document.getElementById('restrictPanning').checked){
        html +=`
    if (minZoom*parseFloat(worldBackground.style.height) < window.innerHeight) minZoom = window.innerHeight/parseFloat(worldBackground.style.height);
    if (minZoom*parseFloat(worldBackground.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBackground.style.width);`
    }
    html +=
    `
    if (zoom < minZoom) zoom = minZoom;
const MAXZOOM = ${MAXZOOM}
    let maxZoom = MAXZOOM;
    if (zoom > maxZoom) zoom = maxZoom;`
}
else{
    html+=`
const ZOOM = ${ZOOM};
zoom = ZOOM`
    if (document.getElementById('restrictPanning').checked){
        html +=`
    if (ZOOM*parseFloat(worldBackground.style.height) < window.innerHeight) zoom = window.innerHeight/parseFloat(worldBackground.style.height);
    if (ZOOM*parseFloat(worldBackground.style.width) < window.innerWidth) zoom = window.innerWidth/parseFloat(worldBackground.style.width);`
    }
}

html +=`
camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
const world = document.getElementById('world');
    world.style.left = window.innerWidth/2/zoom + 'px';
    world.style.top = window.innerHeight/2/zoom + 'px';
let mouseX, mouseY, worldStartX, worldStartY, mouseStartXMiddleClick, mouseStartYMiddleClick;
let middleMouse = false;

setLayerPositions();

document.addEventListener('mousedown', (e) => {
    if (e.button === 1){
        mouseStartXMiddleClick = e.clientX;
        mouseStartYMiddleClick = e.clientY;
        worldStartX = parseFloat(world.style.left);
        worldStartY = parseFloat(world.style.top);
        middleMouse = true;
    }
});

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (middleMouse){
        let x = worldStartX + (mouseX - mouseStartXMiddleClick)/zoom;
        let y = worldStartY + (mouseY - mouseStartYMiddleClick)/zoom;`;
    if (document.getElementById('restrictPanning').checked){
        html +=`
        if (x - parseFloat(worldBackground.style.width)/2 > 0){
            world.style.left = -parseFloat(worldBackground.style.left)+ 'px';
        }
        else if (x + parseFloat(worldBackground.style.width)/2 < window.innerWidth/zoom){
            world.style.left = window.innerWidth/zoom - parseFloat(worldBackground.style.width)/2 + 'px';
        }
        else{
            world.style.left = x + 'px';
        }

        if (y - parseFloat(worldBackground.style.height)/2 > 0){
            world.style.top = -parseFloat(worldBackground.style.top)+ 'px';
        }
        else if (y + parseFloat(worldBackground.style.height)/2 < window.innerHeight/zoom){
            world.style.top = window.innerHeight/zoom - parseFloat(worldBackground.style.height)/2 + 'px';
        }
        else{
            world.style.top = y + 'px';
        }`;
    }
    else{
        html +=`
        world.style.left = x + 'px';
        world.style.top = y + 'px';`
    }
    html +=`
        setLayerPositions();
    }
});
document.addEventListener('mouseup', (e) => {
    if (e.button === 1){
        middleMouse = false;
    }
});`;

if (document.getElementById('allowZooming').checked){
    html += `
document.addEventListener('wheel', e => {
    e.preventDefault();
    if (e.ctrlKey && !middleMouse){
        worldStartX = parseFloat(world.style.left);
        worldStartY = parseFloat(world.style.top);
        const scaleAmount = 1.1;

        let left = worldStartX, top = worldStartY;
        if (zoom*scaleAmount <= maxZoom && e.deltaY < 0){
            zoom *= scaleAmount;
            left = worldStartX - (window.innerWidth/2)*(scaleAmount-1)/zoom;
            top = worldStartY - (window.innerHeight/2)*(scaleAmount-1)/zoom;
        }
        else if (zoom/scaleAmount >= minZoom && e.deltaY > 0){
            left = worldStartX + (window.innerWidth/2)*(scaleAmount-1)/zoom;
            top = worldStartY + (window.innerHeight/2)*(scaleAmount-1)/zoom;
            zoom /= scaleAmount;
        }

        camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;`;

    if (document.getElementById('restrictPanning').checked){
        html += `
        if (left - parseFloat(worldBackground.style.width)/2 > 0){
            left = -parseFloat(worldBackground.style.left);
        }
        else if (left + parseFloat(worldBackground.style.width)/2 < window.innerWidth/zoom){ 
            left = window.innerWidth/zoom - parseFloat(worldBackground.style.width)/2;
        }

        if (top - parseFloat(worldBackground.style.height)/2 > 0){
            top = -parseFloat(worldBackground.style.top);
        }
        else if (top + parseFloat(worldBackground.style.height)/2 < window.innerHeight/zoom){
            top = window.innerHeight/zoom - parseFloat(worldBackground.style.height)/2;
        }`;
    }
    html +=`
        world.style.left = left+"px";
        world.style.top = top+"px";

        setLayerPositions();
    }
}, {passive: false});`;
}
else{
        html += `
document.addEventListener('wheel', e => {
    e.preventDefault();
}, {passive: false});`;
}

if (document.getElementById('allowZooming').checked && document.getElementById('restrictPanning').checked){
    html+=`
window.addEventListener('resize', () => {
    minZoom = window.innerHeight/parseFloat(worldBackground.style.height);
    if (minZoom*parseFloat(worldBackground.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBackground.style.width);
    
    if (MINZOOM > minZoom) minZoom = MINZOOM;
    if (zoom < minZoom) zoom = minZoom;

    if (maxZoom < minZoom) maxZoom = minZoom;
    else maxZoom = MAXZOOM;

    camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
    if (parseFloat(world.style.left) - parseFloat(worldBackground.style.width)/2 > 0){
        world.style.left = -parseFloat(worldBackground.style.left)+ 'px';
    }
    else if (parseFloat(world.style.left) + parseFloat(worldBackground.style.width)/2 < window.innerWidth/zoom){
        world.style.left = window.innerWidth/zoom - parseFloat(worldBackground.style.width)/2 + 'px';
    }

    if (parseFloat(world.style.top) - parseFloat(worldBackground.style.height)/2 > 0){
        world.style.top = -parseFloat(worldBackground.style.top)+ 'px';
    }
    else if (parseFloat(world.style.top) + parseFloat(worldBackground.style.height)/2 < window.innerHeight/zoom){
        world.style.top = window.innerHeight/zoom - parseFloat(worldBackground.style.height)/2 + 'px';
    }

    setLayerPositions();
});`;
}
else if (document.getElementById('restrictPanning').checked){
    html+=`
window.addEventListener('resize', () => {
    let minZoom = window.innerHeight/parseFloat(worldBackground.style.height);
    if (minZoom*parseFloat(worldBackground.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBackground.style.width);
    if (ZOOM > minZoom) zoom = ZOOM;
    else zoom = minZoom;

    camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
    if (parseFloat(world.style.left) - parseFloat(worldBackground.style.width)/2 > 0){
        world.style.left = -parseFloat(worldBackground.style.left)+ 'px';
    }
    else if (parseFloat(world.style.left) + parseFloat(worldBackground.style.width)/2 < window.innerWidth/zoom){
        world.style.left = window.innerWidth/zoom - parseFloat(worldBackground.style.width)/2 + 'px';
    }

    if (parseFloat(world.style.top) - parseFloat(worldBackground.style.height)/2 > 0){
        world.style.top = -parseFloat(worldBackground.style.top)+ 'px';
    }
    else if (parseFloat(world.style.top) + parseFloat(worldBackground.style.height)/2 < window.innerHeight/zoom){
        world.style.top = window.innerHeight/zoom - parseFloat(worldBackground.style.height)/2 + 'px';
    }

    setLayerPositions();
});`;
}
else{
    html+=`
window.addEventListener('resize', () => {
    setLayerPositions();
});`;
}

html +=`
function setLayerPositions(){
    for (const layer of layers.children){
        let scale = 1/(2**(parseFloat(layer.dataset.distance)-1));
        let offsetLeft = -(parseFloat(world.style.left)-window.innerWidth/2/zoom) + (parseFloat(world.style.left)-window.innerWidth/2/zoom)*scale;
        let offsetTop = -(parseFloat(world.style.top)-window.innerHeight/2/zoom) + (parseFloat(world.style.top)-window.innerHeight/2/zoom)*scale;
        layer.style.transform = \`translate(` + "${offsetLeft}" + `px, ` + "${offsetTop}" + `px) scale(` + "${scale}" + `)\`;
    }
}
</script` + `>
</body>
</html>`;
    
    clone.remove();
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}