/* Only BANG! and Risk load this module. The lobby and active connection stay available. */
const mustRotate = matchMedia('(max-width: 700px) and (orientation: portrait) and (pointer: coarse) and (hover: none)');
const page = document.body;
const board = document.getElementById('game-board');
const roomForm = document.getElementById('lobby-form');
const query = new URLSearchParams(location.search);
const solo = query.get('bots') === '1' && !query.has('grup') && !query.has('sala');
const game = page.dataset.game === 'bang' ? 'BANG!' : 'Risk';

function notice(message) {
  const panel = document.createElement('section');
  panel.className = 'pr-rotate';
  panel.tabIndex = -1;
  panel.hidden = true;
  panel.setAttribute('role', 'status');
  const icon = document.createElement('span');
  icon.className = 'pr-rotate-icon';
  icon.textContent = '↻';
  icon.setAttribute('aria-hidden', 'true');
  const copy = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = 'Gira el mòbil per jugar';
  const detail = document.createElement('p');
  detail.textContent = message;
  copy.append(title, detail);
  panel.append(icon, copy);
  return panel;
}
const why = game === 'BANG!' ? 'Així veuràs els rivals i les cartes alhora.' : 'Així tindràs espai per veure el mapa i triar territoris.';
const menuNotice = notice(game + ' es juga en horitzontal al mòbil. ' + why);
const readyNotice = notice('Prepara el mòbil en horitzontal abans de començar.');
const playNotice = notice(solo
  ? 'Recuperaràs el tauler quan tornis a posar el mòbil en horitzontal.'
  : 'Torna a posar el mòbil en horitzontal per recuperar el tauler. El rellotge de la sala no s’atura.');
roomForm.prepend(menuNotice);
document.getElementById('lobby-controls').prepend(readyNotice);
board.before(playNotice);

function sync() {
  const block = mustRotate.matches;
  const focusInBoard = board.contains(document.activeElement);
  const focusOnNotice = playNotice.contains(document.activeElement);
  page.toggleAttribute('data-pr-rotate', block);
  page.toggleAttribute('data-pr-rotate-solo', solo && block);
  board.inert = block;
  menuNotice.hidden = readyNotice.hidden = playNotice.hidden = !block;
  if (block && focusInBoard) playNotice.focus({preventScroll: true});
  if (!block && focusOnNotice) document.getElementById('game-heading').focus({preventScroll: true});
}
function blockStart(event, panel) {
  if (!mustRotate.matches) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  panel.focus({preventScroll: true});
}
// Prevent an implicit form submission on Enter as well as a tap on Start.
roomForm.addEventListener('submit', event => { if (solo) blockStart(event, menuNotice); }, true);
document.getElementById('start-room').addEventListener('click', event => blockStart(event, readyNotice), true);
// Some browsers send resize before updating orientation. The media-query event follows.
mustRotate.addEventListener('change', sync);
window.addEventListener('pageshow', sync);
sync();
