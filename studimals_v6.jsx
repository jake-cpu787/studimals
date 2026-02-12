import { useState, useEffect, useCallback, useRef } from "react";

/* ════════════════════════════════════════════════════════════
   STUDIMALS v6  —  Hand-crafted pixel sprites + overlay engine
   ════════════════════════════════════════════════════════════ */

// ── PIXEL ENGINE ─────────────────────────────────────────────
const T = null; // transparent pixel

/** Build a sparse 16×16 overlay from {rowY: [[colX, '#hex'], ...]} */
function ol(rows) {
  const g = Array.from({ length: 16 }, () => new Array(16).fill(T));
  for (const [y, ps] of Object.entries(rows))
    for (const [x, c] of ps) g[+y][x] = c;
  return g;
}

/** Composite base palette-array + overlay layers → flat color grid */
function composite(base, palette, overlays) {
  const px = base.map(r => r.map(i => (i === T ? T : palette[i])));
  for (const ov of overlays)
    if (ov) ov.forEach((r, y) => r.forEach((c, x) => { if (c) px[y][x] = c; }));
  return px;
}

/** Canvas-rendered pixel sprite */
function PixelSprite({ base, palette, overlays = [], scale = 5, wobble = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d");
    const px = composite(base, palette, overlays);
    ctx.clearRect(0, 0, 16 * scale, 16 * scale);
    px.forEach((row, y) => row.forEach((c, x) => {
      if (c) { ctx.fillStyle = c; ctx.fillRect(x * scale, y * scale, scale, scale); }
    }));
  });
  return (
    <canvas ref={ref} width={16 * scale} height={16 * scale}
      style={{ imageRendering: "pixelated", display: "block",
        animation: wobble ? "petBounce 1.4s ease-in-out infinite" : "none" }} />
  );
}

// ── PET PIXEL DATA ───────────────────────────────────────────
// Each pet: {name, color, palette[0..9], pixels[16][16]}
// Palette: 0=outline, 1=dark-body, 2=face, 3=highlight, 4=pupil,
//          5=nose, 6=inner-ear, 7=eye-white, 8=shadow, 9=belly

const PETS = {
  dog: {
    name: "Biscuit", color: "#D49050",
    palette: ["#2B1810","#9A5A28","#D49050","#F0C880","#180C00",
               "#CC3010","#FFB8A0","#FFFAF0","#8A4818","#F0E0C0"],
    pixels: [
      [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
      [T,T,T,0,0,T,T,T,T,T,0,0,T,T,T,T],
      [T,T,0,2,6,0,T,T,T,0,2,6,0,T,T,T],
      [T,T,T,0,2,2,0,0,0,0,2,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,2,0,T,T],
      [T,T,0,2,3,2,2,2,2,2,3,2,2,0,T,T],
      [T,T,0,2,4,7,2,2,2,7,4,2,2,0,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,2,0,T,T],
      [T,T,0,2,2,2,5,2,5,2,2,2,2,0,T,T],
      [T,T,0,2,2,2,2,7,2,2,2,2,2,0,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,0,0,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,T,0,1,0,T,T,T,0,1,0,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
    ],
  },
  cat: {
    name: "Mochi", color: "#7878A0",
    palette: ["#1A1A2A","#505868","#A8B0C8","#D8E0F0","#100828",
               "#DD6868","#FFD0D8","#40C840","#383848","#F8F8FC"],
    pixels: [
      [T,T,T,T,0,0,T,T,T,0,0,T,T,T,T,T],
      [T,T,T,0,6,6,0,T,0,6,6,0,T,T,T,T],
      [T,T,0,2,6,2,0,T,0,2,6,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,3,2,2,2,2,2,3,2,0,T,T,T],
      [T,T,0,2,7,4,2,2,2,4,7,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,5,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,0,T,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,T,0,1,0,T,T,T,0,1,0,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
    ],
  },
  bunny: {
    name: "Sprout", color: "#D8C8E8",
    palette: ["#3A1828","#C0B0C8","#F0E8F0","#FFFFFF","#2A0818",
               "#FF6090","#FFB0C8","#FFFFFF","#B0A0B8","#F8F0F8"],
    pixels: [
      [T,T,T,T,0,T,T,T,T,0,T,T,T,T,T,T],
      [T,T,T,0,2,0,T,T,0,2,0,T,T,T,T,T],
      [T,T,T,0,6,0,T,T,0,6,0,T,T,T,T,T],
      [T,T,T,0,6,0,T,T,0,6,0,T,T,T,T,T],
      [T,T,T,0,2,0,T,T,0,2,0,T,T,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,0,T,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,0,T,T,T,T],
      [T,T,0,2,4,7,2,2,7,4,2,0,T,T,T,T],
      [T,T,0,2,2,2,5,2,2,2,2,0,T,T,T,T],
      [T,T,0,2,2,2,2,7,2,2,2,0,T,T,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,T,T,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,0,T,T,T,T,T],
      [T,T,0,1,1,1,9,9,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,1,1,1,0,T,T,T,T],
      [T,T,T,0,1,0,T,T,0,1,0,T,T,T,T,T],
      [T,T,T,T,0,T,T,T,0,T,T,T,T,T,T,T],
    ],
  },
  fox: {
    name: "Ember", color: "#E06818",
    palette: ["#2B1408","#B84010","#E06818","#F8A848","#200808",
               "#1A1008","#FFFFFF","#FFF8F0","#903010","#FFF0E0"],
    pixels: [
      [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
      [T,T,T,0,2,6,0,T,T,0,6,2,0,T,T,T],
      [T,T,0,2,2,2,2,0,0,2,2,2,2,0,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,2,0,T,T],
      [T,T,0,6,3,6,2,2,2,6,3,6,2,0,T,T],
      [T,T,0,6,4,6,2,2,2,6,4,6,2,0,T,T],
      [T,T,0,6,6,6,2,2,2,6,6,6,2,0,T,T],
      [T,T,0,2,6,2,2,5,2,2,6,2,2,0,T,T],
      [T,T,0,2,2,2,2,9,2,2,2,2,2,0,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,0,0,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,T,0,1,0,T,T,T,0,1,0,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
    ],
  },
  owl: {
    name: "Cosmo", color: "#7B5EA7",
    palette: ["#1A1030","#4A3070","#7B5EA7","#B89CD0","#080018",
               "#FF9030","#FFCC60","#FFFFFF","#301858","#F0E8FF"],
    pixels: [
      [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
      [T,T,T,T,0,0,T,T,T,0,0,T,T,T,T,T],
      [T,T,T,0,2,2,0,T,0,2,2,0,T,T,T,T],
      [T,T,0,2,3,2,2,0,2,2,3,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,7,7,2,2,2,7,7,2,0,T,T,T],
      [T,T,0,2,4,7,2,2,2,7,4,2,0,T,T,T],
      [T,T,0,2,7,7,2,2,2,7,7,2,0,T,T,T],
      [T,T,0,2,2,2,6,6,6,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,5,2,5,2,2,2,0,T,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,0,T,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,T,0,1,0,T,T,T,0,1,0,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
    ],
  },
  bear: {
    name: "Coco", color: "#7B4820",
    palette: ["#2B1810","#7B4820","#B86A30","#D89060","#200800",
               "#CC2020","#E8C0A0","#FFFAF0","#5A3010","#F5E0D0"],
    pixels: [
      [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
      [T,T,0,0,0,T,T,T,T,T,0,0,0,T,T,T],
      [T,T,0,2,2,0,T,T,T,0,2,2,0,T,T,T],
      [T,T,0,2,2,2,0,0,0,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,3,2,2,2,2,2,3,2,0,T,T,T],
      [T,T,0,2,4,7,2,2,2,7,4,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,6,6,6,2,2,2,0,T,T,T],
      [T,T,0,2,2,2,2,2,2,2,2,2,0,T,T,T],
      [T,T,T,0,0,0,0,T,0,0,0,0,T,T,T,T],
      [T,T,T,0,1,1,1,1,1,1,1,0,T,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,0,1,1,1,9,9,9,1,1,1,0,T,T,T],
      [T,T,T,0,1,0,T,T,T,0,1,0,T,T,T,T],
      [T,T,T,T,0,T,T,T,T,T,0,T,T,T,T,T],
    ],
  },
};

// ── ACCESSORY OVERLAYS ────────────────────────────────────────
const OVL = {
  // HEADWEAR — rows 0-4
  hw_tophat: ol({
    0: [[4,"#0E0C10"],[5,"#0E0C10"],[6,"#0E0C10"],[7,"#0E0C10"],[8,"#0E0C10"],[9,"#0E0C10"],[10,"#0E0C10"],[11,"#1C1820"]],
    1: [[4,"#0E0C10"],[5,"#0E0C10"],[6,"#BB9900"],[7,"#DDBB00"],[8,"#DDBB00"],[9,"#BB9900"],[10,"#0E0C10"],[11,"#1C1820"]],
    2: [[4,"#0E0C10"],[5,"#0E0C10"],[6,"#0E0C10"],[7,"#0E0C10"],[8,"#0E0C10"],[9,"#0E0C10"],[10,"#0E0C10"],[11,"#1C1820"]],
    3: [[2,"#1C1820"],[3,"#0E0C10"],[4,"#0E0C10"],[5,"#0E0C10"],[6,"#0E0C10"],[7,"#0E0C10"],[8,"#0E0C10"],[9,"#0E0C10"],[10,"#0E0C10"],[11,"#0E0C10"],[12,"#0E0C10"],[13,"#1C1820"]],
  }),
  hw_crown: ol({
    0: [[3,"#CC0000"],[5,"#0044AA"],[7,"#FFCC00"],[9,"#0044AA"],[11,"#CC0000"]],
    1: [[2,"#1A1020"],[3,"#DDAA00"],[4,"#DDAA00"],[5,"#DDAA00"],[6,"#DDAA00"],[7,"#FFCC00"],[8,"#DDAA00"],[9,"#DDAA00"],[10,"#DDAA00"],[11,"#DDAA00"],[12,"#1A1020"]],
    2: [[2,"#1A1020"],[3,"#DDAA00"],[4,"#FFCC00"],[5,"#DDAA00"],[6,"#DDAA00"],[7,"#DDAA00"],[8,"#DDAA00"],[9,"#DDAA00"],[10,"#FFCC00"],[11,"#DDAA00"],[12,"#1A1020"]],
  }),
  hw_partyhat: ol({
    0: [[7,"#FF4488"]],
    1: [[6,"#FFCC00"],[7,"#FF4488"],[8,"#FFCC00"]],
    2: [[5,"#44AAFF"],[6,"#FF4488"],[7,"#FFCC00"],[8,"#FF4488"],[9,"#44AAFF"]],
    3: [[4,"#FF4488"],[5,"#FFCC00"],[6,"#44AAFF"],[7,"#FF4488"],[8,"#FFCC00"],[9,"#44AAFF"],[10,"#FF4488"]],
    4: [[3,"#1A1020"],[4,"#1A1020"],[5,"#1A1020"],[6,"#1A1020"],[7,"#1A1020"],[8,"#1A1020"],[9,"#1A1020"],[10,"#1A1020"],[11,"#1A1020"]],
  }),
  hw_wizardhat: ol({
    0: [[7,"#6644AA"]],
    1: [[6,"#7755BB"],[7,"#FFFF00"],[8,"#7755BB"]],
    2: [[5,"#6644AA"],[6,"#7755BB"],[7,"#9966DD"],[8,"#7755BB"],[9,"#6644AA"]],
    3: [[4,"#6644AA"],[5,"#7755BB"],[6,"#9966DD"],[7,"#FFCC00"],[8,"#9966DD"],[9,"#7755BB"],[10,"#6644AA"]],
    4: [[2,"#1A1020"],[3,"#6644AA"],[4,"#7755BB"],[5,"#7755BB"],[6,"#7755BB"],[7,"#7755BB"],[8,"#7755BB"],[9,"#7755BB"],[10,"#7755BB"],[11,"#6644AA"],[12,"#1A1020"]],
  }),
  hw_vikinghat: ol({
    0: [[4,"#C0C0C8"],[5,"#C0C0C8"],[6,"#C0C0C8"],[7,"#C0C0C8"],[8,"#C0C0C8"],[9,"#C0C0C8"],[10,"#C0C0C8"],[11,"#C0C0C8"]],
    1: [[2,"#A09090"],[3,"#C8C0B0"],[4,"#D8C8A8"],[5,"#E8D8B8"],[6,"#E8D8B8"],[7,"#E8D8B8"],[8,"#E8D8B8"],[9,"#E8D8B8"],[10,"#D8C8A8"],[11,"#C8C0B0"],[12,"#A09090"]],
    2: [[1,"#880000"],[2,"#CC1111"],[3,"#CC1111"],[4,"#CC1111"],[5,"#CC1111"],[12,"#CC1111"],[13,"#CC1111"],[14,"#880000"]],
    3: [[1,"#880000"],[2,"#CC1111"],[12,"#CC1111"],[13,"#880000"]],
  }),

  // EYEWEAR — rows 5-7
  ew_roundglasses: ol({
    5: [[3,"#2A2030"],[4,"#2A2030"],[5,"#2A2030"],[6,"#2A2030"],[8,"#2A2030"],[9,"#2A2030"],[10,"#2A2030"],[11,"#2A2030"]],
    6: [[3,"#2A2030"],[6,"#2A2030"],[7,"#C8C090"],[8,"#2A2030"],[11,"#2A2030"]],
    7: [[3,"#2A2030"],[4,"#2A2030"],[5,"#2A2030"],[6,"#2A2030"],[8,"#2A2030"],[9,"#2A2030"],[10,"#2A2030"],[11,"#2A2030"]],
  }),
  ew_shades: ol({
    5: [[2,"#101018"],[3,"#101018"],[4,"#101018"],[5,"#101018"],[6,"#101018"],[7,"#101018"],[8,"#101018"],[9,"#101018"],[10,"#101018"],[11,"#101018"],[12,"#101018"]],
    6: [[2,"#101018"],[3,"#1A3050"],[4,"#0C2040"],[5,"#1A3050"],[6,"#101018"],[7,"#101018"],[8,"#1A3050"],[9,"#0C2040"],[10,"#1A3050"],[11,"#0C2040"],[12,"#101018"]],
    7: [[2,"#101018"],[3,"#101018"],[4,"#101018"],[5,"#101018"],[6,"#101018"],[7,"#101018"],[8,"#101018"],[9,"#101018"],[10,"#101018"],[11,"#101018"],[12,"#101018"]],
  }),
  ew_starspecs: ol({
    5: [[3,"#DD2277"],[5,"#FFCC00"],[8,"#FFCC00"],[10,"#DD2277"]],
    6: [[2,"#DD2277"],[3,"#FF44AA"],[4,"#FFCC00"],[5,"#FF44AA"],[6,"#DD2277"],[7,"#AA1A55"],[8,"#DD2277"],[9,"#FF44AA"],[10,"#FFCC00"],[11,"#FF44AA"],[12,"#DD2277"]],
    7: [[3,"#DD2277"],[5,"#FFCC00"],[8,"#FFCC00"],[10,"#DD2277"]],
  }),
  ew_monocle: ol({
    5: [[8,"#C8A820"],[9,"#C8A820"],[10,"#C8A820"],[11,"#C8A820"]],
    6: [[7,"#C8A820"],[8,"#C8A820"],[12,"#C8A820"]],
    7: [[8,"#C8A820"],[9,"#C8A820"],[10,"#C8A820"],[11,"#C8A820"],[13,"#C8A820"]],
  }),

  // NECKWEAR — rows 10-12
  nw_redcollar: ol({
    10: [[3,"#880000"],[4,"#CC0000"],[5,"#DD0000"],[6,"#DD0000"],[7,"#DD0000"],[8,"#DD0000"],[9,"#DD0000"],[10,"#CC0000"],[11,"#880000"]],
    11: [[6,"#CC9900"],[7,"#FFDD00"],[8,"#CC9900"]],
  }),
  nw_bowtie: ol({
    10: [[3,"#CC0044"],[4,"#EE1155"],[5,"#CC0044"],[6,"#1A1020"],[7,"#1A1020"],[8,"#CC0044"],[9,"#EE1155"],[10,"#CC0044"],[11,"#1A1020"]],
    11: [[4,"#CC0044"],[5,"#EE1155"],[6,"#FFAACC"],[7,"#EE1155"],[8,"#CC0044"]],
  }),
  nw_scarf: ol({
    10: [[2,"#1A3A88"],[3,"#2255AA"],[4,"#AABBEE"],[5,"#2255AA"],[6,"#AABBEE"],[7,"#2255AA"],[8,"#AABBEE"],[9,"#2255AA"],[10,"#AABBEE"],[11,"#2255AA"],[12,"#1A3A88"]],
    11: [[2,"#1A3A88"],[3,"#AABBEE"],[4,"#2255AA"],[5,"#AABBEE"],[10,"#2255AA"],[11,"#AABBEE"],[12,"#1A3A88"]],
    12: [[2,"#2255AA"],[3,"#2255AA"],[4,"#AABBEE"],[5,"#2255AA"]],
  }),
  nw_goldchain: ol({
    10: [[3,"#AA8800"],[4,"#FFCC00"],[5,"#DDAA00"],[6,"#FFCC00"],[7,"#DDAA00"],[8,"#FFCC00"],[9,"#DDAA00"],[10,"#FFCC00"],[11,"#AA8800"]],
    11: [[6,"#FFCC00"],[7,"#AA8800"],[8,"#FFCC00"]],
    12: [[7,"#FFDD00"]],
  }),

  // ITEMS — rows 11-15, cols 11-15 (held item to the right)
  it_apple: ol({
    11: [[13,"#118800"],[14,"#22AA00"]],
    12: [[12,"#CC1111"],[13,"#EE3333"],[14,"#CC1111"]],
    13: [[12,"#BB2222"],[13,"#FF4444"],[14,"#EE3333"]],
    14: [[12,"#AA2222"],[13,"#CC3333"],[14,"#BB1111"]],
    15: [[13,"#882222"],[14,"#AA1111"]],
  }),
  it_wand: ol({
    11: [[14,"#FFEE00"],[15,"#FFAA00"]],
    12: [[13,"#FFEE00"],[14,"#FFFFFF"],[15,"#FFEE00"]],
    13: [[13,"#CCAA00"],[14,"#FFEE00"]],
    14: [[12,"#998800"],[13,"#CCAA00"]],
    15: [[12,"#887700"],[13,"#CCAA00"]],
  }),
  it_book: ol({
    11: [[11,"#1A3A80"],[12,"#2255AA"],[13,"#2255AA"],[14,"#1A3A80"]],
    12: [[11,"#1A3A80"],[12,"#EEEEFF"],[13,"#EEEEFF"],[14,"#1A3A80"]],
    13: [[11,"#1A3A80"],[12,"#FFFFFF"],[13,"#EEEEEE"],[14,"#1A3A80"]],
    14: [[11,"#101830"],[12,"#1A3A80"],[13,"#1A3A80"],[14,"#101830"]],
  }),
  it_trophy: ol({
    11: [[12,"#DDAA00"],[13,"#FFCC00"],[14,"#DDAA00"]],
    12: [[12,"#CC9900"],[13,"#FFEE88"],[14,"#CC9900"]],
    13: [[13,"#CCAA00"],[14,"#AA8800"]],
    14: [[12,"#CCAA00"],[13,"#FFCC00"],[14,"#CCAA00"]],
  }),
};

// ── SHOP CATALOGUE ───────────────────────────────────────────
const SHOP = {
  headwear: [
    { id:"hw_tophat",     name:"Top Hat",    price:120, overlay:"hw_tophat"    },
    { id:"hw_crown",      name:"Crown",      price:250, overlay:"hw_crown"     },
    { id:"hw_partyhat",   name:"Party Hat",  price:80,  overlay:"hw_partyhat"  },
    { id:"hw_wizardhat",  name:"Wizard Hat", price:200, overlay:"hw_wizardhat" },
    { id:"hw_vikinghat",  name:"Viking Helm",price:300, overlay:"hw_vikinghat" },
  ],
  eyewear: [
    { id:"ew_roundglasses", name:"Round Specs",  price:100, overlay:"ew_roundglasses" },
    { id:"ew_shades",       name:"Cool Shades",  price:150, overlay:"ew_shades"       },
    { id:"ew_starspecs",    name:"Star Specs",   price:200, overlay:"ew_starspecs"    },
    { id:"ew_monocle",      name:"Monocle",      price:175, overlay:"ew_monocle"      },
  ],
  neckwear: [
    { id:"nw_redcollar", name:"Red Collar",  price:80,  overlay:"nw_redcollar" },
    { id:"nw_bowtie",    name:"Bow Tie",     price:150, overlay:"nw_bowtie"    },
    { id:"nw_scarf",     name:"Cozy Scarf",  price:200, overlay:"nw_scarf"     },
    { id:"nw_goldchain", name:"Gold Chain",  price:350, overlay:"nw_goldchain" },
  ],
  items: [
    { id:"it_apple",  name:"Apple",   price:80,  overlay:"it_apple"  },
    { id:"it_wand",   name:"Wand",    price:120, overlay:"it_wand"   },
    { id:"it_book",   name:"Book",    price:150, overlay:"it_book"   },
    { id:"it_trophy", name:"Trophy",  price:400, overlay:"it_trophy" },
  ],
  backgrounds: [
    { id:"bg_forest",    name:"Pixel Forest",   price:300,  grad:"linear-gradient(180deg,#2A5C1A 0%,#3A8C2A 45%,#5CB84A 45%,#8B7045 100%)" },
    { id:"bg_library",   name:"Library",        price:450,  grad:"linear-gradient(180deg,#6B4020 0%,#8B5830 55%,#C8A070 55%,#A07840 100%)" },
    { id:"bg_night",     name:"Night Sky",      price:500,  grad:"linear-gradient(180deg,#080820 0%,#101040 60%,#181860 60%,#101030 100%)" },
    { id:"bg_beach",     name:"Sunny Beach",    price:400,  grad:"linear-gradient(180deg,#58A8E8 0%,#80C8F8 55%,#F0D870 55%,#E8C050 100%)" },
    { id:"bg_cave",      name:"Crystal Cave",   price:550,  grad:"linear-gradient(180deg,#201828 0%,#381838 50%,#582868 50%,#301848 100%)" },
    { id:"bg_clouds",    name:"Cloud Kingdom",  price:600,  grad:"linear-gradient(180deg,#80C8F8 0%,#B8E0FF 50%,#E8F8FF 50%,#C8EEFF 100%)" },
    { id:"bg_volcano",   name:"Volcano Land",   price:650,  grad:"linear-gradient(180deg,#401010 0%,#782020 45%,#CC4010 45%,#882010 100%)" },
    { id:"bg_snow",      name:"Snow Village",   price:500,  grad:"linear-gradient(180deg,#B0C8E8 0%,#D0E0F8 55%,#E8F0FF 55%,#C8DCF0 100%)" },
  ],
};

// ── DEMO DATA ─────────────────────────────────────────────────
const DEMO = [
  { id:"demo_es", name:"Spanish Basics", color:"#E8453C", cards:[
    {id:"c1",front:"Hello",back:"Hola",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"c2",front:"Goodbye",back:"Adiós",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"c3",front:"Thank you",back:"Gracias",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"c4",front:"Please",back:"Por favor",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"c5",front:"Good morning",back:"Buenos días",interval:1,ease:2.5,due:Date.now(),reviews:0},
  ]},
  { id:"demo_bio", name:"Biology 101", color:"#5B8C5A", cards:[
    {id:"s1",front:"Powerhouse of the cell?",back:"Mitochondria",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"s2",front:"Process plants use to make food?",back:"Photosynthesis",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"s3",front:"DNA stands for?",back:"Deoxyribonucleic Acid",interval:1,ease:2.5,due:Date.now(),reviews:0},
    {id:"s4",front:"Smallest unit of life?",back:"Cell",interval:1,ease:2.5,due:Date.now(),reviews:0},
  ]},
];
const SRS = {again:0.01,hard:0.5,good:1.0,easy:2.0};
const uid = () => Math.random().toString(36).slice(2,10);
const today = () => new Date().toDateString();
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));

// ── ACCESSORY SHOP THUMBNAIL ──────────────────────────────────
function AccThumb({ petId, overlayKey, bgGrad, size = 44 }) {
  const pet = PETS[petId] || PETS.dog;
  const overlays = overlayKey ? [OVL[overlayKey]].filter(Boolean) : [];
  return (
    <div style={{ width: size, height: size, borderRadius: 8, overflow: "hidden",
      background: bgGrad || "#F0E8D8", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {bgGrad
        ? <div style={{ width: "100%", height: "100%", background: bgGrad }} />
        : <PixelSprite base={pet.pixels} palette={pet.palette} overlays={overlays} scale={Math.floor(size / 16)} />
      }
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function App() {
  const [scr, setScr] = useState("dashboard");
  const [pet, setPet] = useState(null);
  const [petName, setPetName] = useState("");
  const [decks, setDecks] = useState(DEMO);
  const [coins, setCoins] = useState(10000);
  const [hp, setHp] = useState(70);
  const [streak, setStreak] = useState(0);
  const [goal, setGoal] = useState(10);
  const [done, setDone] = useState(0);
  const [lastDate, setLastDate] = useState("");
  const [owned, setOwned] = useState([]);
  const [eqHead, setEqHead] = useState(null);
  const [eqEye, setEqEye] = useState(null);
  const [eqNeck, setEqNeck] = useState(null);
  const [eqItem, setEqItem] = useState(null);
  const [eqBg, setEqBg] = useState(null);
  const [sDeck, setSDeck] = useState(null);
  const [sQueue, setSQueue] = useState([]);
  const [cur, setCur] = useState(null);
  const [flip, setFlip] = useState(false);
  const [sRev, setSRev] = useState(0);
  const [sCoin, setSCoin] = useState(0);
  const [summary, setSummary] = useState(false);
  const [newDM, setNewDM] = useState(false);
  const [petM, setPetM] = useState(true);
  const [impM, setImpM] = useState(false);
  const [browseM, setBrowseM] = useState(false);
  const [sharedDecks, setSharedDecks] = useState([]);
  const [toast, setToast] = useState(null);
  const [pulse, setPulse] = useState(false);

  const tst = m => { setToast(m); setTimeout(() => setToast(null), 2500); };
  const goalDone = done >= goal;
  const gProg = Math.min(done / goal, 1);
  const mult = streak >= 30 ? 1.5 : streak >= 10 ? 1.2 : 1.0;
  const pDef = PETS[pet] || PETS.dog;

  // Storage
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("sv6");
        if (r) {
          const s = JSON.parse(r.value);
          if (s.pet) { setPet(s.pet); setPetM(false); }
          if (s.petName) setPetName(s.petName);
          if (s.decks) setDecks(s.decks);
          if (s.coins != null) setCoins(s.coins);
          if (s.hp != null) setHp(s.hp);
          if (s.streak != null) setStreak(s.streak);
          if (s.goal) setGoal(s.goal);
          if (s.done != null) setDone(s.done);
          if (s.lastDate) setLastDate(s.lastDate);
          if (s.owned) setOwned(s.owned);
          if (s.eqHead !== undefined) setEqHead(s.eqHead);
          if (s.eqEye !== undefined) setEqEye(s.eqEye);
          if (s.eqNeck !== undefined) setEqNeck(s.eqNeck);
          if (s.eqItem !== undefined) setEqItem(s.eqItem);
          if (s.eqBg !== undefined) setEqBg(s.eqBg);
        }
      } catch (e) {}
    })();
  }, []);

  const doSave = useCallback(async () => {
    if (!pet) return;
    try { await window.storage.set("sv6", JSON.stringify({pet,petName,decks,coins,hp,streak,goal,done,lastDate,owned,eqHead,eqEye,eqNeck,eqItem,eqBg})); }
    catch (e) {}
  }, [pet,petName,decks,coins,hp,streak,goal,done,lastDate,owned,eqHead,eqEye,eqNeck,eqItem,eqBg]);
  useEffect(() => { doSave(); }, [doSave]);

  // SRS
  const startStudy = id => {
    const dk = decks.find(d => d.id === id);
    if (!dk || !dk.cards.length) { tst("No cards!"); return; }
    let cards = dk.cards.filter(c => c.due <= Date.now()).sort((a,b) => a.due - b.due);
    if (!cards.length) cards = [...dk.cards].sort((a,b) => a.due - b.due);
    setSDeck(id); setSQueue([...cards]); setCur(cards[0]);
    setFlip(false); setSRev(0); setSCoin(0); setSummary(false); setScr("study");
  };
  const rate = r => {
    if (!cur) return;
    const m = SRS[r];
    const ne = r==="again"?Math.max(1.3,cur.ease-.2):r==="hard"?Math.max(1.3,cur.ease-.1):r==="good"?cur.ease:cur.ease+.1;
    const ni = Math.max(1, Math.round(cur.interval*ne*m));
    const nd = Date.now()+ni*60*1000*(r==="again"?1:60);
    setDecks(p => p.map(d => d.id!==sDeck ? d : {...d,cards:d.cards.map(c => c.id!==cur.id?c:{...c,interval:ni,ease:ne,due:nd,reviews:c.reviews+1})}));
    const ec = Math.round(1*mult); setCoins(c=>c+ec); setSCoin(c=>c+ec);
    setSRev(r2=>r2+1);
    const nt = done+1; setDone(nt); setLastDate(today());
    if (nt===goal) { setCoins(c=>c+30); setSCoin(c=>c+30); setHp(100); setStreak(s=>s+1); setPulse(true); setTimeout(()=>setPulse(false),1500); }
    else setHp(h=>clamp(h+3,0,100));
    const rem = sQueue.filter(c=>c.id!==cur.id);
    if (r==="again") rem.push(cur);
    if (!rem.length) { setSummary(true); setCur(null); } else { setSQueue(rem); setCur(rem[0]); setFlip(false); }
  };
  const endS = () => { setScr("dashboard"); setSDeck(null); setSQueue([]); setCur(null); setSummary(false); };

  // Shop
  const allItems = [
    ...SHOP.headwear.map(i=>({...i,cat:"headwear"})),
    ...SHOP.eyewear.map(i=>({...i,cat:"eyewear"})),
    ...SHOP.neckwear.map(i=>({...i,cat:"neckwear"})),
    ...SHOP.items.map(i=>({...i,cat:"items"})),
    ...SHOP.backgrounds.map(i=>({...i,cat:"backgrounds"})),
  ];
  const buy = it => {
    if (owned.includes(it.id)) return;
    if (coins < it.price) { tst("Not enough coins!"); return; }
    setCoins(c=>c-it.price); setOwned(o=>[...o,it.id]); tst(`Bought ${it.name}!`);
  };
  const equip = it => {
    if (!owned.includes(it.id)) return;
    if (it.cat==="headwear") setEqHead(eqHead===it.id?null:it.id);
    else if (it.cat==="eyewear") setEqEye(eqEye===it.id?null:it.id);
    else if (it.cat==="neckwear") setEqNeck(eqNeck===it.id?null:it.id);
    else if (it.cat==="items") setEqItem(eqItem===it.id?null:it.id);
    else if (it.cat==="backgrounds") setEqBg(eqBg===it.id?null:it.id);
  };

  // Decks
  const addDeck = n => {
    const c=["#E8453C","#4A90D9","#5B8C5A","#9B59B6","#E67E22","#1ABC9C"];
    setDecks(d=>[...d,{id:uid(),name:n,color:c[d.length%c.length],cards:[]}]);
    setNewDM(false); tst("Deck created!");
  };
  const addCard = (did,f,b) => setDecks(p=>p.map(d=>d.id===did?{...d,cards:[...d.cards,{id:uid(),front:f,back:b,interval:1,ease:2.5,due:Date.now(),reviews:0}]}:d));
  const delDeck = id => { setDecks(d=>d.filter(dk=>dk.id!==id)); tst("Deck deleted."); };
  const delCard = (did,cid) => setDecks(p=>p.map(d=>d.id===did?{...d,cards:d.cards.filter(c=>c.id!==cid)}:d));
  const doImport = (txt,nm) => {
    const cs = txt.trim().split("\n").filter(l=>l.trim()).map(l=>{
      const p=l.split(/[,\t]/).map(s=>s.trim().replace(/^["']|["']$/g,""));
      return p.length>=2?{id:uid(),front:p[0],back:p[1],interval:1,ease:2.5,due:Date.now(),reviews:0}:null;
    }).filter(Boolean);
    if (!cs.length) { tst("No valid cards!"); return; }
    setDecks(d=>[...d,{id:uid(),name:nm||"Imported",color:"#4A90D9",cards:cs}]);
    setImpM(false); tst(`Imported ${cs.length} cards!`);
  };
  const shareDeck = async id => {
    const dk = decks.find(d=>d.id===id); if (!dk) return;
    try { await window.storage.set(`deck:${dk.id}`,JSON.stringify({name:dk.name,color:dk.color,cards:dk.cards.map(c=>({front:c.front,back:c.back})),sharedBy:petName||pDef.name,sharedAt:Date.now()}),true); tst("Deck shared!"); }
    catch(e) { tst("Couldn't share"); }
  };
  const loadShared = async () => {
    try {
      const keys = await window.storage.list("deck:",true);
      if (!keys?.keys?.length) { setSharedDecks([]); return; }
      const r=[];
      for (const k of keys.keys.slice(0,20)) { try { const res=await window.storage.get(k,true); if(res) r.push({key:k,...JSON.parse(res.value)}); } catch(e){} }
      setSharedDecks(r);
    } catch(e) { setSharedDecks([]); }
  };
  const importShared = sd => {
    const cards=sd.cards.map(c=>({id:uid(),front:c.front,back:c.back,interval:1,ease:2.5,due:Date.now(),reviews:0}));
    setDecks(d=>[...d,{id:uid(),name:sd.name,color:sd.color||"#4A90D9",cards}]);
    tst(`Added "${sd.name}"!`); setBrowseM(false);
  };

  // ── STYLES ────────────────────────────────────────────────
  const Z = {
    app: {fontFamily:"'Press Start 2P',monospace",maxWidth:430,margin:"0 auto",minHeight:"100vh",background:"#F5EDD8",position:"relative",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 0 0 2px #2C2C2C,0 8px 60px rgba(0,0,0,.15)"},
    hdr: {padding:"12px 16px 8px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"#2C2C2C",borderBottom:"2px solid #1A1A1A"},
    cnt: {flex:1,overflowY:"auto",paddingBottom:90},
    nav: {position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,display:"flex",background:"#2C2C2C",borderTop:"2px solid #1A1A1A",zIndex:20},
    nb: a => ({flex:1,display:"flex",flexDirection:"column",alignItems:"center",padding:"10px 0 8px",border:"none",background:a?"#3C3C3C":"none",cursor:"pointer",color:a?"#FFDD00":"#888",fontSize:8,fontWeight:700,fontFamily:"inherit",borderTop:a?"2px solid #FFDD00":"2px solid transparent"}),
    crd: {background:"#FFF8EE",borderRadius:4,padding:16,boxShadow:"2px 2px 0 #2C2C2C,4px 4px 0 rgba(0,0,0,.1)",margin:"0 14px 12px",border:"2px solid #2C2C2C"},
    btn: (bg="#2C2C2C",c="#FFDD00") => ({background:bg,color:c,border:"2px solid #1A1A1A",borderRadius:4,padding:"10px 16px",fontWeight:700,fontSize:10,cursor:"pointer",fontFamily:"inherit",boxShadow:"2px 2px 0 #1A1A1A",letterSpacing:0.5}),
    sm: (bg="#F0E8D8",c="#2C2C2C") => ({background:bg,color:c,border:"2px solid #2C2C2C",borderRadius:4,padding:"8px 12px",fontWeight:700,fontSize:9,cursor:"pointer",fontFamily:"inherit",boxShadow:"2px 2px 0 rgba(0,0,0,.2)"}),
    mod: {position:"fixed",inset:0,background:"rgba(0,0,0,.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16},
    mc: {background:"#F5EDD8",borderRadius:4,padding:20,width:"100%",maxWidth:380,maxHeight:"80vh",overflowY:"auto",border:"3px solid #2C2C2C",boxShadow:"6px 6px 0 #2C2C2C"},
    inp: {width:"100%",padding:"9px 12px",borderRadius:4,border:"2px solid #2C2C2C",fontSize:10,fontFamily:"inherit",outline:"none",boxSizing:"border-box",background:"#FFF8EE",boxShadow:"2px 2px 0 rgba(0,0,0,.1)"},
  };

  const Badge = ({bg,children}) => (
    <div style={{display:"flex",alignItems:"center",gap:4,background:bg,padding:"4px 10px",border:"2px solid #1A1A1A",fontWeight:700,fontSize:9,color:"#FFF8EE",boxShadow:"2px 2px 0 rgba(0,0,0,.3)",fontFamily:"inherit"}}>{children}</div>
  );

  // Compute equipped overlays for current pet
  const equippedOverlays = [
    eqHead && OVL[eqHead],
    eqEye && OVL[eqEye],
    eqNeck && OVL[eqNeck],
    eqItem && OVL[eqItem],
  ].filter(Boolean);

  // ── PET SELECT ───────────────────────────────────────────
  const PetSel = () => {
    const [step, setStep] = useState(0);
    const [sel, setSel] = useState(null);
    const [nm, setNm] = useState("");
    const selPet = sel ? PETS[sel] : null;
    if (step === 0) return (
      <div style={Z.mod}>
        <div style={{...Z.mc,textAlign:"center"}}>
          <div style={{fontSize:12,fontWeight:700,color:"#2C2C2C",marginBottom:4}}>STUDIMALS</div>
          <div style={{fontSize:8,color:"#888",marginBottom:16,lineHeight:1.8}}>CHOOSE YOUR COMPANION</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
            {Object.entries(PETS).map(([id,p]) => (
              <button key={id} onClick={() => { setSel(id); setNm(p.name); setStep(1); }}
                style={{background:sel===id?"#2C2C2C":"#F5EDD8",border:`2px solid ${sel===id?"#FFDD00":"#2C2C2C"}`,borderRadius:4,padding:"10px 4px 8px",cursor:"pointer",fontFamily:"inherit",boxShadow:"2px 2px 0 rgba(0,0,0,.2)"}}>
                <PixelSprite base={p.pixels} palette={p.palette} overlays={[]} scale={4} />
                <div style={{fontWeight:700,fontSize:7,color:sel===id?"#FFDD00":"#2C2C2C",marginTop:4}}>{p.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
    return (
      <div style={Z.mod}>
        <div style={{...Z.mc,textAlign:"center"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
            {selPet && <PixelSprite base={selPet.pixels} palette={selPet.palette} overlays={[]} scale={6} wobble />}
          </div>
          <div style={{fontSize:10,fontWeight:700,color:"#2C2C2C",marginBottom:4}}>NAME YOUR PET!</div>
          <input value={nm} onChange={e=>setNm(e.target.value)} maxLength={20}
            style={{...Z.inp,textAlign:"center",fontSize:11,fontWeight:700,marginBottom:12}} autoFocus
            onKeyDown={e=>{if(e.key==="Enter"&&nm.trim()){setPet(sel);setPetName(nm.trim());setPetM(false);tst(`${nm.trim()} joined!`);}}} />
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setStep(0)} style={{...Z.sm(),flex:1}}>← BACK</button>
            <button onClick={()=>{if(nm.trim()){setPet(sel);setPetName(nm.trim());setPetM(false);}}} style={{...Z.btn(),flex:1}}>GO!</button>
          </div>
        </div>
      </div>
    );
  };

  // ── PET SCENE ───────────────────────────────────────────
  const PetScene = () => {
    const bgItem = eqBg ? SHOP.backgrounds.find(b=>b.id===eqBg) : null;
    const bgStyle = bgItem ? bgItem.grad : "linear-gradient(180deg,#B8D4F0 0%,#D4E8FF 50%,#D8C890 50%,#C4A870 100%)";
    const dn = petName || pDef.name;
    const happy = hp > 40;
    const xpPct = gProg * 100;
    return (
      <div style={{position:"relative",height:220,overflow:"hidden",background:bgStyle,borderBottom:"2px solid #2C2C2C"}}>
        {/* pixel grid overlay for retro feel */}
        <div style={{position:"absolute",inset:0,backgroundImage:"repeating-linear-gradient(transparent,transparent 4px,rgba(0,0,0,.03) 4px,rgba(0,0,0,.03) 5px),repeating-linear-gradient(90deg,transparent,transparent 4px,rgba(0,0,0,.03) 4px,rgba(0,0,0,.03) 5px)",pointerEvents:"none"}} />
        {/* HP bar */}
        <div style={{position:"absolute",top:10,left:12,right:12}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
            <span style={{fontSize:7,color:"#FFF8EE",fontWeight:700,textShadow:"1px 1px 0 rgba(0,0,0,.5)"}}>{dn.toUpperCase()}</span>
            <span style={{fontSize:7,color:"#FFF8EE",fontWeight:700,textShadow:"1px 1px 0 rgba(0,0,0,.5)"}}>HP {hp}/100</span>
          </div>
          <div style={{height:6,background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.3)",borderRadius:1}}>
            <div style={{height:"100%",width:`${hp}%`,background:hp>60?"#44DD44":hp>30?"#DDDD22":"#DD4422",transition:"width .5s",borderRadius:1}} />
          </div>
          <div style={{height:4,background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.3)",borderRadius:1,marginTop:3}}>
            <div style={{height:"100%",width:`${xpPct}%`,background:"#44AAFF",transition:"width .5s",borderRadius:1}} />
          </div>
        </div>
        {/* Pet sprite with accessories baked in */}
        <div style={{position:"absolute",bottom:20,left:"50%",transform:"translateX(-50%)",filter:pulse?"drop-shadow(0 0 8px #FFD700)":"none",transition:"filter .3s"}}>
          <PixelSprite base={pDef.pixels} palette={pDef.palette} overlays={equippedOverlays} scale={8} wobble={!pulse} />
        </div>
        {/* Mood bubble */}
        {happy && (
          <div style={{position:"absolute",bottom:108,right:"calc(50% - 80px)",background:"#FFF8EE",border:"2px solid #2C2C2C",borderRadius:4,padding:"3px 7px",fontSize:7,fontWeight:700,color:"#2C2C2C",boxShadow:"2px 2px 0 rgba(0,0,0,.2)"}}>
            {done>=goal?"GOAL DONE! ★":"STUDYING!"}
          </div>
        )}
        {/* XP label */}
        <div style={{position:"absolute",bottom:8,left:12,fontSize:7,color:"rgba(255,255,255,.8)",fontWeight:700}}>{done}/{goal} TODAY</div>
      </div>
    );
  };

  // ── DASHBOARD ───────────────────────────────────────────
  const Dash = () => (
    <div style={Z.cnt}>
      <PetScene />
      <div style={{padding:"12px 14px 0"}}>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[{v:streak,l:"STREAK",c:"#E8453C"},{v:decks.reduce((s,d)=>s+d.cards.reduce((a,c2)=>a+c2.reviews,0),0),l:"REVIEWS",c:"#4A90D9"},{v:`${mult}x`,l:"MULTI",c:"#5B8C5A"}].map((s,i) => (
            <div key={i} style={{...Z.crd,flex:1,padding:10,textAlign:"center",margin:0}}>
              <div style={{fontSize:16,fontWeight:700,color:s.c,marginBottom:2}}>{s.v}</div>
              <div style={{fontSize:7,color:"#888"}}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{fontWeight:700,fontSize:9,color:"#2C2C2C",marginBottom:8}}>STUDY NOW</div>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {decks.map(d => {
            const du = d.cards.filter(c=>c.due<=Date.now()).length;
            return (
              <button key={d.id} onClick={()=>startStudy(d.id)}
                style={{display:"flex",alignItems:"center",gap:10,background:"#FFF8EE",border:"2px solid #2C2C2C",borderRadius:4,padding:"10px 12px",cursor:"pointer",fontFamily:"inherit",textAlign:"left",boxShadow:"2px 2px 0 rgba(0,0,0,.1)"}}>
                <div style={{width:32,height:32,background:d.color,border:"2px solid #2C2C2C",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"#fff",fontWeight:700,flexShrink:0}}>{d.name.charAt(0)}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:9,color:"#2C2C2C",marginBottom:2}}>{d.name}</div>
                  <div style={{fontSize:7,color:"#888"}}>{du>0?`${du} DUE`:"REVIEW"} · {d.cards.length} CARDS</div>
                </div>
                <div style={{fontSize:11,color:du>0?d.color:"#bbb"}}>▶</div>
              </button>
            );
          })}
          {!decks.length && <div style={{textAlign:"center",padding:24,color:"#bbb",fontSize:9}}>NO DECKS YET!</div>}
        </div>
      </div>
    </div>
  );

  // ── STUDY ───────────────────────────────────────────────
  const Study = () => {
    if (summary) return (
      <div style={{...Z.cnt,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,textAlign:"center",minHeight:"70vh"}}>
        <PixelSprite base={pDef.pixels} palette={pDef.palette} overlays={equippedOverlays} scale={8} wobble />
        <div style={{fontSize:12,fontWeight:700,color:"#2C2C2C",margin:"16px 0 8px"}}>SESSION CLEAR!</div>
        <div style={{display:"flex",gap:20,marginBottom:20}}>
          <div><div style={{fontSize:24,fontWeight:700,color:"#4A90D9"}}>{sRev}</div><div style={{fontSize:7,color:"#888"}}>CARDS</div></div>
          <div><div style={{fontSize:24,fontWeight:700,color:"#DDAA00"}}>{sCoin}</div><div style={{fontSize:7,color:"#888"}}>COINS</div></div>
        </div>
        {goalDone && <div style={{background:"#DDAA00",padding:"8px 16px",border:"2px solid #2C2C2C",fontWeight:700,fontSize:8,color:"#2C2C2C",marginBottom:16,boxShadow:"2px 2px 0 rgba(0,0,0,.2)"}}>★ DAILY GOAL! +30 BONUS!</div>}
        <button onClick={endS} style={Z.btn()}>BACK TO HOME</button>
      </div>
    );
    if (!cur) return null;
    const dk = decks.find(d=>d.id===sDeck);
    const prog = sQueue.length > 0 ? (sRev/(sRev+sQueue.length)) : 1;
    return (
      <div style={{...Z.cnt,display:"flex",flexDirection:"column",padding:"0 14px"}}>
        <div style={{padding:"10px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
            <span style={{fontSize:7,color:"#888"}}>{dk?.name}</span>
            <span style={{fontSize:7,color:"#888"}}>{sQueue.length} LEFT</span>
          </div>
          <div style={{height:4,background:"#E8E0D0",border:"1px solid #C8C0B0",borderRadius:1}}>
            <div style={{height:"100%",background:dk?.color||"#4A90D9",width:`${prog*100}%`,transition:"width .3s",borderRadius:1}} />
          </div>
        </div>
        <div onClick={()=>!flip&&setFlip(true)}
          style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#FFF8EE",border:"2px solid #2C2C2C",borderRadius:4,margin:"6px 0",cursor:flip?"default":"pointer",padding:24,minHeight:240,boxShadow:"3px 3px 0 rgba(0,0,0,.1)",position:"relative"}}>
          <div style={{fontSize:7,color:"#ccc",position:"absolute",top:12,left:14,textTransform:"uppercase",letterSpacing:1}}>{flip?"ANSWER":"QUESTION"}</div>
          <div style={{fontSize:flip?14:16,fontWeight:700,color:"#2C2C2C",textAlign:"center",lineHeight:1.8}}>{flip?cur.back:cur.front}</div>
          {!flip && <div style={{position:"absolute",bottom:14,fontSize:7,color:"#bbb"}}>TAP TO FLIP</div>}
        </div>
        {flip && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,padding:"10px 0 6px"}}>
            {[{k:"again",l:"AGAIN",s:"<1m",c:"#E8453C",bg:"#FFF0EE"},{k:"hard",l:"HARD",s:"~10m",c:"#E67E22",bg:"#FFF5EB"},{k:"good",l:"GOOD",s:"~1d",c:"#5B8C5A",bg:"#F0F8EF"},{k:"easy",l:"EASY",s:"~3d",c:"#4A90D9",bg:"#EDF4FD"}].map(r => (
              <button key={r.k} onClick={()=>rate(r.k)}
                style={{background:r.bg,border:`2px solid ${r.c}`,borderRadius:4,padding:"10px 4px",cursor:"pointer",fontFamily:"inherit",boxShadow:"2px 2px 0 rgba(0,0,0,.1)"}}>
                <div style={{fontWeight:700,fontSize:10,color:r.c}}>{r.l}</div>
                <div style={{fontSize:7,color:r.c,opacity:.7,marginTop:2}}>{r.s}</div>
              </button>
            ))}
          </div>
        )}
        <button onClick={endS} style={{...Z.sm("transparent","#aaa"),marginBottom:6,fontSize:8,border:"none",boxShadow:"none"}}>END SESSION</button>
      </div>
    );
  };

  // ── LIBRARY ─────────────────────────────────────────────
  const Lib = () => {
    const [dv,setDv]=useState(null); const [nf,setNf]=useState(""); const [nb,setNb]=useState(""); const [ac,setAc]=useState(0);
    const vd = dv ? decks.find(d=>d.id===dv) : null;
    if (vd) return (
      <div style={Z.cnt}>
        <div style={{padding:"8px 14px 0"}}>
          <button onClick={()=>setDv(null)} style={{...Z.sm("transparent","#888"),padding:"5px 0",fontSize:8,border:"none",boxShadow:"none"}}>← BACK</button>
        </div>
        <div style={{padding:"0 14px"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <div style={{width:36,height:36,background:vd.color,border:"2px solid #2C2C2C",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:"#fff",fontWeight:700}}>{vd.name.charAt(0)}</div>
            <div><div style={{fontWeight:700,fontSize:11,color:"#2C2C2C"}}>{vd.name}</div><div style={{fontSize:7,color:"#888",marginTop:2}}>{vd.cards.length} CARDS</div></div>
          </div>
          <div style={{...Z.crd,margin:"0 0 10px",padding:12}}>
            <div style={{fontWeight:700,fontSize:8,marginBottom:6,color:"#2C2C2C"}}>ADD CARDS {ac>0&&<span style={{color:"#5B8C5A"}}>+{ac}</span>}</div>
            <input placeholder="Front (question)" value={nf} onChange={e=>setNf(e.target.value)} style={{...Z.inp,marginBottom:4,fontSize:9}}/>
            <input placeholder="Back (answer)" value={nb} onChange={e=>setNb(e.target.value)} style={{...Z.inp,marginBottom:6,fontSize:9}}
              onKeyDown={e=>{if(e.key==="Enter"&&nf&&nb){addCard(vd.id,nf,nb);setNf("");setNb("");setAc(c=>c+1);}}}/>
            <button onClick={()=>{if(nf&&nb){addCard(vd.id,nf,nb);setNf("");setNb("");setAc(c=>c+1);}}} style={{...Z.sm(vd.color,"#fff"),width:"100%",fontSize:8}}>+ ADD (ENTER)</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            {vd.cards.map(c=>(
              <div key={c.id} style={{background:"#FFF8EE",border:"2px solid #D8D0C0",borderRadius:4,padding:"10px 12px",display:"flex",alignItems:"center",gap:8}}>
                <div style={{flex:1}}><div style={{fontWeight:700,fontSize:9,color:"#2C2C2C"}}>{c.front}</div><div style={{fontSize:8,color:"#888",marginTop:1}}>{c.back}</div></div>
                <div style={{fontSize:8,color:"#bbb"}}>{c.reviews}×</div>
                <button onClick={()=>delCard(vd.id,c.id)} style={{background:"none",border:"none",cursor:"pointer",fontSize:12,color:"#ccc",padding:2}}>✕</button>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:8,marginTop:12}}>
            <button onClick={()=>startStudy(vd.id)} style={{...Z.btn(vd.color,"#fff"),flex:1,fontSize:9}}>▶ STUDY</button>
            <button onClick={()=>shareDeck(vd.id)} style={{...Z.sm(),fontSize:8}}>📤</button>
            <button onClick={()=>{if(confirm("Delete?")){delDeck(vd.id);setDv(null);}}} style={{...Z.sm("#fff","#E8453C"),fontSize:8}}>🗑</button>
          </div>
        </div>
      </div>
    );
    return (
      <div style={Z.cnt}>
        <div style={{padding:"8px 14px 12px"}}>
          <div style={{fontWeight:700,fontSize:11,color:"#2C2C2C",marginBottom:12}}>YOUR LIBRARY</div>
          <div style={{display:"flex",gap:6,marginBottom:14}}>
            <button onClick={()=>setNewDM(true)} style={{...Z.btn(),flex:1,fontSize:9}}>+ NEW DECK</button>
            <button onClick={()=>setImpM(true)} style={{...Z.sm(),fontSize:8}}>📥</button>
            <button onClick={()=>{loadShared();setBrowseM(true);}} style={{...Z.sm(),fontSize:8}}>🌐</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {decks.map(d=>{const du=d.cards.filter(c=>c.due<=Date.now()).length; return(
              <button key={d.id} onClick={()=>setDv(d.id)} style={{display:"flex",alignItems:"center",gap:10,background:"#FFF8EE",border:"2px solid #2C2C2C",borderRadius:4,padding:"12px",cursor:"pointer",fontFamily:"inherit",textAlign:"left",boxShadow:"2px 2px 0 rgba(0,0,0,.1)"}}>
                <div style={{width:36,height:36,background:d.color,border:"2px solid rgba(0,0,0,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:"#fff",fontWeight:700}}>{d.name.charAt(0)}</div>
                <div style={{flex:1}}><div style={{fontWeight:700,fontSize:9,color:"#2C2C2C"}}>{d.name}</div><div style={{fontSize:7,color:"#888",marginTop:2}}>{d.cards.length} CARDS · {du>0?`${du} DUE`:"ALL DONE"}</div></div>
                <div style={{fontSize:12,color:"#ccc"}}>›</div>
              </button>
            );})}
          </div>
        </div>
      </div>
    );
  };

  // ── SHOP ────────────────────────────────────────────────
  const ShopScr = () => {
    const [tab,setTab]=useState("headwear");
    const cats=[{k:"headwear",l:"HATS"},{k:"eyewear",l:"EYES"},{k:"neckwear",l:"NECK"},{k:"items",l:"ITEMS"},{k:"backgrounds",l:"ROOMS"}];
    const getEq = id => [eqHead,eqEye,eqNeck,eqItem,eqBg].includes(id);
    return (
      <div style={Z.cnt}>
        <div style={{padding:"8px 14px 0"}}>
          <div style={{fontWeight:700,fontSize:11,color:"#2C2C2C",marginBottom:10}}>SHOP</div>
          <div style={{display:"flex",gap:5,marginBottom:12,overflowX:"auto"}}>
            {cats.map(c=>(
              <button key={c.k} onClick={()=>setTab(c.k)} style={{padding:"6px 10px",border:"2px solid #2C2C2C",background:tab===c.k?"#2C2C2C":"#F0E8D8",color:tab===c.k?"#FFDD00":"#888",fontWeight:700,fontSize:7,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",boxShadow:tab===c.k?"inset 1px 1px 0 rgba(255,255,255,.1)":"2px 2px 0 rgba(0,0,0,.15)"}}>{c.l}</button>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {(SHOP[tab]||[]).map(it => {
              const ow = owned.includes(it.id); const eq = getEq(it.id);
              const itC = {...it, cat:tab};
              return (
                <div key={it.id} style={{background:"#FFF8EE",border:`2px solid ${eq?"#DDAA00":"#2C2C2C"}`,borderRadius:4,padding:10,textAlign:"center",boxShadow:`${eq?"0px 0px 0 #DDAA00":"2px 2px 0 rgba(0,0,0,.1)"}${eq?",0 0 8px rgba(221,170,0,.3)":""}`}}>
                  <div style={{height:52,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:6}}>
                    {tab==="backgrounds"
                      ? <div style={{width:48,height:48,border:"2px solid #2C2C2C",background:it.grad}} />
                      : <AccThumb petId={pet||"dog"} overlayKey={it.overlay} size={48} />
                    }
                  </div>
                  <div style={{fontWeight:700,fontSize:7,color:"#2C2C2C",marginBottom:6,lineHeight:1.4}}>{it.name}</div>
                  {ow
                    ? <button onClick={()=>equip(itC)} style={{...Z.sm(eq?"#DDAA00":"#F0E8D8",eq?"#2C2C2C":"#888"),width:"100%",fontSize:7}}>{eq?"✓ ON":"EQUIP"}</button>
                    : <button onClick={()=>buy(itC)} style={{...Z.sm(coins>=it.price?"#2C2C2C":"#D8D0C0",coins>=it.price?"#FFDD00":"#aaa"),width:"100%",fontSize:7}}>🪙 {it.price}</button>
                  }
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ── SETTINGS ────────────────────────────────────────────
  const Sett = () => {
    const [en,setEn]=useState(false); const [nm,setNm]=useState(petName);
    return (
      <div style={Z.cnt}>
        <div style={{padding:"8px 14px"}}>
          <div style={{fontWeight:700,fontSize:11,color:"#2C2C2C",marginBottom:14}}>SETTINGS</div>
          <div style={{...Z.crd,margin:"0 0 10px"}}>
            <div style={{fontWeight:700,fontSize:8,color:"#2C2C2C",marginBottom:8}}>PET NAME</div>
            {en ? (
              <div style={{display:"flex",gap:6}}>
                <input value={nm} onChange={e=>setNm(e.target.value)} style={{...Z.inp,flex:1}} autoFocus
                  onKeyDown={e=>{if(e.key==="Enter"&&nm.trim()){setPetName(nm.trim());setEn(false);tst("Updated!");}}}/>
                <button onClick={()=>{if(nm.trim()){setPetName(nm.trim());setEn(false);}}} style={Z.sm()}>OK</button>
              </div>
            ) : (
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:12,fontWeight:700,color:"#2C2C2C"}}>{petName||pDef.name}</span>
                <button onClick={()=>{setNm(petName);setEn(true);}} style={{...Z.sm(),fontSize:8}}>EDIT</button>
              </div>
            )}
          </div>
          <div style={{...Z.crd,margin:"0 0 10px"}}>
            <div style={{fontWeight:700,fontSize:8,color:"#2C2C2C",marginBottom:8}}>CHANGE PET</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6}}>
              {Object.entries(PETS).map(([id,p]) => (
                <button key={id} onClick={()=>setPet(id)}
                  style={{background:pet===id?"#2C2C2C":"#F5EDD8",border:`2px solid ${pet===id?"#FFDD00":"#2C2C2C"}`,borderRadius:4,padding:"8px 2px 6px",cursor:"pointer",fontFamily:"inherit"}}>
                  <PixelSprite base={p.pixels} palette={p.palette} overlays={[]} scale={3} />
                  <div style={{fontWeight:700,fontSize:6,color:pet===id?"#FFDD00":"#888",marginTop:2}}>{p.name}</div>
                </button>
              ))}
            </div>
          </div>
          <div style={{...Z.crd,margin:"0 0 10px"}}>
            <div style={{fontWeight:700,fontSize:8,color:"#2C2C2C",marginBottom:8}}>STATS</div>
            {[{l:"Decks",v:decks.length},{l:"Cards",v:decks.reduce((s,d)=>s+d.cards.length,0)},{l:"Reviews",v:decks.reduce((s,d)=>s+d.cards.reduce((a,c)=>a+c.reviews,0),0)},{l:"Streak",v:`${streak}d`},{l:"Coins",v:coins}].map(s=>(
              <div key={s.l} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid #E8E0D0"}}>
                <span style={{fontSize:8,color:"#888"}}>{s.l}</span>
                <span style={{fontSize:8,color:"#2C2C2C",fontWeight:700}}>{s.v}</span>
              </div>
            ))}
          </div>
          <button onClick={async()=>{if(confirm("Reset all?")){try{await window.storage.delete("sv6");}catch(e){}window.location.reload();}}} style={{...Z.sm("#FFF8EE","#E8453C"),width:"100%",marginTop:6,fontSize:8}}>RESET ALL DATA</button>
        </div>
      </div>
    );
  };

  // ── MODALS ──────────────────────────────────────────────
  const NewDeckM = () => { const [n,sn]=useState(""); return (
    <div style={Z.mod} onClick={()=>setNewDM(false)}><div style={Z.mc} onClick={e=>e.stopPropagation()}>
      <div style={{fontWeight:700,fontSize:11,marginBottom:12,color:"#2C2C2C"}}>NEW DECK</div>
      <input placeholder="Deck name" value={n} onChange={e=>sn(e.target.value)} style={{...Z.inp,marginBottom:12}} autoFocus onKeyDown={e=>{if(e.key==="Enter"&&n.trim())addDeck(n.trim());}}/>
      <div style={{display:"flex",gap:8}}><button onClick={()=>setNewDM(false)} style={{...Z.sm(),flex:1}}>CANCEL</button><button onClick={()=>n.trim()&&addDeck(n.trim())} style={{...Z.btn(),flex:1,fontSize:10}}>CREATE</button></div>
    </div></div>);};

  const ImpM = () => { const [t,st]=useState(""); const [n,sn]=useState(""); return (
    <div style={Z.mod} onClick={()=>setImpM(false)}><div style={Z.mc} onClick={e=>e.stopPropagation()}>
      <div style={{fontWeight:700,fontSize:11,marginBottom:3,color:"#2C2C2C"}}>IMPORT CARDS</div>
      <div style={{fontSize:7,color:"#888",marginBottom:10,lineHeight:1.8}}>CSV: front,back per line</div>
      <input placeholder="Deck name" value={n} onChange={e=>sn(e.target.value)} style={{...Z.inp,marginBottom:5}}/>
      <textarea placeholder={"Hello, Hola\nGoodbye, Adiós"} value={t} onChange={e=>st(e.target.value)} rows={5} style={{...Z.inp,resize:"vertical",fontFamily:"monospace",fontSize:9,marginBottom:12}}/>
      <div style={{display:"flex",gap:8}}><button onClick={()=>setImpM(false)} style={{...Z.sm(),flex:1}}>CANCEL</button><button onClick={()=>t.trim()&&doImport(t,n)} style={{...Z.btn(),flex:1,fontSize:10}}>IMPORT</button></div>
    </div></div>);};

  const BrowseM = () => (
    <div style={Z.mod} onClick={()=>setBrowseM(false)}><div style={Z.mc} onClick={e=>e.stopPropagation()}>
      <div style={{fontWeight:700,fontSize:10,marginBottom:10,color:"#2C2C2C"}}>COMMUNITY DECKS</div>
      {sharedDecks.length===0
        ? <div style={{textAlign:"center",padding:20,color:"#bbb",fontSize:8,lineHeight:2}}>NO SHARED DECKS YET<br/>BE THE FIRST!</div>
        : <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {sharedDecks.map((sd,i)=>(
              <div key={i} style={{background:"#F5EDD8",border:"2px solid #D8D0C0",borderRadius:4,padding:"10px 12px",display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:32,height:32,background:sd.color||"#4A90D9",border:"2px solid #2C2C2C",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",fontWeight:700}}>{sd.name?.charAt(0)||"?"}</div>
                <div style={{flex:1}}><div style={{fontWeight:700,fontSize:8,color:"#2C2C2C"}}>{sd.name}</div><div style={{fontSize:7,color:"#888"}}>{sd.cards?.length||0} CARDS · {sd.sharedBy}</div></div>
                <button onClick={()=>importShared(sd)} style={{...Z.sm(),fontSize:8}}>+ ADD</button>
              </div>
            ))}
          </div>
      }
      <button onClick={()=>setBrowseM(false)} style={{...Z.sm(),width:"100%",marginTop:10,fontSize:8}}>CLOSE</button>
    </div></div>
  );

  // ── RENDER ───────────────────────────────────────────────
  const S = {dashboard:Dash,study:Study,library:Lib,shop:ShopScr,settings:Sett};
  const Cur = S[scr] || Dash;
  const navs = [{k:"dashboard",i:"⌂",l:"HOME"},{k:"library",i:"⊞",l:"DECKS"},{k:"shop",i:"★",l:"SHOP"},{k:"settings",i:"⚙",l:"OPTIONS"}];

  return (
    <><style>{`
      @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Nunito:wght@600;700;800&display=swap');
      *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
      body{background:#3A3A3A;margin:0}
      @keyframes petBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      @keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(-8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
      input:focus,textarea:focus{border-color:#2C2C2C!important;outline:none}
      ::-webkit-scrollbar{width:0}
    `}</style>
    <div style={Z.app}>
      {scr !== "study" && (
        <div style={Z.hdr}>
          <div style={{fontWeight:700,fontSize:12,color:"#FFDD00",fontFamily:"'Press Start 2P',monospace",letterSpacing:1}}>STUDIMALS</div>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            {streak>0 && <Badge bg="#CC3010">🔥 {streak}</Badge>}
            <Badge bg="#AA8800">🪙 {coins}</Badge>
          </div>
        </div>
      )}
      <Cur />
      {scr !== "study" && (
        <div style={Z.nav}>
          {navs.map(n => (
            <button key={n.k} onClick={()=>setScr(n.k)} style={Z.nb(scr===n.k)}>
              <span style={{fontSize:16,marginBottom:3,display:"block"}}>{n.i}</span>{n.l}
            </button>
          ))}
        </div>
      )}
      {petM && <PetSel />}
      {newDM && <NewDeckM />}
      {impM && <ImpM />}
      {browseM && <BrowseM />}
      {toast && (
        <div style={{position:"fixed",top:52,left:"50%",transform:"translateX(-50%)",background:"#2C2C2C",color:"#FFDD00",padding:"8px 16px",border:"2px solid #FFDD00",fontWeight:700,fontSize:9,zIndex:200,boxShadow:"4px 4px 0 rgba(0,0,0,.4)",animation:"toastIn .3s ease-out",fontFamily:"'Press Start 2P',monospace",whiteSpace:"nowrap"}}>
          {toast}
        </div>
      )}
    </div></>
  );
}
