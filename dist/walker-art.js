function walkerElement(tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function createMapWalker(parent) {
  const group = walkerElement('g', {
    class: 'walker',
    'aria-hidden': 'true',
    fill: 'none',
    stroke: '#684c3c',
    'stroke-width': '.95',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  });
  const legs = walkerElement('path', { class: 'walker-legs' });
  const arms = walkerElement('path', { class: 'walker-arms' });
  const torso = walkerElement('path', {
    d: 'M -.1 -14 Q -1.3 -12.3 -.9 -10 L -.3 -8.1 M 1.2 -13.8 Q 2.2 -11.4 1.2 -8.1'
  });
  const head = walkerElement('path', {
    d: 'M -1.8 -16.4 Q -2.35 -18.8 .1 -19.2 Q 2.25 -19.5 2.45 -17.35 L 3 -16.65 L 2.25 -16.25 Q 2.2 -14.65 .55 -14.65 Q -1.3 -14.65 -1.8 -16.4 Z',
    fill: '#faefe1',
    'stroke-width': '.85'
  });
  const hair = walkerElement('path', {
    d: 'M -1.9 -17.1 Q -2.6 -18.7 -.7 -19.2 Q 1.2 -19.8 2.15 -18.7',
    'stroke-width': '.9'
  });

  group.append(arms, legs, torso, head, hair);
  parent.append(group);
  return { group, legs, arms, parent };
}

function poseMapWalker(walker, point, stride, facing, bounce = 0) {
  // Keep the sketch's proportions even on a stretched responsive map.
  const viewBox = walker.parent.viewBox.baseVal;
  const scaleX = walker.parent.clientWidth ? viewBox.width / walker.parent.clientWidth : 1;
  const scaleY = walker.parent.clientHeight ? viewBox.height / walker.parent.clientHeight : 1;
  walker.group.setAttribute('transform',
    `translate(${point.x} ${point.y - bounce}) scale(${facing * scaleX} ${scaleY})`);

  walker.legs.setAttribute('d',
    `M -.5 -8.1 Q ${-1.2 + stride * .4} -4.6 ${-2 + stride} -.5 l 1.7 .1
     M 1 -8.1 Q ${1.5 - stride * .48} -4.4 ${1.8 - stride} -.35 l 1.55 .1`);
  walker.arms.setAttribute('d',
    `M .7 -13.4 Q ${2.7 - stride * .45} -10.8 ${2.3 - stride * .55} -8.8
     M -.5 -13.1 Q ${-2.6 + stride * .45} -10.6 ${-2.05 + stride * .55} -8.6`);
}

function walkerFacing(path, distance, direction = 1) {
  const before = path.getPointAtLength(Math.max(0, distance - 2));
  const after = path.getPointAtLength(Math.min(path.getTotalLength(), distance + 2));
  return (after.x - before.x) * direction < 0 ? -1 : 1;
}
