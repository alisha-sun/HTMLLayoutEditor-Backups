/* OBJECT CREATION FUNCTIONS */

function createTextbox(text, x, y){
    let div = document.createElement("div");
    div.style.transform = `scale(${getScale(currentLayer)})`;
    div.className = "textbox object target";
    div.innerHTML = `<div class='text'><font color='#000000'></font></div>`;
    div.firstChild.firstChild.textContent = text;
    div.dataset.rotation = 0;
    div.dataset.distanceFromLeft = 0;
    div.dataset.distanceFromTop = 0;
    div.style.width = "400px";
    div.style.maxWidth = "400px";
    div.style.height = "50px"
    div.firstChild.style.fontSize = "12px";
    div.firstChild.style.fontFamily = "Arial";
    if (!x || !y){
        div.style.left = ((window.innerWidth/2)/zoom - parseFloat(world.style.left) - parseFloat(div.style.width)*getScale(currentLayer)/2) + "px";
        div.style.top = ((window.innerHeight/2)/zoom - parseFloat(world.style.top) - parseFloat(div.style.height)*getScale(currentLayer)/2) + "px";
    }
    else{
        div.style.left = x + "px";
        div.style.top = y + "px";
    }
    currentLayer.appendChild(div);
    addHistory(true);
    clearSelected(div);
    div.firstChild.contentEditable = "true";
}

function createImage(){
    const img = new Image();
    img.onload = () => {
        let div = document.createElement("div");
        div.style.transform = `scale(${getScale(currentLayer)})`;
        div.className = "image object target";
        div.innerHTML = `<img src="${img.src}" draggable=false>`;
        div.contentEditable = "false";
        div.dataset.rotation = 0;
        div.dataset.distanceFromLeft = 0;
        div.dataset.distanceFromTop = 0;
        div.style.width = 200/zoom+"px";
        div.style.left = ((window.innerWidth/2)/zoom - parseFloat(world.style.left) - parseFloat(div.style.width)*getScale(currentLayer)/2) + "px";
        div.style.top = ((window.innerHeight/2)/zoom - parseFloat(world.style.top)*getScale(currentLayer)) + "px";
        currentLayer.appendChild(div);
        addHistory(true);
        div.querySelector('img').addEventListener('load', () => {
            clearSelected(div);
        });
        closeDialogBox(document.getElementById('imageInput'));
    };
    img.onerror = () => {document.getElementById('imageErrorMsg').style.visibility = "visible";};
    img.src = document.getElementById('srcInput').value;
}

function createRectangle(){
    const div = document.createElement('div');
    div.style.transform = `scale(${getScale(currentLayer)})`;
    div.className = 'shape object target';
    div.contentEditable = 'false';
    div.dataset.rotation = 0;
    div.dataset.distanceFromLeft = 0;
    div.dataset.distanceFromTop = 0;
    div.style.width = 200/zoom + 'px';
    div.style.height = 200/zoom + 'px';
    div.style.left = (window.innerWidth/2/zoom - parseFloat(world.style.left) - 100*getScale(currentLayer)/zoom) + 'px';
    div.style.top = (window.innerHeight/2/zoom - parseFloat(world.style.top) - 100*getScale(currentLayer)/zoom) + 'px';
    div.innerHTML = "<div class='rectangle' style='background: rgb(128,128,128); outline: 2px solid #000000; outline-offset: -2px; border-radius: 0px;'></div>";

    currentLayer.appendChild(div);
    addHistory(true);
    clearSelected(div);
    if (!shiftKey) document.getElementById('shapeOptions').style.display = "none";
}

function createCircle(){
    const div = document.createElement('div');
    div.style.transform = `scale(${getScale(currentLayer)})`;
    div.className = 'shape object target';
    div.contentEditable = 'false';
    div.dataset.rotation = 0;
    div.dataset.distanceFromLeft = 0;
    div.dataset.distanceFromTop = 0;
    div.style.width = 200/zoom + 'px';
    div.style.height = 200/zoom + 'px';
    div.style.left = (window.innerWidth/2/zoom - parseFloat(world.style.left) - 100*getScale(currentLayer)/zoom) + 'px';
    div.style.top = (window.innerHeight/2/zoom - parseFloat(world.style.top) - 100*getScale(currentLayer)/zoom) + 'px';
    div.innerHTML = "<div class='circle' style='background: rgb(128,128,128); outline: 2px solid #000000; outline-offset: -2px;'></div>";

    currentLayer.appendChild(div);
    addHistory(true);
    clearSelected(div);
    if (!shiftKey) document.getElementById('shapeOptions').style.display = "none";
}

function createPolygon(points){ //points = "x,y x,y x,y ..." - e.g. "50,0 100,100 0,100" for a triangle. Rectangle is a different method because rounded rectangles need to be allowed
    const div = document.createElement('div');
    div.style.transform = `scale(${getScale(currentLayer)})`;
    div.className = 'shape object target';
    div.contentEditable = 'false';
    div.dataset.rotation = 0;
    div.dataset.distanceFromLeft = 0;
    div.dataset.distanceFromTop = 0;
    div.style.width = 200/zoom + 'px';
    div.style.height = 200/zoom + 'px';
    div.style.left = (window.innerWidth/2/zoom - parseFloat(world.style.left) - 100*getScale(currentLayer)/zoom) + 'px';
    div.style.top = (window.innerHeight/2/zoom - parseFloat(world.style.top) - 100*getScale(currentLayer)/zoom) + 'px';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-.5 -.5 101 101'); //'0 0 100 100' without border
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.classList.add('polygon');
    svg.style.overflow = 'visible';

    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute('points', points);
    polygon.style.fill = "rgb(128,128,128)";
    polygon.setAttribute('stroke', '#000000');
    polygon.setAttribute('stroke-width', '2');
    polygon.setAttribute('vector-effect', 'non-scaling-stroke');

    svg.appendChild(polygon);
    div.appendChild(svg);

    currentLayer.appendChild(div);
    addHistory(true);
    clearSelected(div);
    if (!shiftKey) document.getElementById('shapeOptions').style.display = "none";
}