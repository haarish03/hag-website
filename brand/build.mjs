// Writes every logo file in this folder from one drawing: node brand/build.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const INK = "#0a1220", WHITE = "#ffffff";
const gradient = `<defs><linearGradient id="hag" gradientUnits="userSpaceOnUse" x1="14" y1="88" x2="82" y2="8"><stop stop-color="#ff5a1f"/><stop offset=".42" stop-color="#ffb27d"/><stop offset=".62" stop-color="#8fe3c6"/><stop offset="1" stop-color="#19c08d"/></linearGradient></defs>`;
// The H: work climbs from the lower left to the upper right between two fixed blocks.
const mark = (blocks, ribbon) => `<path fill="${blocks}" d="M12 8h19v24.500a24 24 0 0 0-19 12zM84 88H65V63.500a24 24 0 0 0 19-12z"/><path fill="none" stroke="${ribbon}" stroke-width="19" d="M21.500 88V62a14 14 0 0 1 14-14h25a14 14 0 0 0 14-14V8"/>`;
const letters = (c) => `<g fill="none" stroke="${c}" stroke-width="19"><path d="M107.500 88V41.500a24 24 0 0 1 24-24h5a24 24 0 0 1 24 24V88M107.500 60h53"/><path d="M243.500 17.500h-29.500a24 24 0 0 0-24 24v13a24 24 0 0 0 24 24h29.500V48.500H219"/></g>`;
const svg = (box, body, label = "HAG") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${label}">${body}</svg>\n`;
const save = (name, text) => writeFileSync(join(import.meta.dirname, name), text);

const LOGO = "12 8 241 80", MARK = "12 8 72 80";
for (const [name, blocks, ribbon] of [["on-light", INK, "url(#hag)"], ["on-dark", WHITE, "url(#hag)"], ["black", INK, INK], ["white", WHITE, WHITE]]) {
  const defs = ribbon.startsWith("url") ? gradient : "";
  save(`hag-logo-${name}.svg`, svg(LOGO, defs + mark(blocks, ribbon) + letters(blocks)));
  save(`hag-mark-${name}.svg`, svg(MARK, defs + mark(blocks, ribbon)));
}
const tile = `${gradient}<rect width="96" height="96" rx="22" fill="${INK}"/><g transform="translate(48 48) scale(.7) translate(-48 -48)">${mark(WHITE, "url(#hag)")}</g>`;
save("hag-icon.svg", svg("0 0 96 96", tile));
save("../favicon.svg", svg("0 0 96 96", tile));
