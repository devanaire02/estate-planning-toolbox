/* Joins everything into one page that opens with a double-click: "Estate Planning Toolbox.html". Run after a change: node tools/build.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const at = f => new URL('../' + f, import.meta.url), rd = f => readFileSync(at(f), 'utf8');
let page = rd('index.html');
page = page.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${rd(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${rd(f)}</script>\n`);
writeFileSync(at('Estate Planning Toolbox.html'), page); console.log(Math.round(page.length / 1024) + ' KB');
