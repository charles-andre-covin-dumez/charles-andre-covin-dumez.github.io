const visionneuse = document.createElement('dialog');
visionneuse.className = 'visionneuse';
const grande = document.createElement('img');
visionneuse.append(grande);
document.body.append(visionneuse);

document.querySelectorAll('a.zoom').forEach(lien => {
  lien.addEventListener('click', e => {
    e.preventDefault();
    grande.src = lien.href;
    grande.alt = lien.querySelector('img')?.alt || '';
    visionneuse.showModal();
    visionneuse.scrollTop = 0;
  });
});

visionneuse.addEventListener('click', () => visionneuse.close());
