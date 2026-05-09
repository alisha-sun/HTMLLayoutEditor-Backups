/* TRANSFORMATION FUNCTIONS */

/* All of these are unaffected by the scale of the current layer */

function moveSelected(){
    movingObject = true;

    for (const object of selectedObjects){
        object.style.left = parseFloat(object.dataset.previousX)+(mouseX-mouseStartXLeftClick)/zoom + "px";
        object.style.top = parseFloat(object.dataset.previousY)+(mouseY-mouseStartYLeftClick)/zoom + "px";
    }

    selectedBorder.style.left = parseFloat(selectedBorder.dataset.previousX)+(mouseX-mouseStartXLeftClick)/zoom + "px";
    selectedBorder.style.top  = parseFloat(selectedBorder.dataset.previousY)+(mouseY-mouseStartYLeftClick)/zoom + "px";
    selector.style.left = parseFloat(selectedBorder.style.left) + "px";
    selector.style.top  = parseFloat(selectedBorder.style.top) + "px";
    centerX = previousCenterX + (mouseX-mouseStartXLeftClick)/zoom;
    centerY = previousCenterY + (mouseY-mouseStartYLeftClick)/zoom;
}

function rotateSelected(){
    let worldBox = world.getBoundingClientRect();
    currentAngle = 180*Math.atan2((mouseY-worldBox.top)/zoom - centerY, (mouseX-worldBox.left)/zoom - centerX) / Math.PI + 90;
    currentAngleRad = Math.atan2(((mouseY-worldBox.top)/zoom - centerY), (mouseX-worldBox.left)/zoom - centerX) + Math.PI/2;
    let topLeft;
    
    for (const object of selectedObjects){
        object.style.transform = `rotate(${parseFloat(object.dataset.previousRotation)+(currentAngle-startAngle)}deg) scale(${getScale(currentLayer)})`;
        object.dataset.rotation = parseFloat(object.dataset.previousRotation)+(currentAngle-startAngle);
        topLeft = [parseFloat(selectedBorder.style.left)+parseFloat(object.dataset.distanceFromLeft)*parseFloat(selectedBorder.style.width),-(parseFloat(selectedBorder.style.top)+parseFloat(object.dataset.distanceFromTop)*parseFloat(selectedBorder.style.height))];
        rotatePoint(topLeft,[centerX,-centerY],-Math.PI*(currentAngle)/180);
        object.style.left = topLeft[0] + "px";
        object.style.top = -topLeft[1] + "px";
    }

    selectedBorder.style.transform = `rotate(${currentAngle}deg)`;
    selector.style.transform = `rotate(${currentAngle}deg)`;
}

function resizeSelected(){
    let endLeft = startLeft; //x-coordinate of top-left corner of selectedBorder in world coordinates
    let endTop = startTop; //y-coordinate of top-left corner of selectedBorder in world coordinates
    let endWidth = startWidth;
    let endHeight = startHeight;

    let deltaX = (distanceInDirection2([mouseX,-mouseY],-currentAngleRad,[mouseStartXLeftClick,-mouseStartYLeftClick]))/zoom;
    let deltaY = -(distanceInDirection2([mouseX,-mouseY],-currentAngleRad+Math.PI/2,[mouseStartXLeftClick,-mouseStartYLeftClick]))/zoom;

    if (handle.id.includes("right")) {
        endWidth += deltaX;
    }
    else if (handle.id.includes("left")) {
        endWidth = startWidth - deltaX;
        endLeft += deltaX*Math.cos(currentAngleRad);
        endTop += deltaX*Math.sin(currentAngleRad);
    }

    if (handle.id.includes("bottom")) {
        endHeight += deltaY;
    }
    else if (handle.id.includes("top")) {
        endHeight = startHeight - deltaY;
        endLeft += -deltaY*Math.sin(currentAngleRad);
        endTop += deltaY*Math.cos(currentAngleRad);
    }

    let scaleY = endHeight/startHeight;
    let scaleX = endWidth/startWidth;

    for (const object of selectedObjects){
        let endCorner = [endLeft + parseFloat(object.dataset.distanceFromLeft)*endWidth,-(endTop + parseFloat(object.dataset.distanceFromTop)*endHeight)];
        rotatePoint(endCorner,[endLeft,-endTop],-currentAngleRad);
        object.style.left = endCorner[0] + "px";
        object.style.top = -endCorner[1] + "px";

        object.style.width = parseFloat(object.dataset.width)*Math.sqrt(((scaleX*Math.cos(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2 + (scaleY*Math.sin(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2)) + "px";
        object.style.height = parseFloat(object.dataset.height)*Math.sqrt(((scaleX*Math.sin(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2 + (scaleY*Math.cos(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2)) + "px"; //maybe change the behavior of this (but it won't be perfect)
        if (object.classList.contains('textbox')){ //apparently minWidth corrects itself
            object.style.maxWidth = parseFloat(object.dataset.width)*Math.sqrt(((scaleX*Math.cos(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2 + (scaleY*Math.sin(currentAngleRad-Math.PI*parseFloat(object.dataset.rotation)/180))**2)) + "px";
        }
    }

    let newCenter = rotatePoint([endLeft+endWidth/2,-(endTop+endHeight/2)],[endLeft,-endTop],-currentAngleRad);
    centerX = newCenter[0];
    centerY = -newCenter[1];

    selectedBorder.style.width = endWidth + "px";
    selectedBorder.style.height = endHeight + "px";
    selectedBorder.style.left = rotatePoint([endLeft,-endTop],[newCenter[0],newCenter[1]],currentAngleRad)[0] + "px";
    selectedBorder.style.top = -rotatePoint([endLeft,-endTop],[newCenter[0],newCenter[1]],currentAngleRad)[1] + "px";
    selector.style.width = endWidth + "px";
    selector.style.height = endHeight + "px";
    selector.style.left = rotatePoint([endLeft,-endTop],[newCenter[0],newCenter[1]],currentAngleRad)[0] + "px";
    selector.style.top = -rotatePoint([endLeft,-endTop],[newCenter[0],newCenter[1]],currentAngleRad)[1] + "px";
}