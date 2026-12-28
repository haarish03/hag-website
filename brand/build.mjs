// Writes every logo file in this folder from one drawing: node brand/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INK = "#0a1220", WHITE = "#ffffff", AMBER = "#ffb31a";
// One gradient for the ribbon of each letter: from, to, colours.
const ribbons = [
  ["x1=\"14\" y1=\"88\" x2=\"82\" y2=\"8\"", ["#ff7a18", "#ff4d5e", "#ff2e93"]],
  ["x1=\"98\" y1=\"88\" x2=\"170\" y2=\"8\"", ["#8b3dff", "#5b5cff", "#2f7bff"]],
  ["x1=\"181\" y1=\"8\" x2=\"240\" y2=\"88\"", ["#00b8d9", "#08c0b4", "#12c98a"]],
];
const defs = `<defs>${ribbons.map(([line, c], i) => `<linearGradient id="hag${i}" gradientUnits="userSpaceOnUse" ${line}>${c.map((s, n) => `<stop offset="${n / 2}" stop-color="${s}"/>`).join("")}</linearGradient>`).join("")}</defs>`;
// Each letter is a ribbon of work and the solid blocks it runs through.
const H = (block, ribbon) => `<path fill="${block}" d="M12 8h19v24.500a24 24 0 0 0-19 12zM84 88H65V63.500a24 24 0 0 0 19-12z"/><path fill="none" stroke="${ribbon}" stroke-width="19" d="M21.500 88V62a14 14 0 0 1 14-14h25a14 14 0 0 0 14-14V8"/>`;
const A = (block, ribbon) => `<path fill="${block}" d="M121 50.500h26v19h-26z"/><path fill="none" stroke="${ribbon}" stroke-width="19" d="M107.500 88V41.500a24 24 0 0 1 24-24h5a24 24 0 0 1 24 24V88"/>`;
const G = (block, ribbon) => `<path fill="${block}" d="M217 39h36v49h-19V58h-17z"/><path fill="none" stroke="${ribbon}" stroke-width="19" d="M246 17.500h-32a24 24 0 0 0-24 24v13a24 24 0 0 0 24 24h15"/>`;
const letters = (block, plain) => [H, A, G].map((draw, i) => draw(block, plain ? block : `url(#hag${i})`)).join("");
// "Solutions" in Archivo, as outlines, so that the logo needs no font. It is as wide as the letters above it.
const LINE = { width: 7604, d: "M407 12Q334 12 270 2Q206 -9 158 -34Q109 -59 82 -102Q54 -145 54 -210Q54 -213 54 -217Q54 -221 55 -223L207 -223Q207 -220 207 -214Q206 -209 206 -203Q206 -172 230 -151Q254 -131 299 -121Q344 -112 404 -112Q433 -112 461 -114Q488 -117 512 -122Q536 -128 555 -137Q573 -146 584 -159Q594 -172 594 -189Q594 -215 572 -231Q550 -247 513 -257Q476 -268 430 -275Q383 -283 333 -292Q283 -302 237 -316Q190 -331 153 -354Q116 -377 94 -413Q72 -449 72 -500Q72 -549 95 -586Q118 -624 162 -649Q205 -674 267 -686Q328 -699 405 -699Q482 -699 543 -685Q603 -672 644 -646Q685 -621 707 -584Q728 -547 728 -499L728 -485L578 -485L578 -496Q578 -520 557 -537Q535 -555 498 -565Q461 -575 412 -575Q349 -575 309 -566Q269 -558 250 -543Q230 -528 230 -508Q230 -485 252 -470Q274 -456 311 -447Q348 -438 395 -430Q441 -422 491 -412Q541 -403 588 -389Q634 -375 671 -351Q708 -328 730 -293Q752 -258 752 -208Q752 -128 708 -79Q664 -31 587 -9Q509 12 407 12ZM1348 12Q1220 12 1126 -29Q1032 -70 982 -149Q931 -228 931 -343Q931 -459 982 -538Q1032 -617 1126 -658Q1220 -699 1348 -699Q1478 -699 1571 -658Q1664 -617 1715 -538Q1765 -459 1765 -343Q1765 -228 1715 -149Q1664 -70 1571 -29Q1478 12 1348 12ZM1348 -114Q1406 -114 1454 -128Q1501 -143 1536 -170Q1570 -197 1589 -238Q1607 -279 1607 -332L1607 -356Q1607 -409 1589 -449Q1570 -490 1536 -517Q1501 -545 1454 -558Q1406 -572 1348 -572Q1290 -572 1243 -558Q1196 -545 1162 -517Q1127 -490 1109 -449Q1090 -409 1090 -356L1090 -332Q1090 -279 1109 -238Q1127 -197 1162 -170Q1196 -143 1243 -128Q1290 -114 1348 -114ZM1985 0L1985 -687L2139 -687L2139 -133L2550 -133L2550 0ZM3051 12Q2931 12 2852 -25Q2772 -62 2732 -132Q2692 -202 2692 -299L2692 -687L2846 -687L2846 -306Q2846 -214 2899 -164Q2952 -114 3051 -114Q3149 -114 3203 -164Q3256 -214 3256 -306L3256 -687L3410 -687L3410 -299Q3410 -202 3370 -132Q3330 -62 3251 -25Q3171 12 3051 12ZM3871 0L3871 -554L3590 -554L3590 -687L4305 -687L4305 -554L4025 -554L4025 0ZM4491 0L4491 -687L4645 -687L4645 0ZM5280 12Q5152 12 5058 -29Q4964 -70 4914 -149Q4863 -228 4863 -343Q4863 -459 4914 -538Q4964 -617 5058 -658Q5152 -699 5280 -699Q5410 -699 5503 -658Q5596 -617 5647 -538Q5697 -459 5697 -343Q5697 -228 5647 -149Q5596 -70 5503 -29Q5410 12 5280 12ZM5280 -114Q5338 -114 5386 -128Q5433 -143 5468 -170Q5502 -197 5521 -238Q5539 -279 5539 -332L5539 -356Q5539 -409 5521 -449Q5502 -490 5468 -517Q5433 -545 5386 -558Q5338 -572 5280 -572Q5222 -572 5175 -558Q5128 -545 5094 -517Q5059 -490 5041 -449Q5022 -409 5022 -356L5022 -332Q5022 -279 5041 -238Q5059 -197 5094 -170Q5128 -143 5175 -128Q5222 -114 5280 -114ZM5917 0L5917 -687L6060 -687L6409 -322Q6419 -313 6434 -296Q6449 -280 6465 -263Q6480 -246 6490 -234L6498 -234Q6497 -253 6496 -279Q6495 -305 6495 -324L6495 -687L6642 -687L6642 0L6501 0L6152 -368Q6130 -390 6107 -416Q6083 -443 6069 -459L6062 -459Q6063 -446 6064 -419Q6064 -392 6064 -359L6064 0ZM7209 12Q7136 12 7072 2Q7008 -9 6960 -34Q6911 -59 6884 -102Q6856 -145 6856 -210Q6856 -213 6856 -217Q6856 -221 6857 -223L7009 -223Q7009 -220 7009 -214Q7008 -209 7008 -203Q7008 -172 7032 -151Q7056 -131 7101 -121Q7146 -112 7206 -112Q7235 -112 7263 -114Q7290 -117 7314 -122Q7338 -128 7357 -137Q7375 -146 7386 -159Q7396 -172 7396 -189Q7396 -215 7374 -231Q7352 -247 7315 -257Q7278 -268 7232 -275Q7185 -283 7135 -292Q7085 -302 7039 -316Q6992 -331 6955 -354Q6918 -377 6896 -413Q6874 -449 6874 -500Q6874 -549 6897 -586Q6920 -624 6964 -649Q7007 -674 7069 -686Q7130 -699 7207 -699Q7284 -699 7345 -685Q7405 -672 7446 -646Q7487 -621 7509 -584Q7530 -547 7530 -499L7530 -485L7380 -485L7380 -496Q7380 -520 7359 -537Q7337 -555 7300 -565Q7263 -575 7214 -575Q7151 -575 7111 -566Q7071 -558 7052 -543Q7032 -528 7032 -508Q7032 -485 7054 -470Q7076 -456 7113 -447Q7150 -438 7197 -430Q7243 -422 7293 -412Q7343 -403 7390 -389Q7436 -375 7473 -351Q7510 -328 7532 -293Q7554 -258 7554 -208Q7554 -128 7510 -79Q7466 -31 7389 -9Q7311 12 7209 12Z" };
const below = (c) => `<path fill="${c}" transform="translate(12 122.7) scale(${(241 / LINE.width).toFixed(5)})" d="${LINE.d}"/>`;
const svg = (box, body, label = "HAG Solutions") => `<svg xmlns="http://www.w3.org/2000/svg" width="${box.split(" ")[2] * 2}" height="${box.split(" ")[3] * 2}" viewBox="${box}" role="img" aria-label="${label}">${body}</svg>\n`;
const save = (name, text) => writeFileSync(join(import.meta.dirname, name), text);

for (const [name, block, text, plain] of [["on-light", AMBER, INK], ["on-dark", AMBER, WHITE], ["black", INK, INK, true], ["white", WHITE, WHITE, true]]) {
  const start = plain ? "" : defs;
  save(`hag-logo-${name}.svg`, svg("12 8 241 114.7", start + letters(block, plain) + below(text)));
  save(`hag-mark-${name}.svg`, svg("12 8 72 80", start + H(block, plain ? block : "url(#hag0)")));
}
const tile = `${defs}<rect width="96" height="96" rx="22" fill="${INK}"/><g transform="translate(48 48) scale(.7) translate(-48 -48)">${H(AMBER, "url(#hag0)")}</g>`;
save("hag-icon.svg", svg("0 0 96 96", tile));
save("../favicon.svg", svg("0 0 96 96", tile));

// The page draws the logo itself, so that it is there at once.
const page = join(import.meta.dirname, "../index.html");
writeFileSync(page, readFileSync(page, "utf8")
  .replace(/<!--logo-->[^]*?<!--\/logo-->/, `<!--logo--><svg viewBox="12 8 241 114.7" aria-hidden="true">${defs}<g id="logo">${letters(AMBER)}</g>${below(WHITE)}</svg><!--/logo-->`)
  .replace(/<!--mark-->[^]*?<!--\/mark-->/, `<!--mark--><g transform="translate(178 408) scale(.36)">${H(AMBER, "url(#hag0)")}</g><!--/mark-->`));
