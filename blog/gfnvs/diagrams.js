// The two simple drawings of "How it works", seen from above.
{
    const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
    const cam = (x, y, c) => `<path d="M${x - 9} ${y - 12}L${x} ${y}L${x + 9} ${y - 12}Z" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><rect x="${x - 11}" y="${y}" width="22" height="15" rx="3" fill="${c}"/>`;
    const once = (el, f) => { const o = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) { o.disconnect(); f(); } }, { threshold: .7 }); o.observe(el); };

    // ---- 1: slide a guess along the ray of camera 1; camera 2 sees the wall behind (or in front of) the guess
    const A = [130, 262], B = [300, 262], wall = 62, hit = 200, W = 24, colors = ['#8e6bbf', '#4a90d9', '#f0b429', '#5bb8a6', '#7a8794', '#3e6fb0', '#e8c36a', '#d64541', '#58a55c', '#a07cc5', '#4a90d9', '#f0b429', '#5bb8a6', '#7a8794', '#3e6fb0', '#e8c36a', '#8e6bbf', '#58a55c'];
    const color = x => colors[Math.max(0, Math.min(colors.length - 1, Math.floor((x - 20) / W)))], s1 = $('d-depth'), r1 = $('d-guess');
    s1.innerHTML = colors.map((c, i) => `<rect x="${20 + i * W}" y="${wall - 16}" width="${W - 1}" height="16" fill="${c}"/>`).join('') + `<text x="20" y="${wall - 26}">Wall</text>
        <line id="d-a" stroke="#222" stroke-width="2"/><line id="d-b" stroke="#222" stroke-width="2"/><line id="d-c" stroke="#222" stroke-width="1.5" stroke-dasharray="4 4"/><circle id="d-p" r="8" fill="#fff" stroke="#222" stroke-width="3"/><text id="d-l" class="on">guess</text>
        ${cam(...A, '#222')}${cam(...B, '#222')}<rect id="d-s1" x="58" y="250" width="44" height="44" rx="4"/><rect id="d-s2" x="328" y="250" width="44" height="44" rx="4"/><text x="80" y="312" text-anchor="middle">Photo 1</text><text x="350" y="312" text-anchor="middle">Photo 2</text><text id="d-q" x="215" y="286" text-anchor="middle" class="big"></text>`;
    function depth() {
        const d = .5 + r1.value / 1000 * .75, p = [A[0] + (hit - A[0]) * d, A[1] + (wall - A[1]) * d], x = B[0] + (p[0] - B[0]) / d, same = color(x) === color(hit), end = d < 1 ? [x, wall] : p;
        set($('d-a'), { x1: A[0], y1: A[1] - 12, x2: p[0], y2: p[1] }); set($('d-b'), { x1: B[0], y1: B[1] - 12, x2: d < 1 ? p[0] : x, y2: d < 1 ? p[1] : wall }); set($('d-c'), { x1: d < 1 ? p[0] : x, y1: d < 1 ? p[1] : wall, x2: end[0], y2: end[1] });
        set($('d-p'), { cx: p[0], cy: p[1], fill: same ? '#d64541' : '#fff' }); set($('d-l'), { x: p[0] + 16, y: p[1] + (d > .9 ? 20 : 5) }); set($('d-s1'), { fill: color(hit) }); set($('d-s2'), { fill: color(x) }); $('d-q').textContent = same ? 'same' : 'different';
        $('d-say').textContent = same ? 'Both photos show the same color, so the guess lies on the wall. This is the depth.' : d < 1 ? 'The guess is too near. Photo 2 looks past it and sees another part of the wall.' : 'The guess is too far, behind the wall. Photo 2 sees another part of the wall.';
    }
    let run1 = 0; r1.oninput = () => { run1 = -1; depth(); }; r1.value = calm ? 667 : 0; depth();
    if (!calm) once(s1, () => { if (run1 < 0) return; const t0 = performance.now(), f = now => { if (run1 < 0) return; const t = Math.min(1, (now - t0) / 6500), up = Math.min(1, t / .72), back = Math.max(0, (t - .8) / .2); r1.value = back ? 1000 - 333 * back * (2 - back) : 1000 * up; depth(); if (t < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });

    // ---- 2: three photos see the point, a tree hides it from the third
    const s2 = $('d-trust'), P = [240, 62], cams = [[60, 'Photo 1', [214, 69, 65]], [150, 'Photo 2', [201, 74, 66]], [400, 'Photo 3', [88, 165, 92]]], N = 240, y0 = 252, tree = [320, 157], plain = [1 / 3, 1 / 3, 1 / 3], good = [.48, .5, .02], both = document.querySelectorAll('#d-way button');
    s2.innerHTML = `<rect x="20" y="46" width="440" height="16" fill="#d8d8d8"/><rect x="215" y="46" width="50" height="16" fill="#d64541"/><text x="20" y="36">Wall</text>` + cams.map(([x], i) => { const e = i === 2 ? [tree[0] + 14, tree[1] + 17] : P; return `<line x1="${x}" y1="${y0 - 12}" x2="${e[0]}" y2="${e[1]}" stroke="#222" stroke-width="2"/>${cam(x, y0, '#222')}<rect id="d-t${i}" rx="4" fill="rgb(${cams[i][2]})"/><text x="${x}" y="336" text-anchor="middle">${cams[i][1]}</text><text id="d-w${i}" x="${x}" y="354" text-anchor="middle" class="on"></text>`; }).join('')
        + `<line x1="${tree[0]}" y1="${tree[1]}" x2="${P[0]}" y2="${P[1]}" stroke="#999" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="${tree[0]}" cy="${tree[1]}" r="22" fill="#58a55c"/><text x="${tree[0] + 30}" y="${tree[1] + 5}">Tree</text><line x1="${N}" y1="${y0 - 12}" x2="${P[0]}" y2="${P[1]}" stroke="#e8590c" stroke-width="2.5"/>${cam(N, y0, '#e8590c')}<rect id="d-n" x="${N - 22}" y="274" width="44" height="44" rx="4" stroke="#e8590c" stroke-width="3"/><text x="${N}" y="336" text-anchor="middle" class="on">New pixel</text>`;
    let w = plain.slice(), run2 = 0;
    function trust() {
        w.forEach((v, i) => { const z = 44 * Math.sqrt(v / .5); set($('d-t' + i), { x: cams[i][0] - z / 2, y: 296 - z / 2, width: z, height: z }); $('d-w' + i).textContent = Math.round(v * 100) + '%'; });
        set($('d-n'), { fill: `rgb(${[0, 1, 2].map(c => Math.round(w.reduce((s, v, i) => s + v * cams[i][2][c], 0)))})` });
    }
    function choose(k) {
        both.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); $('d-say2').textContent = k ? 'The tree hides the point from photo 3, so photo 3 gets almost no weight. The new pixel has the color of the wall.' : 'Every photo counts the same. The green of the tree leaks into the new pixel and makes it brown.';
        const from = w.slice(), to = k ? good : plain, t0 = performance.now(), id = ++run2, f = now => { if (id !== run2) return; const t = calm ? 1 : Math.min(1, Math.max(0, now - t0) / 900), e = t * t * (3 - 2 * t); w = from.map((v, i) => v + (to[i] - v) * e); trust(); if (t < 1) requestAnimationFrame(f); }; f(t0);
    }
    let touched = false; both.forEach((b, i) => b.onclick = () => { touched = true; choose(i); }); choose(calm ? 1 : 0); if (!calm) once(s2, () => setTimeout(() => { if (!touched) choose(1); }, 3500));
}
