// Build SVG path data for Bangladesh + neighbours from Natural Earth 10m (public domain, via world-atlas). Run from collage/tools for deps.
import { readFileSync, writeFileSync } from "node:fs";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
const topo = JSON.parse(readFileSync(new URL("./node_modules/world-atlas/countries-10m.json", import.meta.url)));
const all = feature(topo, topo.objects.countries).features;
const pick = n => all.find(f => f.properties.name === n);
const W = 1000, H = 1180, box = [[86.6, 19.9], [93.6, 27.2]];
const proj = geoMercator().fitExtent([[0, 0], [W, H]], { type: "MultiPoint", coordinates: box });
const path = geoPath(proj);
const out = { W, H, bangladesh: path(pick("Bangladesh")), neighbours: ["India", "Myanmar", "Nepal", "Bhutan"].map(n => path(pick(n))).filter(Boolean),
  dhaka: proj([90.4125, 23.8103]), chittagong: proj([91.7832, 22.3569]), jessore: proj([89.2081, 23.1634]), sylhet: proj([91.8687, 24.8949]), savar: proj([90.2667, 23.8583]) };
writeFileSync(process.argv[2], JSON.stringify(out));
console.log("bangladesh path chars", out.bangladesh.length, "dhaka", out.dhaka.map(Math.round));
