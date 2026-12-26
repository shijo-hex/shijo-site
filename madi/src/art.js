const sprites = {
  play: "100000/110000/111100/111111/111100/110000/100000",
  flag: "1100000000000/1111110000000/1111111111111/1100011111111/1100000011001/1100000011001/1100000011001/1111110011001/1111111111111/1100011111111/1100000000000/1100000000000/1100000000000",
  infinity:
    "001110000011100/011111000111110/110001101100011/110000111000011/110001101100011/011111000111110/001110000011100",
  cup: "000111111111000/111122222221111/100122202221001/100122002221001/110122202221011/011122202221110/001112222211100/000011222110000/000001111100000/000000121000000/000000121000000/000011111110000/000112222211000/000111111111000",
  lock: "0011100/0110110/0100010/1111111/1110111/1110111/1111111/1111111",
  heart: "0110110/1111111/1111111/0111110/0011100/0001000",
  star: "00000100000/00001110000/00001210000/11111211111/01222222210/00122222100/00012221000/00122122100/00121012100/01110001110",
  sound:
    "000010000/000110100/001110010/111110101/111110101/111110101/001110010/000110100/000010000",
  mute: "000010000/000110000/001110101/111110010/111110101/111110000/001110000/000110000/000010000",
  pause: "11011/11011/11011/11011/11011/11011/11011",
  full: "111000111/100000001/100000001/000000000/000000000/000000000/100000001/100000001/111000111",
};
function icon(name, off = false) {
  let rows = sprites[name].split("/"),
    parts = ["", "", ""];
  rows.forEach((row, i) =>
    [...row].forEach((c, j) => {
      if (+c) parts[c] += "M" + j + " " + i + "h1v1h-1Z";
    }),
  );
  return (
    '<svg class="icon ' +
    name +
    '" viewBox="0 0 ' +
    rows[0].length +
    " " +
    rows.length +
    '" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="' +
    parts[1] +
    '"/><path fill="' +
    (off ? "#fff" : "#ffeb32") +
    '" d="' +
    parts[2] +
    '"/></svg>'
  );
}
function mascot(mood = "happy") {
  return `<svg class="mascot" viewBox="0 0 212 175" role="img" aria-label="MADI the ${mood} computer" stroke="#101010" stroke-width="3" stroke-linejoin="bevel" fill="#fff">
<defs><pattern id="halftone" patternUnits="userSpaceOnUse" width="3" height="3"><path stroke="none" fill="#101010" d="M0 0h1.6v1.6H0Z"/></pattern></defs>
<path d="M15 45l10 6m-1-20 6 9M9 63l12-1M190 20l8-9m-4 20 14-4M38 11h12m-6-6v12" fill="none" stroke-width="4"/>
<path d="M69 103h94v28H69Z" fill="url(#halftone)"/><path d="M58 104l-4 15h78l9-15"/>
<path d="M42 24L155 9l19 10 8 15-4 71-12 8-124-4-6-8Z"/><path d="M155 9l19 10 8 15-4 71-12 8-19-4 8-8 6-80Z" fill="url(#halftone)"/>
<path d="M55 34l85-9 5 5-4 62-5 4-85-2-4-5 3-49Z" fill="#101010"/>
<path class="glass" fill="#ffeb32" d="M57 38l81-8 3 4-4 55-3 3-80-2-3-4 3-44Z"/>
<path d="M59 56l1-11 10-1" stroke="#fff" fill="none"/>
${mood === "sad" ? '<path stroke-width="4" d="M74 52l10 10m0-10L74 62m33-12 10 10m0-10-10 10M80 81l9-9h13l8 8M130 32l-6 9 5 2-6 9" fill="none"/>' : '<g class="eyes" stroke="none" fill="#101010"><path d="M77 51h5v12h-5zm26-2h5v12h-5z"/></g><path d="M72 69h5v5h6v4h17v-4h6v-5h5" fill="none" stroke-width="3"/>'}
<path d="M54 102h9m57 1h7m4 0h3m4 0h3M164 35l-3 45"/>
<path d="M28 122l8-5h149l8 6 7 29-5 7H21l-5-5Z"/><path fill="url(#halftone)" d="M151 117h34l8 6 7 29-5 7h-54Z"/>
<path d="M35 129h69l-8 19H28Z" stroke-width="2"/><path d="M32 135h69m-71 6h68m17-11h25m-27 10h7" stroke-width="2"/>
${Array.from({ length: 9 }, (_, i) => '<path stroke-width="1.6" d="M' + (42 + 7 * i) + ' 129l-5 12"/>').join("")}
<path d="M23 162h170" stroke-width="4"/></svg>`;
}
