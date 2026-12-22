// Rasterises the emblem drawings to white-on-black masks for make_emblems.py. Usage: node scripts/look/icons.cjs <outdir>
const { chromium } = require("playwright"), { writeFileSync } = require("node:fs");
const L = 'class="l"', C = 'class="c"';
const D = {
  // a door: two leaves with studs, and a bar across
  door: `<path d="M2.4 1.4H21.6V4.6H2.4Z"/><path d="M3.8 5.6H6V22H3.8ZM18 5.6H20.2V22H18Z"/><path d="M7 5.6H17V22H7Z"/><path ${C} d="M12 5.6V22M7 11H17M7 16.6H17" style="stroke-width:.8"/><path d="M5 12.2H19V15.2H5Z"/><path ${C} d="M5 11.8H19M5 15.6H19" style="stroke-width:.7"/><circle ${C} cx="9.5" cy="8.4" r=".8" style="fill:#000"/><circle ${C} cx="14.5" cy="8.4" r=".8" style="fill:#000"/><circle ${C} cx="9.5" cy="19.2" r=".8" style="fill:#000"/><circle ${C} cx="14.5" cy="19.2" r=".8" style="fill:#000"/><path d="M1.6 22H22.4V23.4H1.6Z"/>`,
  // an eye
  spies: `<path d="M1 12.4C5.4 5.4 18.6 5.4 23 12.4C18.6 18.2 5.4 18.2 1 12.4Z"/><circle ${C} cx="12" cy="12" r="3.9" style="stroke-width:1.1"/><circle cx="12" cy="12" r="2.1"/><path ${L} d="M2 7.6C6.6 2.4 17.4 2.4 22 7.6" style="stroke-width:1.5"/><path ${L} d="M10.5 17.6C10 20.4 7.4 21.4 5.6 19.8" style="stroke-width:1.3"/>`,
  // a two-handled jar brimming with coin
  treasury: `<path d="M8 9.6H16C20.6 12 20 18.4 15.6 21.6H8.4C4 18.4 3.4 12 8 9.6Z"/><path d="M7 7.4H17V9.2H7Z"/><path ${L} d="M7.4 8.4C2.6 8 2.2 12.6 4.8 14M16.6 8.4C21.4 8 21.8 12.6 19.2 14" style="stroke-width:1.4"/><circle cx="9" cy="5.4" r="2"/><circle cx="12.4" cy="3.6" r="2.1"/><circle cx="15.2" cy="5.6" r="1.9"/><path ${C} d="M5.6 13.6H18.4M5.8 16H18.2" style="stroke-width:.7"/>`,
  bread: `<path ${L} d="M12 23V7" style="stroke-width:1.2"/>${[0, 1, 2, 3, 4].map((i) => [-1, 1].map((s) => `<ellipse cx="${12 + s * 3}" cy="${8 + i * 2.9}" rx="1.35" ry="2.7" transform="rotate(${s * 38} ${12 + s * 3} ${8 + i * 2.9})"/>`).join("")).join("")}<ellipse cx="12" cy="4" rx="1.4" ry="3"/>`,
  // a Corinthian helmet with its crest, face on
  army: `<path d="M12 7.2C6 7.2 4 11 4 15C4 18 4.8 21 6.4 23L11 21.4V15.6H13V21.4L17.6 23C19.2 21 20 18 20 15C20 11 18 7.2 12 7.2Z"/><path ${C} d="M5.8 14.2C7.6 12.8 10 13.4 10.6 15.2C8.8 16 6.8 15.8 5.8 14.2ZM18.2 14.2C16.4 12.8 14 13.4 13.4 15.2C15.2 16 17.2 15.8 18.2 14.2Z" style="fill:#000;stroke-width:.2"/><path d="M12 .6C14.6 1.2 15 4.6 14 6.6H10C9 4.6 9.4 1.2 12 .6Z"/><path ${C} d="M12 1.6V6.6" style="stroke-width:.6"/>`,
  ships: `<path d="M.8 15.4L4.4 14L4 10.8L6.4 13.4H17.4C19.8 13.4 20.6 10 19 7.4C22.6 8 23.4 13 20.8 16.6C20 17.8 18.8 18.4 17.4 18.4H5.2C4.2 18.4 3.6 17.6 3.2 16.6Z"/><path d="M7.4 2.6H16.2V10.4C13.4 11.8 10.2 11.8 7.4 10.4Z"/><path ${L} d="M11.8 1V14" style="stroke-width:.9"/><path ${C} d="M7 15.9H18" style="stroke-width:.7"/><path ${L} d="M7.6 17.6L5.6 22.4M10.4 17.6L8.4 22.4M13.2 17.6L11.2 22.4M16 17.6L14 22.4" style="stroke-width:.9"/>`,
  walls: `<path d="M1.6 22V11.6H3.4V13.2H5.2V11.6H7V13.2H8V4.6H9.6V6.4H11.2V4.6H12.8V6.4H14.4V4.6H16V13.2H17V11.6H18.8V13.2H20.6V11.6H22.4V22Z"/><path ${C} d="M1.6 16.2H22.4M1.6 19.2H9.4M14.6 19.2H22.4M5 16.2V19.2M19 16.2V19.2M8 13.2V22M16 13.2V22M8 9.6H16" style="stroke-width:.55"/><path ${C} d="M10.2 22V19C10.2 16.8 13.8 16.8 13.8 19V22Z" style="fill:#000;stroke-width:.2"/>`,
  // shield over crossed spears
  war: `<path ${L} d="M2.4 21.6L20 4M21.6 21.6L4 4" style="stroke-width:1.3"/><path d="M22.4 1.6L21.4 6.4L17.6 2.6ZM1.6 1.6L2.6 6.4L6.4 2.6Z"/><circle ${C} cx="12" cy="13" r="8.1" style="fill:#000;stroke-width:0"/><circle cx="12" cy="13" r="7.3"/><circle ${C} cx="12" cy="13" r="5.5" style="stroke-width:.7"/><path ${C} d="M8.6 16.8L12 8.6L15.4 16.8" style="stroke-width:1.2;fill:none"/>`,
  // stacked coin with an owl's stare
  silver: `<circle cx="15.4" cy="15" r="7"/><circle ${C} cx="9.6" cy="10" r="8.4" style="fill:#000;stroke-width:0"/><circle cx="9.6" cy="10" r="7.5"/><circle ${C} cx="9.6" cy="10" r="6" style="stroke-width:.6"/><circle ${C} cx="7.4" cy="8.8" r="1.6" style="stroke-width:.8"/><circle ${C} cx="11.8" cy="8.8" r="1.6" style="stroke-width:.8"/><path ${C} d="M9.6 10.4V13" style="stroke-width:1"/>`,
  // a herald's staff
  tongue: `<path ${L} d="M12 11V23" style="stroke-width:1.7"/><path ${L} d="M12 11.4C6.6 10.4 7 5.6 12 5.6C17 5.6 17.4 10.4 12 11.4M12 5.6C8.6 4.8 8 2.6 8.4 .9M12 5.6C15.4 4.8 16 2.6 15.6 .9" style="stroke-width:1.6"/><path d="M11 13.6C7 11.4 4 11.6 1.6 13.4C4.4 14 5 16.2 11 16.4ZM13 13.6C17 11.4 20 11.6 22.4 13.4C19.6 14 19 16.2 13 16.4Z"/>`,
  // a key: Laconian, three-toothed
  secrets: `<circle ${L} cx="12" cy="5" r="3.5" style="stroke-width:2"/><path ${L} d="M12 8.4V21" style="stroke-width:2"/><path d="M12.6 13.4H18.4V15.4H12.6ZM12.6 16.8H17V18.6H12.6ZM12.6 20H18.4V22H12.6Z"/>`,
};
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 384, height: 384 } });
  for (const [k, s] of Object.entries(D)) { await p.setContent(`<style>body{margin:0;background:#000}svg{fill:#fff;width:384px;height:384px}.l{fill:none;stroke:#fff;stroke-linejoin:round;stroke-linecap:round}.c{fill:none;stroke:#000}</style><svg viewBox="-3.4 -3.4 30.8 30.8">${s}</svg>`); writeFileSync(`${process.argv[2]}/${k}.png`, await p.screenshot()); }
  await b.close(); })();
