const zoom = document.getElementById('zoom');
document.querySelectorAll('figure img').forEach(img => {
  img.addEventListener('click', () => {
    const big = zoom.querySelector('img');
    big.src = img.src;
    big.alt = img.alt;
    zoom.showModal();
  });
});
zoom.addEventListener('click', () => zoom.close());
