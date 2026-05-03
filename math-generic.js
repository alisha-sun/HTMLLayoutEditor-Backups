/* GENERIC MATH HELPER FUNCTIONS */

/* 
  All points and distances are in standard coordinates (+x is right, +y is up)
  All angles are in radians from the x-axis, unless otherwise specified
  */

function distanceInDirection(point, direction){ //point = [x,y], direction in radians from x-axis
    let dir = [Math.cos(direction),Math.sin(direction)]; //vector length 1 from origin
    return point[0]*dir[0] + point[1]*dir[1]; //dot product
}
function distanceInDirection2(point, direction, pivot){ //point = [x,y], direction in radians from x-axis, pivot = [x,y]
    point = [point[0]-pivot[0],point[1]-pivot[1]]
    let dir = [Math.cos(direction),Math.sin(direction)]; //vector length 1 from origin
    return point[0]*dir[0] + point[1]*dir[1]; //dot product
}

function rotatePoint(point, pivot, angle){ //point = [x,y], pivot = [x,y], angle in radians from x-axis
    point[0] = point[0]-pivot[0];
    point[1] = point[1]-pivot[1];

    let distance = Math.sqrt(point[0]**2 + point[1]**2);
    let newAngle = Math.atan2(point[1],point[0]) + angle;

    point[0] = pivot[0] + distance*Math.cos(newAngle);
    point[1] = pivot[1] + distance*Math.sin(newAngle);

    return point;
}

function rectangleCenter(corners){ //corners = [[x,y],[x,y],[x,y],[x,y]]
    let cx = 0;
    let cy = 0;

    for (const p of corners){
        cx += p[0];
        cy += p[1];
    }

    return [cx/4,cy/4];
}

function solveSystem(m1, x1, y1, m2, x2, y2){
    return [((y2-m2*x2)-(y1-m1*x1))/(m1-m2),m1*((y2-m2*x2)-(y1-m1*x1))/(m1-m2) + (y1-m1*x1)];
}

function rgbToHex(rgb){
    return '#' + rgb.match(/\d+/g).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
}