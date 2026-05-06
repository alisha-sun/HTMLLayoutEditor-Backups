/* SELECTION FUNCTIONS */

function selectObject(obj){
    if (obj.classList.contains('selected')) return;
    else if (selectedObjects.length === 1 && selectedObjects[0].classList.contains('textbox')){
        selectedObjects[0].firstChild.contentEditable = "false"; //textboxes should only be editable if they are the only object selected
    }

    obj.classList.add("selected");
    selectedObjects.push(obj);

    newSelection = true;
    updateSelectedBorder();
    updateObjectToolbar();

    if (editHistory.length > 0){
        addHistory(false);
    }
}

function selectAll(){
    if (selectedObjects.length === 1 && selectedObjects[0].classList.contains('textbox')){
        selectedObjects[0].firstChild.contentEditable = "false";
    }
    for (const obj of currentLayer.querySelectorAll('.object')){
        if (!obj.classList.contains('selected')){
            obj.classList.add("selected");
            selectedObjects.push(obj);
        }
    }
    updateSelectedBorder();
    updateObjectToolbar();
}

function deselectObject(obj){
    obj.classList.remove("selected");
    if (obj.classList.contains('textbox')){
        obj.firstChild.contentEditable = "false";
        window.getSelection().removeAllRanges();
    }

    selectedObjects.splice(selectedObjects.indexOf(obj), 1);

    updateSelectedBorder();
    updateObjectToolbar();

    if (editHistory.length > 0){
        addHistory(false);
    }
}

function clearSelected(obj){
    if (obj) obj = obj.closest('.object');
    let flag = false;
    let len = selectedObjects.length;

    for (const object of selectedObjects){
        if (object !== obj){
            object.classList.remove("selected");
            if (object.classList.contains('textbox')){
                object.firstChild.contentEditable = "false";
            }
        }
        else{
            flag = true;
        }
    }

    selectedObjects = [];
    if (obj){
        obj.classList.add("selected");
        selectedObjects.push(obj);
        if (obj.classList.contains('textbox') && !flag){ //if the textbox was not already selected
              obj.firstChild.contentEditable = "false";
              window.getSelection().removeAllRanges();
        }
    }

    updateSelectedBorder();
    updateObjectToolbar();

    if (editHistory.length > 0 && !(len === 1 && flag) && !(len === 0 && !obj)){
        addHistory(false); //replace to update selected items, only if they actually changed.
    }
}

function updateSelectedBorder(){
    if (selectedObjects.length === 0){
        currentAngle = 0;
        currentAngleRad = 0;
        selectedBorder.style.transform = "rotate(0deg)";
        selectedBorder.style.display = "none";
        selector.style.transform = "rotate(0deg)";
        selector.style.display = "none";
        return;
    }
    else if (selectedObjects.length === 1){
        currentAngle = parseFloat(selectedObjects[0].dataset.rotation);
        currentAngleRad = parseFloat(Math.PI*selectedObjects[0].dataset.rotation/180);
        selectedBorder.style.transform = `rotate(${selectedObjects[0].dataset.rotation}deg)`;
        selectedBorder.style.display = "block";
        selectedBorder.style.outline = "transparent";
        selector.style.transform = `rotate(${selectedObjects[0].dataset.rotation}deg)`;
        selector.style.display = "block";
    }
    else if (selectedObjects.length === 2 && newSelection){
        currentAngle = 0;
        currentAngleRad = 0;
        selectedBorder.style.transform = "rotate(0deg)";
        selectedBorder.style.display = "block";
        selectedBorder.style.outline = "calc(var(--border-width)*2) dashed #77aafc";
        selector.style.transform = "rotate(0deg)";
        selector.style.display = "block";
    }
    else{
        selectedBorder.style.transform = `rotate(${currentAngle}deg)`;
        selectedBorder.style.display = "block";
        selectedBorder.style.outline = "calc(var(--border-width)*2) dashed #77aafc";
        selector.style.transform = `rotate(${currentAngle}deg)`;
        selector.style.display = "block";
    }

    let bounds = calculateAbsoluteBounds(); //[left, top, right, bottom]

    selectedBorder.style.left = bounds[0] + "px";
    selectedBorder.style.top = bounds[1] + "px";
    selectedBorder.style.width = bounds[2]-bounds[0] + "px";
    selectedBorder.style.height = bounds[3]-bounds[1] + "px";
    selector.style.left = bounds[0] + "px";
    selector.style.top = bounds[1] + "px";
    selector.style.width = bounds[2]-bounds[0] + "px";
    selector.style.height = bounds[3]-bounds[1] + "px";

    for (const object of selectedObjects){
        const objectTopLeft = [parseFloat(object.style.left), -parseFloat(object.style.top)]; //transform origin is top-left, so this is the object's top-left corner in standard coordinates
        const borderPos = [parseFloat(selectedBorder.style.left), -parseFloat(selectedBorder.style.top)]; //border's top-left corner in standard coordinates, without accounting for rotation
        const rotated = rotatePoint(objectTopLeft, [centerX, -centerY], currentAngleRad); //Rotating objectTopLeft into selectedBorder's reference frame. Note: currentAngleRad is NOT in the standard coordinate system. Clockwise is positive. So when we pass it into rotatePoint(), we are rotating in the opposite direction (which is what we want)

        object.dataset.distanceFromLeft = distanceInDirection2(rotated,0,borderPos)/parseFloat(selectedBorder.style.width);
        object.dataset.distanceFromTop = -distanceInDirection2(rotated,Math.PI/2,borderPos)/parseFloat(selectedBorder.style.height); //percentage
    }
}


/* HELPER FUNCTIONS */

/*
  Calculates the absolute bounding box of all selected objects IN WORLD COORDINATES (+x is right, +y is down).
  Takes into account object rotation and border rotation.
  The bounding box is represented as [left, top, right, bottom].
  Also updates the centerX and centerY variables to be the center of the bounding box.
  
  @return {Array} bounds - An array containing the left, top, right, and bottom coordinates of the bounding box in world coordinates
  */
function calculateAbsoluteBounds(){ //IN WORLD COORDINATES
    let bounds = [Infinity, Infinity, -Infinity, -Infinity]; //[left, top, right, bottom]
    let boundingPoints = [null, null, null, null];

    for (const object of selectedObjects){
        let corners = getCorners(object); //+x is right, +y is up
        for (const corner of corners){
            corner[1] = -corner[1];
        }
        
        for (const corner of corners){
            let distanceRight = distanceInDirection(corner, currentAngleRad);
            let distanceDown = distanceInDirection(corner, currentAngleRad + Math.PI/2);  //+angle is clockwise in screen coordinates

            if (distanceRight < bounds[0]){ //left
                bounds[0] = distanceRight;
                boundingPoints[0] = corner;
            }
            if (distanceDown < bounds[1]){ //top 
                bounds[1] = distanceDown; 
                boundingPoints[1] = corner;
            }
            if (distanceRight > bounds[2]){ //right
                bounds[2] = distanceRight;
                boundingPoints[2] = corner;
            }
            if (distanceDown > bounds[3]){ //bottom
                bounds[3] = distanceDown;
                boundingPoints[3] = corner;
            }
        }
    }

    corners = getRectangleCorners(boundingPoints);
    let center = rectangleCenter(corners);
    centerX = center[0];
    centerY = center[1];

    bounds[0] = center[0] + distanceInDirection2(boundingPoints[0], currentAngleRad, center);
    bounds[1] = center[1] + distanceInDirection2(boundingPoints[1], currentAngleRad + Math.PI/2, center);
    bounds[2] = center[0] + distanceInDirection2(boundingPoints[2], currentAngleRad, center);
    bounds[3] = center[1] + distanceInDirection2(boundingPoints[3], currentAngleRad + Math.PI/2, center);

    return bounds;
}

/*
  Calculates the corners of an object IN STANDARD COORDINATES (+x is right, +y is up).
  
  @param {HTMLElement} obj - The object to calculate the corners of
  @return {Array} corners - An array containing the coordinates of the top-left, bottom-left, bottom-right, and top-right corners of the object
  */
function getCorners(obj){
    let computed = getComputedStyle(obj);
    let corners = [ //corners without accounting for rotation, in standard coordinates
        [parseFloat(computed.left),-parseFloat(computed.top)], 
        [parseFloat(computed.left),-(parseFloat(computed.top)+parseFloat(computed.height))],
        [parseFloat(computed.left)+parseFloat(computed.width),-(parseFloat(computed.top)+parseFloat(computed.height))],
        [parseFloat(computed.left)+parseFloat(computed.width),-parseFloat(computed.top)]
    ]

    let pivot = [corners[0][0],corners[0][1]]; //pivot is top-left because transform-origin of objects is top-left

    for (const corner of corners){
        rotatePoint(corner, pivot, -Math.PI*obj.dataset.rotation/180);
    }

    return corners;
}

/*
  Calculates the corners of the bounding box of all selected objects IN STANDARD COORDINATES, given points on the left, top, right, and bottom edges of the bounding box.
  Accounts for rotation of the bounding box.
  
  @param {Array} points - An array containing the coordinates of the left, top, right, and bottom edges of the rectangle in standard coordinates
  @return {Array} corners - An array containing the coordinates of the top-left, bottom-left, bottom-right, and top-right corners of the bounding box. Order is not guaranteed.
  */
function getRectangleCorners(points){ //points = [left, top, right, bottom]
    if (!(Math.abs(Math.sin(currentAngleRad)) < 1e-10 || Math.abs(Math.cos(currentAngleRad)) < 1e-10)){
        let m1 = Math.tan(currentAngleRad + Math.PI/2) //left and right
        let m2 = -1/Math.tan(currentAngleRad + Math.PI/2) //bottom and top
        points = [
            solveSystem(m1,points[0][0],points[0][1], m2,points[1][0],points[1][1]), //top-left
            solveSystem(m1,points[0][0],points[0][1], m2,points[3][0],points[3][1]), //bottom-left
            solveSystem(m1,points[2][0],points[2][1], m2,points[3][0],points[3][1]), //bottom-right
            solveSystem(m1,points[2][0],points[2][1], m2,points[1][0],points[1][1]), //top-right
        ];
    }
    else{
        points = [
            [points[0][0],points[1][1]], //"top-left"
            [points[0][0],points[3][1]], //"bottom-left"
            [points[2][0],points[3][1]], //"bottom-right"
            [points[2][0],points[1][1]], //"top-right"
        ]; //maybe not really, but it doesn't matter what the order is
    }

    return points;
}