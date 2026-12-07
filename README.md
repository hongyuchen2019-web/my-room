# My Room

An interactive p5.js WEBGL recreation of the illustrated room from *Buy More, Be Happy*. The room is built from editable 3D geometry. The portrait inside the picture frame uses a small crop of the original illustration.

## Play

Open `index.html` in a browser with WebGL support and an internet connection for the pinned p5.js library. Drag to orbit and scroll or pinch to zoom. In the room view, hold the arrow keys to walk. Movement follows the current camera angle, and furniture and floor edges block the character. With the canvas focused, use Shift + arrow keys to orbit or +/− to zoom. Use **Character** for a close-up you can orbit from front, side and back. Use **Front view** to compare the layout with the source composition, **Reset view** to restore the dollhouse view, and **Lamp** to turn the warm light on or off.

## Edit the room

- Change colors in `palette` and move the freestanding furniture by changing `layout` in `sketch.js`.
- The room uses scene coordinates with X pointing right, Y pointing down and positive Z pointing toward the front. The tile surface is at Y = 0.
- The character is assembled from editable 3D shapes in `character.js`. Adjust `outfit` to change the colors. Change its starting position with `layout.character` in `sketch.js`. Its local origin is at the soles, with positive Z facing forward.
- The three reference drawings guide the side-swept fringe, yellow soft-brim hat, long brown braids, red gingham shirt, green trousers and cream lace-up boots. The mesh depth, hat stitching, brass fastenings and tread were added to suit the diorama.

## Single-view reconstruction

The terracotta wall, tiled sage floor, pink upholstery, three wall shelves, standing shelf, coat and hat, floor lamp, window, chair, potted plants, clock and portrait follow the source composition. Furniture depths, the back and sides of furniture, the depth and grid of the floor and the short left return wall are design estimates. The front, roof and most of the side are open so the camera can reveal the interior. Plant silhouettes and upholstery are simplified into editable shapes.

## Why 3D?

Orbiting lets the viewer inspect the space between the sofa, coffee table and plants from angles absent from the original illustration. A separate character view lets the visitor inspect the outfit and braids from every angle. The character shares the room coordinates, so its position and pose can be developed independently.

## GitHub Pages

Put `index.html`, `sketch.js`, `character.js` and this README in a GitHub repository. In **Settings → Pages**, select **Deploy from a branch**, then choose your branch and the folder containing `index.html`. If you add the scene to an existing portfolio, keep the runtime files together in a subfolder and link to its `index.html`.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
