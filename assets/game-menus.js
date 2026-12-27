/* A solo entry is explicit; real group and room invitations take precedence. */
(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('bots') !== '1' || params.has('grup') || params.has('sala')) return;
  document.documentElement.dataset.prEntry = 'bots';
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-bots-label]').forEach(node => {
      node.textContent = node.dataset.botsLabel;
    });
  }, { once: true });
})();
