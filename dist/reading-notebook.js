const journal = document.querySelector('.reading-journals');
const categories = Array.from(journal.querySelectorAll('.reading-categories a'));
const streams = Array.from(journal.querySelectorAll('.reading-stream'));
const index = journal.querySelector('.reading-index');
const spread = journal.querySelector('.reading-spread');
const status = journal.querySelector('.reading-status');
let selectedStream;

function readingSelection(id) {
  const stream = streams.find((item) => item.id === id);
  if (stream) return { stream, note: stream.querySelector('.reading-note') };

  const note = document.getElementById(id);
  if (note?.classList.contains('reading-note')) {
    return { stream: note.closest('.reading-stream'), note };
  }

  return { stream: streams[0], note: streams[0].querySelector('.reading-note') };
}

function showReading(id, animate = true) {
  const { stream, note } = readingSelection(id);

  streams.forEach((item) => {
    item.hidden = item !== stream;
    item.querySelectorAll('.reading-note').forEach((entry) => {
      entry.hidden = entry !== note;
    });
  });
  categories.forEach((category) => {
    if (category.hash === '#' + stream.id) {
      category.setAttribute('aria-current', 'location');
    } else {
      category.removeAttribute('aria-current');
    }
  });

  if (selectedStream !== stream) {
    index.replaceChildren();
    stream.querySelectorAll('.reading-note').forEach((entry) => {
      const link = document.createElement('a');
      link.href = '#' + entry.id;
      const title = document.createElement('span');
      title.className = 'reading-index-title';
      title.textContent = entry.querySelector('h3').textContent;
      const meta = document.createElement('span');
      meta.className = 'reading-index-meta';
      meta.textContent = entry.querySelector('.reading-meta').textContent;
      link.append(title, meta);
      link.addEventListener('click', selectReading);
      index.append(link);
    });
    selectedStream = stream;
  }

  Array.from(index.querySelectorAll('a')).forEach((link) => {
    if (note && link.hash === '#' + note.id) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  index.hidden = !note;
  spread.classList.toggle('is-empty', !note);
  if (animate) status.textContent = note ? 'now reading ' + note.querySelector('h3').textContent : 'now viewing life reads';
}

function selectReading(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const hash = event.currentTarget.hash;
  try {
    if (location.hash !== hash) history.pushState(null, '', hash);
  } catch {
    location.hash = hash;
  }
  showReading(hash.slice(1));
}

categories.forEach((category) => category.addEventListener('click', selectReading));
window.addEventListener('popstate', () => showReading(location.hash.slice(1)));
window.addEventListener('hashchange', () => showReading(location.hash.slice(1)));

showReading(location.hash.slice(1), false);
journal.classList.add('is-enhanced');
