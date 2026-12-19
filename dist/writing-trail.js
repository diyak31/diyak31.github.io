const trail = document.querySelector('.writing-trail');
const svg = trail.querySelector('.writing-ink');
const stops = Array.from(trail.querySelectorAll('.writing-stop'));

function drawTrail() {
  const bounds = trail.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
  const points = stops.map((stop) => {
    const box = stop.getBoundingClientRect();
    return { x: box.left - bounds.left + box.width / 2, y: box.top - bounds.top + box.height / 2 };
  });

  function drawPath(offset) {
    let data = `M ${points[0].x + offset} ${points[0].y}`;
    points.slice(1).forEach((point, index) => {
      const before = points[index];
      const middle = (point.y + before.y) / 2;
      const bend = index % 2 === 0 ? 4 : -3;
      data += ` C ${before.x + bend + offset} ${middle}, ${point.x - bend + offset} ${middle}, ${point.x + offset} ${point.y}`;
    });
    return data;
  }

  svg.querySelector('.ink-primary').setAttribute('d', drawPath(0));
  svg.querySelector('.ink-secondary').setAttribute('d', drawPath(2.8));
}

trail.querySelectorAll('.writing-preview').forEach((button) => {
  const summary = document.getElementById(button.getAttribute('aria-controls'));
  const title = button.closest('li').querySelector('a').textContent;
  const setExpanded = (expanded) => {
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', (expanded ? 'hide preview of ' : 'preview ') + title);
    button.innerHTML = expanded ? '<span aria-hidden="true">−</span> close' : '<span aria-hidden="true">+</span> preview';
    summary.hidden = !expanded;
    button.closest('li').classList.toggle('is-open', expanded);
    drawTrail();
  };
  button.hidden = false;
  setExpanded(false);
  button.addEventListener('click', () => setExpanded(button.getAttribute('aria-expanded') !== 'true'));
});

drawTrail();
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawTrail);
  observer.observe(trail);
} else {
  window.addEventListener('resize', drawTrail);
}
