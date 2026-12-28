/* The cover of Good Eye: the poster of its home screen between two finished jobs. */
const K = window.KIT, job = id => window.JOBS.find(j => j.id === id).doc(0, 'fix'), u = 30, box = (x, y, w, h, color, o) => ({ id: 'b' + x + y, type: 'rect', x: x * u, y: y * u, w: w * u, h: h * u, color, ...o });
const poster = { w: 360, h: 480, bg: '#FFFFFF', els: [box(0, 0, 8, 16, '#F2C12E'), box(4, 1, 7, 7, '#D8271C', { r: 999 }), box(1.5, 5.5, 2, 2, '#1F4E9C', { rot: 45 }), box(1, 8.5, 4, .3, '#141414'),
  { id: 'title', role: 'title', group: 'title', t: ['Good\nEye', '好\n眼力'], x: u, y: 9.25 * u, size: 76, weight: 800, font: 'sans', color: '#141414', align: 'l', lead: .92, track: -.045 }] };
/* three sheets of 192 by 256, with 16 round them and between them */
const body = [job('swiss'), poster, job('poster')].map((doc, i) => K.doc(doc, 0, 16 + i * 208, 52, 192 / doc.w)).join('');
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#D3CBBB"/>${body}${K.defs()}</svg>`;
