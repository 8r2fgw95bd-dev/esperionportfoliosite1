/* Every website in the portfolio. To add one:
   1. put its page through tools/add-site.py (makes work/<slug>/index.html)
   2. add a cut-out person to img/people and a short film to video/
   3. add a line here. head = the highest a head may sit in that site, in px (its headY rule).
      Order = left to right in the line-up. */
window.SITES = [
  { slug: 'comfrt', name: 'Comfrt', img: [828, 1412], bg: 'radial-gradient(80% 90% at 50% 40%,#edf3f7,#d6e2ea)', ink: '#2b2422',
    text: 'A day at home. Shop by the hour from 8 AM in bed, then pull the lamp cord at 10 PM and the page goes dark.',
    head: 110, fit: [1.4, .105, .49], fitPhone: [1.83, .205, .5] },
  { slug: 'uniqlo', name: 'Uniqlo', img: [516, 1126], bg: 'linear-gradient(#fff 55%,#ececec)', ink: '#f00',
    text: 'A catalog that listens. Change the red words in one sentence and every product, color and video sorts itself.',
    head: 64, fit: [1.065, -.015, .51], fitPhone: [1.652, -.01, .53] },
  { slug: 'sp5der', name: 'Sp5der', img: [728, 1499], bg: 'linear-gradient(#d3d3d3 50%,#3c3c3e)', ink: '#fff',
    text: 'Streetwear in black and white. Fly into a hood, rip the page open, and watch a 3D spider web the screen white.',
    head: 110, fit: [1.375, .06, .51], fitPhone: [1.9, .17, .5] },
  { slug: 'polo', name: 'Ralph Lauren', img: [805, 1500], bg: 'radial-gradient(70% 90% at 50% 40%,#1c2f5b,#0c1530)', ink: '#f3ecdb', dark: 1,
    text: 'Navy, cream and slow. A needle stitches each word behind the clothes while silk, curtains and pages turn.',
    head: 110, fit: [.871, .153, .509], fitPhone: [1.557, .253, .5125] },
  { slug: 'north-face', name: 'The North Face', short: 'North Face', img: [740, 1256], bg: 'url(img/bg/north-face.webp) center/cover #8a7796', ink: '#fff', dark: 1,
    text: 'A film you scroll through. Climb a real map of Everest, stop at the gear on the way, then ski back down.',
    head: 64, headPhone: 110, fit: [1, .015, .5], fitPhone: [1.715, .137, .5] },
  { slug: 'gap', name: 'Gap', img: [758, 1556], bg: 'radial-gradient(70% 90% at 50% 40%,#f3f3f4,#d9d9db)', ink: '#0a1a45',
    text: 'A bright studio. A giant zipper opens the hoodie, the screen turns to knitting, and the gifts can be thrown around.',
    head: 64, fit: [.94, .068, .515], fitPhone: [1.82, .089, .545] },
  { slug: 'nike', name: 'Nike', img: [792, 1310], bg: 'linear-gradient(#f0f0ed,#dcdcd8)', ink: '#ff4b00',
    text: 'A fast sports ad. Four people walk in step, giant shoe names slam in behind the shoes, and jackets switch from person to person.',
    fit: [1.05, .08, .5], fitPhone: [1.6, .2, .5] },
  { slug: 'stussy', name: 'Stüssy', img: [753, 1332], bg: 'url(img/bg/stussy.webp) center/cover #4e8b96', ink: '#fff', dark: 1,
    text: 'All the clothes laid out clean, then one button takes you to a taped up wall of photocopies you can drag and draw on.',
    fit: [1.05, .08, .5], fitPhone: [1.6, .2, .5] }
];
/* Mockup requests are sent to this address. */
window.CONTACT = 'arnav.webdesign@gmail.com';
/* View counter (goatcounter.com). Put the site code here: for https://mycode.goatcounter.com it is 'mycode'. Empty = off. */
window.GOATCOUNTER = '';
