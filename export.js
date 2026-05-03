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
        let importedObjects = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#objects');
        let width = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#worldBorder').style.width;
        let height = container.querySelector('#cameraLayer').querySelector('#world').querySelector('#worldBorder').style.height;

        if (!importedObjects || !width || !height){return;}

        objects.innerHTML = "";
        clearSelected();

        for (const obj of importedObjects.querySelectorAll('.object')){
            objects.appendChild(obj);
        }
        
        worldBorder.style.width = width;
        worldBorder.style.height = height;
        worldBorder.style.left = -parseFloat(width)/2 + "px";
        worldBorder.style.top = -parseFloat(height)/2 + "px";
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
    for (const obj of worldClone.querySelectorAll('.object')){
        obj.firstChild.contentEditable = "false";
        obj.classList.remove("selected");
    }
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
    #worldBorder{
        position: relative;
        background: white;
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

</style>
</head>

<body>
${clone.outerHTML}

<script>
const worldBorder = document.getElementById('worldBorder');
const camera = document.getElementById('cameraLayer');
let zoom = 1;`;

if (document.getElementById('allowZooming').checked){
    html +=`
const MINZOOM = ${MINZOOM};
    let minZoom = MINZOOM;
    if (minZoom*parseFloat(worldBorder.style.height) < window.innerHeight) minZoom = window.innerHeight/parseFloat(worldBorder.style.height);
    if (minZoom*parseFloat(worldBorder.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBorder.style.width);
    if (zoom < minZoom) zoom = minZoom;
const MAXZOOM = ${MAXZOOM}
    let maxZoom = MAXZOOM;
    if (zoom > maxZoom) zoom = maxZoom;`
}
else{
    html+=`
const ZOOM = ${ZOOM};`
}

html +=`
camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
const world = document.getElementById('world');
    world.style.left = window.innerWidth/2/zoom + 'px';
    world.style.top = window.innerHeight/2/zoom + 'px';
let mouseX, mouseY, worldStartX, worldStartY, mouseStartXMiddleClick, mouseStartYMiddleClick;
let middleMouse = false;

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
        if (x - parseFloat(worldBorder.style.width)/2 > 0){
            world.style.left = -parseFloat(worldBorder.style.left)+ 'px';
        }
        else if (x + parseFloat(worldBorder.style.width)/2 < window.innerWidth/zoom){
            world.style.left = window.innerWidth/zoom - parseFloat(worldBorder.style.width)/2 + 'px';
        }
        else{
            world.style.left = x + 'px';
        }

        if (y - parseFloat(worldBorder.style.height)/2 > 0){
            world.style.top = -parseFloat(worldBorder.style.top)+ 'px';
        }
        else if (y + parseFloat(worldBorder.style.height)/2 < window.innerHeight/zoom){
            world.style.top = window.innerHeight/zoom - parseFloat(worldBorder.style.height)/2 + 'px';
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
            left = worldStartX - mouseX*(scaleAmount-1)/zoom;
            top = worldStartY - mouseY*(scaleAmount-1)/zoom;
        }
        else if (zoom/scaleAmount >= minZoom && e.deltaY > 0){
            left = worldStartX + mouseX*(scaleAmount-1)/zoom;
            top = worldStartY + mouseY*(scaleAmount-1)/zoom;
            zoom /= scaleAmount;
        }

        camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;`;

    if (document.getElementById('restrictPanning').checked){
        html += `
        if (left - parseFloat(worldBorder.style.width)/2 > 0){
            left = -parseFloat(worldBorder.style.left);
        }
        else if (left + parseFloat(worldBorder.style.width)/2 < window.innerWidth/zoom){ 
            left = window.innerWidth/zoom - parseFloat(worldBorder.style.width)/2;
        }

        if (top - parseFloat(worldBorder.style.height)/2 > 0){
            top = -parseFloat(worldBorder.style.top);
        }
        else if (top + parseFloat(worldBorder.style.height)/2 < window.innerHeight/zoom){
            top = window.innerHeight/zoom - parseFloat(worldBorder.style.height)/2;
        }`;
    }
    html +=`
        world.style.left = left+"px";
        world.style.top = top+"px";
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
    minZoom = window.innerHeight/parseFloat(worldBorder.style.height);
    if (minZoom*parseFloat(worldBorder.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBorder.style.width);
    
    if (MINZOOM > minZoom) minZoom = MINZOOM;
    if (zoom < minZoom) zoom = minZoom;

    if (maxZoom < minZoom) maxZoom = minZoom;
    else maxZoom = MAXZOOM;

    camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
    if (parseFloat(world.style.left) - parseFloat(worldBorder.style.width)/2 > 0){
        world.style.left = -parseFloat(worldBorder.style.left)+ 'px';
    }
    else if (parseFloat(world.style.left) + parseFloat(worldBorder.style.width)/2 < window.innerWidth/zoom){
        world.style.left = window.innerWidth/zoom - parseFloat(worldBorder.style.width)/2 + 'px';
    }

    if (parseFloat(world.style.top) - parseFloat(worldBorder.style.height)/2 > 0){
        world.style.top = -parseFloat(worldBorder.style.top)+ 'px';
    }
    else if (parseFloat(world.style.top) + parseFloat(worldBorder.style.height)/2 < window.innerHeight/zoom){
        world.style.top = window.innerHeight/zoom - parseFloat(worldBorder.style.height)/2 + 'px';
    }
});`;
}
else if (document.getElementById('restrictPanning').checked){
    html+=`
window.addEventListener('resize', () => {
    let minZoom = window.innerHeight/parseFloat(worldBorder.style.height);
    if (minZoom*parseFloat(worldBorder.style.width) < window.innerWidth) minZoom = window.innerWidth/parseFloat(worldBorder.style.width);
    if (ZOOM > minZoom) zoom = ZOOM;
    else zoom = minZoom;

    camera.style.transform = \`translate(0px, 0px) scale(` + "${zoom}" + `)\`;
    if (parseFloat(world.style.left) - parseFloat(worldBorder.style.width)/2 > 0){
        world.style.left = -parseFloat(worldBorder.style.left)+ 'px';
    }
    else if (parseFloat(world.style.left) + parseFloat(worldBorder.style.width)/2 < window.innerWidth/zoom){
        world.style.left = window.innerWidth/zoom - parseFloat(worldBorder.style.width)/2 + 'px';
    }

    if (parseFloat(world.style.top) - parseFloat(worldBorder.style.height)/2 > 0){
        world.style.top = -parseFloat(worldBorder.style.top)+ 'px';
    }
    else if (parseFloat(world.style.top) + parseFloat(worldBorder.style.height)/2 < window.innerHeight/zoom){
        world.style.top = window.innerHeight/zoom - parseFloat(worldBorder.style.height)/2 + 'px';
    }
});`;
}

html +=`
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