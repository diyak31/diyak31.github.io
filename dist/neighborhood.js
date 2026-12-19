const neighborhood = document.querySelector('.neighborhood');
const sketch = neighborhood.querySelector('.map-sketch');
const svgNamespace = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let routes = {};
let walker;
let activeRoute = 'thoughts';
let desiredRoute = null;
let progress = 0;
let animationFrame = 0;

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function placeWalker(walking) {
  const route = routes[activeRoute];
  const length = route.getTotalLength();
  const distance = progress * length;
  const point = route.getPointAtLength(distance);
  const stride = walking ? Math.sin(distance * .55) * 2.9 : 0;
  const bounce = walking ? Math.abs(Math.sin(distance * .55)) * .65 : 0;
  const facing = walkerFacing(route, distance, desiredRoute === activeRoute || !walking ? 1 : -1);
  poseMapWalker(walker, point, stride, facing, bounce);
}

function drawNeighborhood() {
  const width = neighborhood.clientWidth;
  const height = neighborhood.clientHeight;
  const center = width * .48;
  const branch = parseFloat(getComputedStyle(neighborhood.querySelector('.work'), '::before').flexBasis) || 50;
  const work = height * .15;
  const writing = height * .40;
  const thoughts = height * .65;
  const home = height * .88;

  sketch.setAttribute('viewBox', `0 0 ${width} ${height}`);
  sketch.replaceChildren();

  function ink(data, color = '#a1816d', thickness = 1.1) {
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', data);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', thickness);
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    sketch.append(path);
  }

  // Two lightly irregular strokes form the main lane.
  ink(`M ${center - 3} ${home - 9}
    C ${center - 14} ${home - 44}, ${center - 20} ${thoughts + 20}, ${center - 10} ${thoughts}
    C ${center + 2} ${thoughts - 29}, ${center + 18} ${writing + 20}, ${center + 8} ${writing}
    C ${center - 1} ${writing - 28}, ${center - 14} ${work + 18}, ${center - 4} ${work - 10}`);

  ink(`M ${center + 2} ${home - 9}
    C ${center - 8} ${home - 43}, ${center - 15} ${thoughts + 19}, ${center - 5} ${thoughts + 1}
    C ${center + 7} ${thoughts - 24}, ${center + 23} ${writing + 21}, ${center + 13} ${writing - 1}
    C ${center + 4} ${writing - 32}, ${center - 8} ${work + 18}, ${center + 1} ${work - 10}`, '#bc9982', .85);

  // The side lanes reach the clickable destination markers.
  ink(`M ${center - 3} ${work + 6}
    C ${center + branch * .24} ${work + 16}, ${center + branch * .5} ${work - 9}, ${center + branch} ${work}`);
  ink(`M ${center + 5} ${work + 9}
    C ${center + branch * .42} ${work + 16}, ${center + branch * .58} ${work - 4}, ${center + branch - 3} ${work + 3}`, '#bc9982', .8);

  ink(`M ${center + 8} ${writing}
    C ${center - branch * .1} ${writing + 12}, ${center - branch * .5} ${writing - 10}, ${center - branch} ${writing}`);
  ink(`M ${center + 7} ${writing + 5}
    C ${center - branch * .14} ${writing + 16}, ${center - branch * .5} ${writing - 4}, ${center - branch + 3} ${writing + 3}`, '#bc9982', .8);

  ink(`M ${center - 8} ${thoughts}
    C ${center + branch * .2} ${thoughts - 12}, ${center + branch * .46} ${thoughts + 10}, ${center + branch} ${thoughts}`);
  ink(`M ${center - 4} ${thoughts + 4}
    C ${center + branch * .18} ${thoughts - 7}, ${center + branch * .54} ${thoughts + 14}, ${center + branch - 3} ${thoughts + 4}`, '#bc9982', .8);

  // The tiny house marks the starting point.
  ink(`M ${center - 8} ${home - 1} L ${center - 1} ${home - 9} L ${center + 8} ${home - 1}
    M ${center - 6} ${home - 3} L ${center - 6} ${home + 7} L ${center + 6} ${home + 7} L ${center + 6} ${home - 3}
    M ${center - 1} ${home + 7} L ${center - 1} ${home + 1} L ${center + 2} ${home + 1} L ${center + 2} ${home + 7}`, '#a1462e', 1);

  // Sparse little trees, just enough to suggest a neighborhood.
  function tree(x, y, size) {
    ink(`M ${x} ${y + size} L ${x} ${y + size * .25}
      M ${x} ${y + size * .55}
      C ${x - size} ${y + size * .5}, ${x - size * .7} ${y - size * .6}, ${x} ${y - size * .7}
      C ${x + size * .8} ${y - size * .65}, ${x + size} ${y + size * .5}, ${x} ${y + size * .55}`,
      '#34543e', .95);
  }

  tree(center - branch * .9, work + 16, 8);
  tree(center - branch * .9 - 14, work + 24, 6);
  tree(center + branch * .76, writing + 34, 8);
  tree(center + branch * .76 + 14, writing + 43, 6);
  tree(center - branch * .8, thoughts + 35, 7);
  tree(center - branch * .8 - 13, thoughts + 44, 5);

  // Each invisible route follows the center of the corresponding ink lanes.
  const toThoughts = `M ${center - 1} ${home - 13}
    C ${center - 11} ${home - 44}, ${center - 17} ${thoughts + 20}, ${center - 8} ${thoughts + 2}`;
  const toWriting = `${toThoughts}
    C ${center + 5} ${thoughts - 27}, ${center + 20} ${writing + 20}, ${center + 10} ${writing + 2}`;
  const toWork = `${toWriting}
    C ${center + 2} ${writing - 25}, ${center - 10} ${work + 18}, ${center - 2} ${work + 8}`;

  const routeData = {
    thoughts: `${toThoughts} C ${center + branch * .2} ${thoughts - 10}, ${center + branch * .46} ${thoughts + 12}, ${center + branch - 5} ${thoughts + 1}`,
    writing: `${toWriting} C ${center - branch * .1} ${writing + 14}, ${center - branch * .5} ${writing - 7}, ${center - branch + 5} ${writing + 1}`,
    work: `${toWork} C ${center + branch * .3} ${work + 16}, ${center + branch * .54} ${work - 7}, ${center + branch - 5} ${work + 1}`
  };
  routes = {};
  Object.entries(routeData).forEach(([name, data]) => {
    const route = svgElement('path', { d: data, fill: 'none', stroke: 'none' });
    routes[name] = route;
    sketch.append(route);
  });
  walker = createMapWalker(sketch);
  placeWalker(false);

  neighborhood.classList.add('has-sketch');
}

function continueWalk() {
  cancelAnimationFrame(animationFrame);
  if (reducedMotion.matches) {
    if (desiredRoute) activeRoute = desiredRoute;
    progress = desiredRoute ? 1 : 0;
    placeWalker(false);
    return;
  }

  // If a different destination is selected, walk home before taking its street.
  if (desiredRoute && progress === 0) activeRoute = desiredRoute;
  const target = desiredRoute === activeRoute ? 1 : 0;
  const from = progress;
  if (from === target) {
    placeWalker(false);
    return;
  }

  const distance = routes[activeRoute].getTotalLength() * Math.abs(target - from);
  const duration = Math.max(140, distance * (target === 1 ? 5.8 : 4));
  const start = performance.now();

  function step(now) {
    const fraction = Math.min(1, (now - start) / duration);
    progress = from + (target - from) * fraction;
    placeWalker(fraction < 1);
    if (fraction < 1) {
      animationFrame = requestAnimationFrame(step);
    } else if (progress === 0 && desiredRoute) {
      continueWalk();
    }
  }

  animationFrame = requestAnimationFrame(step);
}

function chooseDestination(name) {
  if (desiredRoute === name) return;
  desiredRoute = name;
  continueWalk();
}

drawNeighborhood();

neighborhood.querySelectorAll('.destination').forEach((link) => {
  const destination = link.getAttribute('href').replace('.html', '');
  link.addEventListener('pointerenter', () => chooseDestination(destination));
  link.addEventListener('focus', () => chooseDestination(destination));
  link.addEventListener('pointerleave', () => {
    if (document.activeElement !== link) chooseDestination(null);
  });
  link.addEventListener('blur', () => {
    if (!link.matches(':hover')) chooseDestination(null);
  });
});

if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawNeighborhood);
  observer.observe(neighborhood);
} else {
  window.addEventListener('resize', drawNeighborhood);
}
