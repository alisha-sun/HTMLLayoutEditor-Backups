# HTMLLayoutEditor
A drag-and-drop layout editor built entirely in plain HTML, CSS, and JavaScript, used to design and export your own HTML pages directly in the browser. https://alisha-sun.github.io/HTMLLayoutEditor/

## NOTABLE FEATURES

### Objects
- Create and edit text boxes with rich text support (bold, italic, underline, font, font size, text color)
- Add images via URL
- Add shapes (e.g. rectangles, circles, triangles, polygons)
- Drag, resize, and rotate any object

### Selection
- Click on an object to select it; hold Left Shift to allow multiple selections
- Ctrl+A to select all
- Click anywhere to deselect all objects; hold Left Shift and click to deselect a single object

### Editing
- Undo/redo
- Copy and paste (works across different instances of the editor)
- Right-click for a context menu
- Delete selected objects
- Drag and drop selected objects to move them
- Object resize and rotation supported

### World
- Pan with middle mouse button
- Zoom with Ctrl + scroll
- Resizable workspace
- Create layers and set their distance; layers further away move slower when panning

### Import/Export
- Export to an HTML file with configurable settings:
  - Enable/disable panning and zooming
  - Set min/max zoom limits
  - Restrict or allow panning beyond world bounds
- Import previously exported files to continue editing