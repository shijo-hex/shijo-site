// Each slash starts a new row. Dots are gaps. A reinforced brick is H.
const codes = {
  x: 404,
  H: 403,
  T: 500,
  R: 302,
  F: 429,
  S: 503,
  B: 502,
  P: 200,
};
const points = {
  404: 100,
  403: 200,
  500: 300,
  302: 150,
  429: 250,
  503: 350,
  502: 400,
  200: 500,
};
const patches = [
  "EXTEND",
  "SLOW",
  "FORK",
  "+1 UP",
  "ROOT",
  "2X",
  "CATCH",
];
const designs = [
  ["Hello World", "xxxxxx/xxxxxx/xxxxxx"],
  ["Missing Page", "xxx..xxx/xxx..xxx/.xx..xx."],
  ["Access Denied", "xxxxxx/xHxxHx/xxHHxx"],
  ["Broken Link", "x.x.x.x./.x.x.x.x/H.x.x.H./.x.x.x.x"],
  ["Redirect Loop", "RxxxxR/x.HH.x/xx..xx/Rx..xR"],
  ["Cache Miss", "xxPxxxx./.HHHHHH./xxxxxxx./.x.x.x.x"],
  ["Pixel Stack", "...xx.../..xHHx../.xxPPxx./xxxxxxxx"],
  ["Dead End", "HxH..HxH/x.x..x.x/x.HxxH.x/x......x/R.x..x.R"],
  ["Request Failed", "HxxHHxxH/.xRPPRx./xxH..Hxx/.xxxxxx."],
  ["Firewall", "HHHHHHHH/xxPxxPxx/HxHxxHxH/xRxxxxRx/HH.xx.HH"],
  ["Internal Error", "..TT../..TT../xxHHxx/xxPPxx/xxxxxx"],
  ["Bad Gateway", "HHHBHHH/x.xTx.x/xxBPBxx/x.xTx.x/HHHBHHH"],
  ["Server Room", "HHHxxHHH/xTxBBxTx/HHHxxHHH/xPxRRxPx/HHHxxHHH"],
  ["Rate Limited", "F.xxxx.F/.T.HH.T./..xBBx../.x.PP.x./R.xxxx.R"],
  [
    "Memory Leak",
    "xxB...xx./HT....xH./...xPx..F/.xx..H.../.BH....Tx/..R.x..Bx",
  ],
  ["Timeout", "xSxSxSx/x.H.H.x/xxBPBxx/x.H.H.x/xSxSxSx"],
  ["Overload", "xBxBxBxBx/HHHHHHHHH/BxBxPxBxB/HHHHHHHHH/xBxBxBxBx"],
  ["Corrupted Data", "T.xBSxHF/HB.xRT.x/.RPS.xBx/xFT.xPH./S.BxxH.R"],
  [
    "Kernel Panic",
    "T...T...T/SH.HSH.HS/.RxxPxxR./..H.B.H../...x.x.../....T....",
  ],
  [
    "Server Crash",
    "TTTHHHTTT/SBxBxBxBS/HxFHPHFxH/RHxxBxxHR/xPSxTxSPx/HHH...HHH",
  ],
  ["Safe Mode", "..T...T../.S.x.x.S./H.R.P.R.H/.x.B.B.x./..H...H../...x.x..."],
  [
    "Recovery Disk",
    "..HHHH../.HTxxTH./HS.BP.SH/Hx.TT.xH/HR....RH/.HBxxBH./..HHHH..",
  ],
  ["Debug Mode", "PHH..HHP/HTSxxSTH/HxBPPBxH/.x.TT.x./.F.BB.F./x.H..H.x"],
  ["Infinite Loop", ".RHH..HHR./Rx..RR..xR/HB..TT..BH/Rx..PP..xR/.RHH..HHR."],
  [
    "Stack Overflow",
    "xxHHHHxx/HHBTTBHH/xFxxxxFx/HSBPPBSH/TxHxxHxT/xxBRRBxx/HHHxxHHH",
  ],
  ["Critical Error", "TTBTTBTT/HxSHHSxH/T.PBBP.T/HTT..TTH/.BFHHFB./xTxxxxTx"],
  [
    "Root Access",
    "HHHHHHHHH/HBxxxxxBH/H.SSSSS.H/H.STPTS.H/H.SSSSS.H/HBxxxxxBH/HHH...HHH",
  ],
  [
    "System Failure",
    "SFTBHHTBFS/Rx.SxxS.xR/TBPR..RPBT/.H.FTTF.H./xBTxSSxTBx/HxR.BB.RxH",
  ],
  [
    "Final Patch",
    "T..HSSH..T/Sx.BTTB.xS/.H.T..T.H./..R.PP.R../.B.SxxS.B./F.H.TT.H.F/T..R..R..T",
  ],
  [
    "System Restored",
    "x.x.HHH.x.x/H.H.T.T.H.H/S.S.x.x.S.S/BHB.P.P.BHB/..T.x.x.T../..H.T.T.H../..x.HBH..x.",
  ],
];
// Ten campaign stages followed by three optional bonus stages.
const order = [0, 1, 2, 4, 6, 9, 11, 14, 18, 29, 24, 27, 28];
const allDesigns = designs.slice();
designs.splice(0, designs.length, ...order.map(i => allDesigns[i]),
  ...allDesigns.filter((_, i) => !order.includes(i)));
function level(n, endless = false) {
  const id = endless ? Math.min(30, n * 2 - 1) : n,
    boss = endless && n % 5 === 0;
  let [name, layout] =
    designs[boss ? Math.min(29, 9 + 10 * Math.floor(n / 10)) : id - 1];
  let rows = layout.split("/"),
    cols = rows[0].length;
  if (endless) {
    name = boss ? "Stress test" : "Live requests";
    rows = rows.map((r, i) =>
      [...r]
        .map((c, j) => {
          if (c === "." || c === "P" || Math.random() > 0.38) return c;
          const pool = id < 9 ? "xxxHPR" : id < 15 ? "xxHHPTBR" : "xxxHHTFRPBS";
          return pool[Math.floor(Math.random() * pool.length)];
        })
        .join(""),
    );
  }
  let hp = rows
    .join("")
    .split("")
    .reduce(
      (a, c) => a + (c === "T" ? 3 : c === "H" ? 2 : c === "." ? 0 : 1),
      0,
    );
  return {
    id: n,
    name,
    rows,
    cols,
    speed: Math.min(
      550,
      320 + (id - 1) * 6 + (endless ? Math.min(62, n * 2) : 0),
    ),
    cap: Math.min(700, 490 + id * 8),
    width: Math.max(110, 152 - id * 1.4),
    target: Math.ceil(55 + hp * 5),
    patches: patches.slice(0, Math.min(8, 2 + Math.floor(id / 2))),
    difficulty: id <= 3 ? "Easy" : id <= 7 ? "Medium" : "Hard",
    boss,
  };
}
