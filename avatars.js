/* Chor Chitti — funny, stylish Gen-Z cartoon avatars (pure inline SVG, no image files needed) */
(() => {
  'use strict';
  const SK = { a: '#ffdbac', b: '#f1c27d', c: '#d99a62', d: '#a8693b', e: '#7a4a28' };
  const BLACK = '#1b1b1f', BROWN = '#4a2c1a', BLONDE = '#f2c94c', PINK = '#ff5fa2', BLUE = '#3aa0ff', PURPLE = '#a855f7';

  const CFG = {
    // ---------- boys ----------
    b1:  { name: 'Swag Bro',     bg: '#7c5cff', bg2: '#ff3d81', skin: SK.b, shirt: '#111827', hair: BLACK,  front: 'quiff',   eyes: 'shades', mouth: 'grin',   x: ['earring', 'chain'] },
    b2:  { name: 'Tongue Out',   bg: '#00b8d4', bg2: '#7c5cff', skin: SK.c, shirt: '#ff3d81', hair: BLONDE, front: 'spiky',   eyes: 'wink',   mouth: 'tongue', x: [] },
    b3:  { name: 'Cap Wala',     bg: '#ff9a3d', bg2: '#ff3d81', skin: SK.d, shirt: '#2b6cff', hair: BLACK,  front: 'cap', hat: '#e11d48', hat2: '#9f1239', eyes: 'normal', mouth: 'smirk', x: ['stubble'] },
    b4:  { name: 'Moochh King',  bg: '#2bb673', bg2: '#ffd24a', skin: SK.a, shirt: '#7c3aed', hair: BLACK,  front: 'none',    eyes: 'normal', mouth: 'grin',   x: ['moustache'] },
    b5:  { name: 'Nerd Bhai',    bg: '#ff3d81', bg2: '#7c5cff', skin: SK.b, shirt: '#16a34a', hair: BROWN,  back: 'curly',   eyes: 'round',  mouth: 'open',   x: [] },
    b6:  { name: 'DJ Bhai',      bg: '#3b82f6', bg2: '#00e5ff', skin: SK.e, shirt: '#f97316', hair: BLUE,   front: 'mohawk',  eyes: 'wink',   mouth: 'grin',   x: ['headphones'] },
    b7:  { name: 'Hoodie Gamer', bg: '#4f46e5', bg2: '#00e5ff', skin: SK.a, shirt: '#6d28d9', hair: BLACK,  front: 'curtains', eyes: 'normal', mouth: 'cat',   x: ['hoodie', 'airpods'] },
    b8:  { name: 'Bucket Boi',   bg: '#f43f5e', bg2: '#ffd24a', skin: SK.d, shirt: '#f97316', hair: BLACK,  front: 'bucket', hat: '#22c55e', hat2: '#15803d', eyes: 'y2k', mouth: 'bubble', x: ['airpods'] },
    b9:  { name: 'E-Boy',        bg: '#1f2937', bg2: '#7c5cff', skin: SK.a, shirt: '#e5e7eb', hair: BLACK,  front: 'curtains', eyes: 'normal', mouth: 'smirk', x: ['earring', 'chain', 'bandaid'] },
    b10: { name: 'Dyed Fade',    bg: '#0ea5e9', bg2: '#a855f7', skin: SK.c, shirt: '#111827', hair: PURPLE, front: 'undercut', eyes: 'happy', mouth: 'grin',  x: ['earring', 'star'] },
    // ---------- girls ----------
    g1:  { name: 'Stylish Queen', bg: '#ff3d81', bg2: '#ffd24a', skin: SK.a, shirt: '#111827', hair: BLACK,  back: 'long', front: 'fringe', eyes: 'shades', mouth: 'smirk', x: ['earring2', 'blush'] },
    g2:  { name: 'Wink Wali',     bg: '#7c5cff', bg2: '#00e5ff', skin: SK.c, shirt: '#ffd24a', hair: BROWN,  back: 'pony', front: 'fringe', eyes: 'wink',   mouth: 'tongue', x: ['blush'] },
    g3:  { name: 'Desi Diva',     bg: '#ff9a3d', bg2: '#e11d48', skin: SK.d, shirt: '#e11d48', hair: BLACK,  back: 'long', front: 'fringe', eyes: 'normal', mouth: 'grin',  x: ['bindi', 'earring2', 'blush'] },
    g4:  { name: 'Bun Geek',      bg: '#2bb673', bg2: '#3b82f6', skin: SK.b, shirt: '#7c3aed', hair: PINK,   back: 'bun',  front: 'fringe', eyes: 'round',  mouth: 'grin',  x: [] },
    g5:  { name: 'Heart Eyes',    bg: '#e11d48', bg2: '#ff9a3d', skin: SK.a, shirt: '#ff3d81', hair: BLONDE, back: 'curly', eyes: 'heart', mouth: 'kiss',  x: ['blush'] },
    g6:  { name: 'Cool Beats',    bg: '#00b8d4', bg2: '#ff3d81', skin: SK.e, shirt: '#1f2937', hair: BLACK,  back: 'long', front: 'fringe', eyes: 'normal', mouth: 'smirk', x: ['headphones', 'earring2'] },
    g7:  { name: 'Space Buns',    bg: '#7c5cff', bg2: '#ff3d81', skin: SK.b, shirt: '#ff3d81', hair: BLUE,   back: 'buns', front: 'fringe', eyes: 'happy',  mouth: 'bubble', x: ['star', 'blush'] },
    g8:  { name: 'Braid Baddie',  bg: '#ffd24a', bg2: '#ff3d81', skin: SK.c, shirt: '#16a34a', hair: BLACK,  back: 'braids', front: 'fringe', eyes: 'y2k',  mouth: 'smirk', x: ['earring2', 'bandaid'] },
    g9:  { name: 'Cozy Beanie',   bg: '#00b8d4', bg2: '#7c5cff', skin: SK.a, shirt: '#6d28d9', hair: BROWN,  back: 'long', front: 'beanie', hat: '#ff9a3d', hat2: '#c2410c', eyes: 'normal', mouth: 'cat', x: ['hoodie', 'airpods', 'blush'] },
    g10: { name: 'Y2K Chic',      bg: '#e11d48', bg2: '#7c5cff', skin: SK.d, shirt: '#111827', hair: BLONDE, back: 'long', front: 'bucket', hat: '#ff5fa2', hat2: '#be185d', eyes: 'y2k', mouth: 'grin', x: ['star', 'earring2'] }
  };

  const INK = '#2a1414';

  function eyeBall(x) {
    return `<circle cx="${x}" cy="52" r="5.6" fill="#fff"/><circle cx="${x}" cy="52.6" r="2.9" fill="${BLACK}"/><circle cx="${x + 1}" cy="51.4" r="1" fill="#fff"/>`;
  }
  function browColor(c) { return (c.hair === BLONDE || c.hair === PINK || c.hair === BLUE || c.hair === PURPLE) ? '#5b3a1e' : c.hair; }
  function brows(c, raised) {
    const col = browColor(c);
    return `<path d="M34 44 Q40 41 46 44" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      (raised
        ? `<path d="M54 40 Q60 35 66 41" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
        : `<path d="M54 44 Q60 41 66 44" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  }

  function build(c) {
    const ex = c.x || [], has = k => ex.indexOf(k) > -1;
    let s = '';
    s += `<rect width="100" height="100" fill="${c.bg}"/><circle cx="50" cy="108" r="62" fill="${c.bg2}" opacity=".45"/>`;

    // ---- back hair ----
    if (c.back === 'long') s += `<path d="M23 54 Q19 14 50 14 Q81 14 77 54 L85 94 L15 94Z" fill="${c.hair}"/>`;
    if (c.back === 'bun') s += `<circle cx="50" cy="14" r="10.5" fill="${c.hair}"/>`;
    if (c.back === 'buns') s += `<circle cx="28" cy="17" r="10" fill="${c.hair}"/><circle cx="72" cy="17" r="10" fill="${c.hair}"/>`;
    if (c.back === 'pony') s += `<path d="M68 28 Q98 30 88 68 Q86 52 74 50Z" fill="${c.hair}"/><circle cx="72" cy="32" r="4" fill="#ff3d81"/>`;
    if (c.back === 'curly') s += [[27, 36], [35, 25], [50, 20], [65, 25], [73, 36], [23, 50], [77, 50]]
      .map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="${c.hair}"/>`).join('');

    // ---- hood (behind head) ----
    if (has('hoodie')) s += `<path d="M16 100 Q13 60 50 58 Q87 60 84 100Z" fill="${c.shirt}"/><path d="M16 100 Q13 60 50 58 Q87 60 84 100Z" fill="#000" opacity=".28"/>`;

    // ---- neck + shirt ----
    s += `<rect x="43" y="70" width="14" height="20" fill="${c.skin}"/>`;
    s += `<path d="M10 100 Q13 80 38 79 L62 79 Q87 80 90 100Z" fill="${c.shirt}"/>`;
    s += `<path d="M41 79 L50 91 L59 79Z" fill="${c.skin}"/>`;
    if (has('hoodie')) s += `<path d="M44 84 V96 M56 84 V96" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
    if (has('chain')) s += `<path d="M40 82 Q50 98 60 82" stroke="#ffd24a" stroke-width="2.6" fill="none"/><circle cx="50" cy="93" r="2.8" fill="#ffd24a"/>`;
    if (c.back === 'braids') s += `<path d="M27 54 Q18 80 29 98" stroke="${c.hair}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M73 54 Q82 80 71 98" stroke="${c.hair}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="28.5" cy="94" r="3.4" fill="#ff3d81"/><circle cx="71.5" cy="94" r="3.4" fill="#ff3d81"/>`;

    // ---- ears + head ----
    s += `<circle cx="26" cy="56" r="4.6" fill="${c.skin}"/><circle cx="74" cy="56" r="4.6" fill="${c.skin}"/>`;
    s += `<ellipse cx="50" cy="54" rx="24" ry="27" fill="${c.skin}"/>`;

    if (has('blush')) s += `<circle cx="32" cy="63" r="4.6" fill="#ff5c8a" opacity=".38"/><circle cx="68" cy="63" r="4.6" fill="#ff5c8a" opacity=".38"/>`;
    if (has('stubble')) s += `<path d="M27 58 Q28 82 50 82 Q72 82 73 58 Q66 74 50 74 Q34 74 27 58Z" fill="#000" opacity=".22"/>`;
    if (has('bandaid')) s += `<g transform="rotate(-25 34 64)"><rect x="27" y="61" width="14" height="6" rx="3" fill="#ffcf9f" stroke="#c98a5a" stroke-width=".8"/><rect x="32" y="61" width="4" height="6" fill="#e6a56d"/></g>`;
    if (has('star')) s += `<path d="M0 -5 L1.5 -1.6 L5 -1.5 L2.3 0.8 L3.2 4.5 L0 2.5 L-3.2 4.5 L-2.3 0.8 L-5 -1.5 L-1.5 -1.6Z" transform="translate(67 62) scale(1.15)" fill="#ffd24a" stroke="#c98a00" stroke-width=".6"/>`;

    // ---- mouth ----
    switch (c.mouth) {
      case 'grin':
        s += `<path d="M37 64 Q50 84 63 64Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M38.5 68 H61.5" stroke="${INK}" stroke-width="1"/>`; break;
      case 'tongue':
        s += `<path d="M39 65 Q50 76 61 65" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M44 70 Q50 86 56 70Z" fill="#ff6b8b" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 71 V77" stroke="${INK}" stroke-width="1" opacity=".5"/>`; break;
      case 'smirk':
        s += `<path d="M41 69 Q53 75 62 64" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
      case 'open':
        s += `<ellipse cx="50" cy="70" rx="7.5" ry="8.5" fill="#5a1a1a" stroke="${INK}" stroke-width="1.5"/><ellipse cx="50" cy="75" rx="4.8" ry="3.2" fill="#ff6b8b"/>`; break;
      case 'kiss':
        s += `<path d="M44.5 67 Q50 61 55.5 67 Q50 75 44.5 67Z" fill="#e8264a"/><path d="M44.5 67 Q50 69 55.5 67" stroke="#8b1230" stroke-width="1" fill="none"/>`; break;
      case 'cat':
        s += `<path d="M39 65 Q44.5 73 50 65 Q55.5 73 61 65" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; break;
      case 'bubble':
        s += `<path d="M44 66 H56" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="71" r="8" fill="#ff9ecb" stroke="#d6447f" stroke-width="1.6"/><path d="M45.5 68 Q47 65.5 49.5 66.2" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85" stroke-linecap="round"/>`; break;
    }
    if (has('moustache')) s += `<path d="M34 64 Q42 55 50 63 Q58 55 66 64 Q58 67 50 65 Q42 67 34 64Z" fill="${c.hair}"/>`;

    // ---- eyes ----
    switch (c.eyes) {
      case 'normal': s += eyeBall(40) + eyeBall(60) + brows(c, true); break;
      case 'wink': s += eyeBall(40) + `<path d="M54 53.5 Q60 46.5 66 53.5" stroke="${BLACK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` + brows(c, true); break;
      case 'happy': s += `<path d="M33 54 Q40 45 47 54 M53 54 Q60 45 67 54" stroke="${BLACK}" stroke-width="3" fill="none" stroke-linecap="round"/>`; break;
      case 'shades':
        s += `<path d="M30 50 L25 53 M70 50 L75 53" stroke="#111" stroke-width="2.4"/>` +
          `<rect x="29" y="45" width="19.5" height="12.5" rx="5" fill="#111"/><rect x="51.5" y="45" width="19.5" height="12.5" rx="5" fill="#111"/>` +
          `<rect x="47" y="48.5" width="6" height="2.6" fill="#111"/>` +
          `<path d="M33 49 L38 49 M55 49 L60 49" stroke="#fff" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>`; break;
      case 'y2k':
        s += `<path d="M30 50 L25 52 M70 50 L75 52" stroke="#111" stroke-width="2.2"/>` +
          `<rect x="29.5" y="46.5" width="19" height="9" rx="4" fill="#ff7ab8" fill-opacity=".88" stroke="#111" stroke-width="2"/><rect x="51.5" y="46.5" width="19" height="9" rx="4" fill="#ff7ab8" fill-opacity=".88" stroke="#111" stroke-width="2"/>` +
          `<path d="M48.5 50 H51.5" stroke="#111" stroke-width="2"/><path d="M33 49.5 L38 49.5 M55 49.5 L60 49.5" stroke="#fff" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>`; break;
      case 'round':
        s += `<circle cx="40" cy="52" r="9" fill="#fff" fill-opacity=".3" stroke="#222" stroke-width="2.4"/><circle cx="60" cy="52" r="9" fill="#fff" fill-opacity=".3" stroke="#222" stroke-width="2.4"/>` +
          `<path d="M49 51 Q50 49 51 51" stroke="#222" stroke-width="2.2" fill="none"/>` +
          `<circle cx="40" cy="52.5" r="2.8" fill="${BLACK}"/><circle cx="60" cy="52.5" r="2.8" fill="${BLACK}"/>`; break;
      case 'heart':
        s += `<path d="M0 7 C-9 -1 -7 -9 0 -4 C7 -9 9 -1 0 7Z" transform="translate(40 52)" fill="#ff2d55"/><path d="M0 7 C-9 -1 -7 -9 0 -4 C7 -9 9 -1 0 7Z" transform="translate(60 52)" fill="#ff2d55"/>`; break;
    }
    if (has('bindi')) s += `<circle cx="50" cy="40" r="2.4" fill="#e11d48"/>`;

    // ---- front hair / hats ----
    switch (c.front) {
      case 'quiff':
        s += `<path d="M26 50 Q22 22 50 21 Q78 22 74 50 Q70 36 56 34 Q40 33 26 50Z" fill="${c.hair}"/><ellipse cx="57" cy="20" rx="18" ry="9.5" fill="${c.hair}"/>`; break;
      case 'spiky':
        s += `<path d="M26 47 L23 28 L34 35 L37 17 L46 31 L54 13 L60 31 L70 19 L71 35 L79 27 L74 47 Q50 31 26 47Z" fill="${c.hair}"/>`; break;
      case 'mohawk':
        s += `<path d="M42 34 L43 12 L49 24 L52 6 L57 24 L63 13 L60 34Z" fill="${c.hair}"/>`; break;
      case 'fringe':
        s += `<path d="M25 56 Q21 16 50 16 Q79 16 75 56 Q70 34 58 28 Q46 38 25 56Z" fill="${c.hair}"/>`; break;
      case 'curtains':
        s += `<path d="M24 58 Q19 12 50 12 Q81 12 76 58 Q70 38 50 29 Q30 38 24 58Z" fill="${c.hair}"/>`; break;
      case 'undercut':
        s += `<path d="M28 44 Q27 17 50 17 Q73 17 72 44 Q62 29 50 29 Q38 29 28 44Z" fill="${c.hair}"/><ellipse cx="52" cy="17" rx="17" ry="9.5" fill="${c.hair}"/><path d="M26 54 Q24 38 28 44 L30 56Z M74 54 Q76 38 72 44 L70 56Z" fill="#000" opacity=".4"/>`; break;
      case 'cap':
        s += `<path d="M25 46 Q26 16 50 16 Q74 16 75 46Z" fill="${c.hat}"/><path d="M48 43 H91 Q93 51 83 51 H48Z" fill="${c.hat2}"/><circle cx="50" cy="16" r="3" fill="${c.hat2}"/>`; break;
      case 'beanie':
        s += `<path d="M24 44 Q23 12 50 12 Q77 12 76 44Z" fill="${c.hat}"/><rect x="22.5" y="36" width="55" height="11" rx="5" fill="${c.hat2}"/><circle cx="50" cy="9" r="6" fill="${c.hat2}"/><path d="M30 18 V36 M40 14 V36 M50 13 V36 M60 14 V36 M70 18 V36" stroke="#000" opacity=".12" stroke-width="2"/>`; break;
      case 'bucket':
        s += `<path d="M28 42 Q27 14 50 14 Q73 14 72 42Z" fill="${c.hat}"/><ellipse cx="50" cy="42" rx="33" ry="8" fill="${c.hat2}"/><path d="M29 36 Q50 41 71 36" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>`; break;
    }
    if (has('headphones')) s += `<path d="M24 54 Q23 12 50 12 Q77 12 76 54" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/><rect x="18" y="46" width="9.5" height="19" rx="4.5" fill="#ff3d81"/><rect x="72.5" y="46" width="9.5" height="19" rx="4.5" fill="#ff3d81"/>`;
    if (has('airpods')) s += `<rect x="21.5" y="55" width="4" height="13" rx="2" fill="#fff" stroke="#cfd3f5" stroke-width=".6"/><rect x="74.5" y="55" width="4" height="13" rx="2" fill="#fff" stroke="#cfd3f5" stroke-width=".6"/>`;
    if (has('earring')) s += `<circle cx="26" cy="63.5" r="2.8" fill="#ffd24a"/>`;
    if (has('earring2')) s += `<circle cx="26" cy="64" r="2.8" fill="#ffd24a"/><circle cx="74" cy="64" r="2.8" fill="#ffd24a"/>`;
    return s;
  }

  const cache = {};
  window.AVATAR_IDS = Object.keys(CFG);
  window.avHTML = function (id) {
    if (!CFG[id]) id = 'b1';
    return cache[id] || (cache[id] =
      `<span class="av-img" title="${CFG[id].name}"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${build(CFG[id])}</svg></span>`);
  };
})();
