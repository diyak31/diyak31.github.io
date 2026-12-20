const tour = document.querySelector('.work-tour');
const stops = Array.from(tour.querySelectorAll('.work-stop'));
const panels = Array.from(tour.querySelectorAll('.tour-panel'));
const next = tour.querySelector('.tour-next');
const nextLink = next.querySelector('a');
const status = tour.querySelector('.tour-status');
const panelIds = panels.map((panel) => panel.id);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = null;
let traveling = 0;

function prepareMap(selector, points) {
  const map = tour.querySelector(selector);
  const road = map.querySelector('[data-tour-road]');
  const length = road.getTotalLength();
  const walker = createMapWalker(map);

  // Find each stop's distance along the illustrated street.
  const distances = points.map(([x, y]) => {
    let nearest = 0;
    let best = Infinity;
    for (let sample = 0; sample <= 240; sample++) {
      const distance = length * sample / 240;
      const point = road.getPointAtLength(distance);
      const error = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (error < best) {
        best = error;
        nearest = distance;
      }
    }
    return nearest;
  });

  return { road, walker, distances, distance: 0 };
}

const maps = [
  prepareMap('.work-map-sketch', [[165, 47.6], [94, 106.4], [165, 176.4], [94, 240.8], [165, 306.4]]),
  prepareMap('.work-map-mobile-sketch', [[30, 25.5], [90, 25.5], [150, 25.5], [210, 25.5], [270, 25.5]])
];

function moveTraveler(index, animate) {
  cancelAnimationFrame(traveling);
  const starts = maps.map((map) => map.distance);
  const targets = maps.map((map) => map.distances[index]);
  const duration = Math.min(1800, Math.max(300, Math.abs(targets[0] - starts[0]) * 5.5));
  const started = performance.now();

  function draw(fraction) {
    maps.forEach((map, i) => {
      map.distance = starts[i] + (targets[i] - starts[i]) * fraction;
      const point = map.road.getPointAtLength(map.distance);
      const stride = fraction === 1 ? 0 : Math.sin(map.distance * .6) * 2.9;
      const facing = walkerFacing(map.road, map.distance, targets[i] >= starts[i] ? 1 : -1);
      poseMapWalker(map.walker, { x: point.x, y: point.y - 4 }, stride, facing);
    });
  }

  if (!animate || motion.matches) {
    draw(1);
    return;
  }

  function step(now) {
    const fraction = Math.min(1, (now - started) / duration);
    draw(fraction);
    if (fraction < 1) traveling = requestAnimationFrame(step);
  }
  traveling = requestAnimationFrame(step);
}

function showStop(id, animate = true) {
  if (!panelIds.includes(id)) id = panelIds[0];
  if (current === id) return;
  current = id;
  const selectedIndex = panelIds.indexOf(id);

  panels.forEach((panel) => {
    const selected = panel.id === id;
    panel.hidden = !selected;
    panel.classList.toggle('arriving', selected && animate);
  });

  stops.forEach((stop) => {
    if (stop.hash === '#' + id) {
      stop.setAttribute('aria-current', 'location');
    } else {
      stop.removeAttribute('aria-current');
    }
  });
  moveTraveler(selectedIndex, animate);
  if (animate) status.textContent = 'now viewing ' + stops[selectedIndex].lastElementChild.textContent;

  const following = stops[selectedIndex + 1];
  next.hidden = !following;
  if (following) {
    nextLink.href = following.hash;
    nextLink.textContent = 'next: ' + following.lastElementChild.textContent;
  }
}

function selectStop(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const id = event.currentTarget.hash.slice(1);
  if (current !== id) {
    try {
      history.pushState(null, '', '#' + id);
    } catch {
      location.hash = id;
    }
    showStop(id);
  }
  const activePanel = document.getElementById(id);
  if (activePanel.getBoundingClientRect().top < 0) {
    activePanel.scrollIntoView({ block: 'start' });
  }
}

stops.forEach((stop) => stop.addEventListener('click', selectStop));
nextLink.addEventListener('click', selectStop);

function showLocation() {
  showStop(location.hash.slice(1));
}

window.addEventListener('popstate', showLocation);
window.addEventListener('hashchange', showLocation);

showStop(location.hash.slice(1), false);
tour.classList.add('tour-ready');
