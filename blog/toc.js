// A contents list that stays in view: a column on the left from 1100px, behind a button on a smaller window. It copies the links of .toc.
{
    const box = document.querySelector('.toc'), wide = matchMedia('(min-width: 1100px)'), side = document.createElement('details'), head = document.createElement('summary');
    head.textContent = 'Contents'; side.className = 'side'; side.append(head, box.querySelector('ol').cloneNode(true)); box.after(side);
    const links = [...side.querySelectorAll('a')], parts = links.map(a => document.querySelector(a.getAttribute('href')));
    const fit = () => side.open = wide.matches; wide.addEventListener('change', fit); fit();
    head.addEventListener('click', e => { if (wide.matches) e.preventDefault(); });
    links.forEach(a => a.addEventListener('click', () => { if (!wide.matches) side.open = false; }));
    document.addEventListener('click', e => { if (!wide.matches && !side.contains(e.target)) side.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !wide.matches && side.open) { side.open = false; head.focus(); } });
    const mark = () => {
        const n = parts.filter(p => p.getBoundingClientRect().top < innerHeight * .3).length - 1;
        links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
}
