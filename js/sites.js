/* Every website in the portfolio. To add one:
   1. put its page through tools/add-site.py (makes work/<slug>/index.html)
   2. add a cut-out person to img/people and a short film to video/
   3. add a line here. head = the highest a head may sit in that site, in px (its headY rule).
      Order = left to right in the line-up. */
window.SITES = [
  { slug: 'comfrt', name: 'Comfrt', img: [828, 1412], bg: 'radial-gradient(70% 80% at 50% 45%,#c3c5cb,#9b9ea7)', ink: '#fff',
    text: 'Calm and soft. You fall through a sleep mask, a blanket covers the screen, and a knit unravels into the next hoodie.',
    head: 110, fit: [1.4, .105, .49], fitPhone: [1.83, .205, .5] },
  { slug: 'uniqlo', name: 'Uniqlo', img: [516, 1126], bg: 'radial-gradient(60% 80% at 50% 40%,#e9eaec,#cbccd0)', ink: '#fff',
    text: 'Each fabric makes its own switch. Cashmere unravels, fleece unzips, and down puffs up and rolls over.',
    head: 64, fit: [1.065, -.015, .51], fitPhone: [1.652, -.01, .53] },
  { slug: 'sp5der', name: 'Sp5der', img: [728, 1499], bg: 'linear-gradient(#d3d3d3 50%,#3c3c3e)', ink: '#fff',
    text: 'Streetwear in black and white. Fly into a hood, rip the page open, and watch a 3D spider web the screen white.',
    head: 110, fit: [1.375, .06, .51], fitPhone: [1.9, .17, .5] },
  { slug: 'polo', name: 'Ralph Lauren', img: [805, 1500], bg: 'radial-gradient(70% 90% at 50% 40%,#1c2f5b,#0c1530)', ink: '#f3ecdb', dark: 1,
    text: 'Navy, cream and slow. A needle stitches each word behind the clothes while silk, curtains and pages turn.',
    head: 110, fit: [.871, .153, .509], fitPhone: [1.557, .253, .5125] },
  { slug: 'north-face', name: 'The North Face', short: 'North Face', img: [740, 1256], bg: 'url(img/bg/north-face.webp) center/cover #56626d', ink: '#fff', dark: 1,
    text: 'A climb in reverse. Scroll down from Everest to Antarctica through zippers, an avalanche and shattering frost.',
    head: 64, headPhone: 110, fit: [1, .015, .5], fitPhone: [1.715, .137, .5] },
  { slug: 'gap', name: 'Gap', img: [758, 1556], bg: 'radial-gradient(70% 90% at 50% 40%,#f3f3f4,#d9d9db)', ink: '#0a1a45',
    text: 'A bright studio. A giant zipper opens the hoodie, the screen turns to knitting, and the gifts can be thrown around.',
    head: 64, fit: [.94, .068, .515], fitPhone: [1.82, .089, .545] },
  { slug: 'nike', name: 'Nike', img: [792, 1310], bg: 'radial-gradient(70% 90% at 50% 35%,#e6e8e9,#b4b6b7)', ink: '#f23b2f',
    text: 'Fast. An air bubble swallows the Air Max, a basketball breaks the glass, and there is a 100 meter sprint to play.',
    fit: [1.05, .08, .5], fitPhone: [1.6, .2, .5] },
  { slug: 'stussy', name: 'Stüssy', img: [753, 1332], bg: 'url(img/bg/stussy.webp) center/cover #3d7480', ink: '#fff', dark: 1,
    text: 'California surf and skate. A wave washes in the first hoodie, and an 8 ball rolls you through to another.',
    fit: [1.05, .08, .5], fitPhone: [1.6, .2, .5] }
];
/* Mockup requests are sent to this address. */
window.CONTACT = 'arnav.webdesign@gmail.com';
/* View counter (goatcounter.com). Put the site code here: for https://mycode.goatcounter.com it is 'mycode'. Empty = off. */
window.GOATCOUNTER = '';
