// Editable character geometry. Local +Z is forward and Y=0 is the floor.
const outfit = {
  hat: '#e4c572', brim: '#cba459', stitch: '#b88c4f',
  skin: '#f4dcc3', blush: '#d79a8e', hair: '#674638',
  braid: '#815844', shine: '#9b7056', olive: '#798268',
  darkOlive: '#5d674f', thread: '#b0a983', cream: '#f3e6d3',
  red: '#b8716b', check: '#a25953', brass: '#d5ab65',
  boot: '#d8bea0', sole: '#775847', ink: '#684738'
};

function character(stride = 0) {
  const c = outfit;
  // Broad trouser legs, rolled cuffs, ankle boots and treaded soles.
  for (const side of [-1, 1]) {
    place([side * 14, 0, side * 2], () => {
      translate(0, -89, 0);
      rotateX(side * stride);
      translate(0, 89, 0);
      rotateY(side * .09);
      characterLoft([
        [-94, 14, 17], [-80, 14.8, 16], [-58, 12.9, 13.4],
        [-35, 13.5, 13.8], [-24, 14.8, 14.7]
      ], c.olive);
      characterLoft([[-34, 13.6, 13.8], [-32, 15.4, 15.1], [-23, 15.4, 15.1],
        [-21, 14, 14]], c.cream);
      rod([side * 13, -78, 4], [side * 11.5, -37, 4], .55, c.darkOlive);
      ball(0, -3, 8, 15, 3, 23, c.sole);
      ball(0, -8, 9, 14.4, 7.4, 22, c.boot);
      ball(0, -14, -.5, 11.6, 10, 12.2, c.boot);
      ball(0, -8.5, 20, 12.7, 5.4, 10.5, '#e2c9ad');
      for (const [a, b] of [
        [[-4,-19,9],[4,-16,14]], [[4,-19,9],[-4,-16,14]],
        [[-4,-16,14],[4,-14,19]], [[4,-16,14],[-4,-14,19]]
      ]) rod(a, b, .74, c.cream);
      for (const z of [0, 8, 16]) {
        block(-12, -2.6, z, 3, 2.4, 3, c.sole);
        block(12, -2.6, z, 3, 2.4, 3, c.sole);
      }
    });
  }

  characterLoft([[-112, 22, 14], [-108, 25, 16], [-102, 27, 17.8],
    [-96, 28, 18], [-91, 25, 16.9], [-86, 11, 15.6], [-83, 0, 0]], c.olive);
  characterLoft([[-146, 9, 8.5], [-143, 15.4, 11.2],
    [-139, 20.1, 12.4], [-134, 23.1, 13.3], [-129, 24.1, 14],
    [-124, 23.7, 14.7], [-119, 23, 15.2], [-114, 23.4, 15.6],
    [-109, 24.5, 16.2], [-104, 25.9, 16.8], [-102.5, 25.8, 16.6]
  ], shirtCheck, 64);

  for (const side of [-1, 1]) {
    place([side * 20, -140, 0], () => {
      rotateX(-side * stride * .7);
      rotateZ(-side * .25);
      characterLoft([[0, 3.4, 4.6], [3.3, 6.9, 7.1], [8, 8.9, 8.7],
        [13, 9.1, 8.9], [18, 8.7, 8.6], [23, 8, 8.2],
        [28, 7.5, 7.8], [33, 7, 7.5], [38, 6.8, 7.3],
        [43, 6.7, 7.2]], shirtCheck, 32);
      characterLoft([[38, 6.8, 7.3], [39, 7.6, 7.9], [44, 7.4, 7.8],
        [45, 6.5, 6.5]], c.cream);
      ball(0, 50, 1.7, 6, 9, 5.2, c.skin);
      ball(-side * 4.6, 48.2, 4.5, 2.8, 4.9, 2.9, c.skin);
    });

    place([side * 6.8, -142.5, 10.7], () => {
      rotateZ(side * .48);
      ball(0, 0, 0, 6.7, 2.4, 5.2, c.cream);
    });
    characterLine([[side * 16,-102,13], [side * 22,-99,12],
      [side * 25,-96,9]], .67, c.darkOlive);
  }

  characterLine([[0,-140,12.8], [0,-130,14.5], [0,-120,15.7],
    [0,-110,16.8], [0,-104,17.4]], .75, '#cc837a');
  for (const [y, z] of [[-136, 14.4], [-127, 15.5], [-118, 16.4], [-109, 17.3]]) {
    ball(0, y, z, 1.38, 1.38, .63, c.cream);
  }

  ball(0, -146, 0, 8, 10, 8, c.skin);
  characterHead();
}

// Extrude elliptical rings. The material callback wraps the woven checks around the sleeves.
function characterLoft(rings, color, steps = 32, wave = () => 0) {
  for (let level = 1; level < rings.length; level++) {
    const [y0, x0, z0] = rings[level - 1];
    const [y1, x1, z1] = rings[level];
    const point = (i, y, rx, rz) => {
      const a = i * TWO_PI / steps;
      const x = cos(a);
      const z = sin(a);
      normal(createVector(x / Math.max(1, rx),
        -(x * x * (x1 - x0) / Math.max(1, rx) + z * z * (z1 - z0) / Math.max(1, rz)) / (y1 - y0),
        z / Math.max(1, rz)).normalize());
      vertex(rx * x, y + wave(a, rx), rz * z);
    };
    if (typeof color === 'function') {
      for (const material of [outfit.cream, outfit.red, outfit.check]) {
        solid(material);
        beginShape(TRIANGLES);
        for (let i = 0; i < steps; i++) {
          if (color(i, level) !== material) continue;
          point(i, y0, x0, z0);
          point(i, y1, x1, z1);
          point(i + 1, y0, x0, z0);
          point(i + 1, y0, x0, z0);
          point(i, y1, x1, z1);
          point(i + 1, y1, x1, z1);
        }
        endShape();
      }
    } else {
      solid(color);
      beginShape(TRIANGLE_STRIP);
      for (let i = 0; i <= steps; i++) {
        point(i, y0, x0, z0);
        point(i, y1, x1, z1);
      }
      endShape();
    }
  }
}

function shirtCheck(i, level) {
  const warp = i % 4 < 2;
  const weft = level % 2 === 0;
  return warp && weft ? outfit.check : warp || weft ? outfit.red : outfit.cream;
}

function characterLine(points, radius, color) {
  for (let i = 1; i < points.length; i++) rod(points[i - 1], points[i], radius, color);
}

function hairLock(x, y, z, rx, ry, rz, angle, color) {
  place([x, y, z], () => {
    rotateZ(angle);
    ball(0, 0, 0, rx, ry, rz, color);
  });
}

function characterHead() {
  const c = outfit;
  ball(0, -181, -6, 32, 32, 26, c.hair);
  ball(0, -177, 6, 29, 27, 23, c.skin);
  ball(0, -169, 28, 3.6, 3, 3.8, c.skin);

  for (const side of [-1, 1]) {
    ball(side * 27, -175, 7, 5.8, 7, 4.2, c.skin);
    ball(side * 28.7, -175, 10.4, 2.5, 3.7, 1, c.blush);
    place([side * 13, -174.5, 26.1], () => {
      rotateY(side * .28);
      ball(0, .25, 1.02, 3.8, 6.2, 1.15, '#d9b76d');
      ball(-.8, -2.7, 1.94, .95, 1.05, .4, '#fff1d5');
      ball(side * 5.3, 8.1, -1, 4.1, 2, .72, c.blush);
      characterLine([[-4.2,-11,-.5], [0,-12.1,.3], [3.9,-11.2,-.4]], .75, c.ink);
    });
  }
  characterLine([[-3.3,-160.6,24.2], [-1.2,-159.7,25.2], [1.1,-159.7,25.2],
    [3.3,-160.6,24.2]], .63, c.ink);

  // Lifted side part and side locks, with overlapping volumes on the back.
  hairLock(-23, -189, 15, 7.5, 23, 9.5, .43, c.hair);
  hairLock(-20, -196, 18, 7.2, 17, 10.4, .56, c.braid);
  hairLock(2, -198, 22, 9.7, 23, 8.9, -.89, c.hair);
  hairLock(11, -199, 20, 10.4, 22, 9.4, -.85, c.braid);
  hairLock(20, -194, 16.5, 9, 23, 8.8, -.62, c.hair);
  hairLock(26, -183, 14, 6.9, 15, 7.4, .31, c.braid);
  hairLock(27, -174, 12, 5.8, 12, 6.6, .45, c.hair);
  for (const side of [-1, 1]) {
    hairLock(side * 22, -169, -10, 12, 22, 14, -side * .25, c.braid);
    characterBraid(side);
  }

  place([0, -211, -1], () => {
    rotateX(.14);
    rotateZ(-.035);
    const dip = (a, radius) => (3.5 - 4.6 * sin(a) + 1.6 * cos(2 * a)) * (radius / 45) ** 2;
    characterLoft([[-19, 1, 1], [-18, 12, 12], [-14, 23, 22],
      [-8, 29, 26], [1, 32, 30], [9, 34, 32]], c.hat, 44);
    characterLoft([[3, 32.7, 30.7], [4.1, 33, 31], [7, 33.6, 31.6], [8.8, 34.3, 32.3]], '#ceb068', 44);
    characterLoft([[5, 32.7, 30.9], [5.7, 37, 36], [7.8, 44.5, 43],
      [9.8, 46, 44.6], [11.2, 45.2, 44], [10.4, 37, 36], [9, 33.6, 31.3]], c.hat, 48, dip);
    characterLoft([[8.1, 44.8, 43.3], [9.5, 46.1, 44.7], [10.5, 45.9, 44.6]], c.brim, 48, dip);
    for (let i = 0; i < 30; i++) {
      const a = TWO_PI * i / 30;
      const b = a + .087;
      const brimPoint = t => [43.6 * cos(t), 7.2 + dip(t, 43.6), 42.1 * sin(t)];
      rod(brimPoint(a), brimPoint(b), .34, c.stitch);
    }
  });
}

function characterBraid(side) {
  const c = outfit;
  for (let i = 0; i < 8; i++) {
    const taper = 1 - i * .062;
    const x = side * (26 + 2.7 * sin(i * .72));
    const y = -158 + i * 7.3;
    const z = -12 + i * 1.18;
    const twist = i % 2 ? -side : side;
    hairLock(x - 3 * twist * taper, y, z, 8.5 * taper, 10.2 * taper, 8.5 * taper, twist * .54, c.hair);
    hairLock(x + 3.8 * twist * taper, y - 1.7, z + 1, 7.9 * taper,
      10 * taper, 8.7 * taper, -twist * .54, i % 2 ? c.shine : c.braid);
  }
  const x = side * 23.1;
  ball(x, -104.7, -3, 6.2, 2.3, 5.8, c.brass);
  hairLock(x + side * 1.4, -96, -2, 5.8, 10, 4.9, -side * .27, c.hair);
}
