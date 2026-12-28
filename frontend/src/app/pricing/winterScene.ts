// One canvas pixel represents two CSS pixels. Coordinates below start at the snow line.
export function winterScene(canvas: HTMLCanvasElement, paused: boolean, elapsed: { current: number }, home = false) {
  const ctx = canvas.getContext("2d")!;
  const snow = "#fff1d9", pink = "#ff94be", gold = "#ffce58", plum = "#661537";
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function star(x: number, y: number, color: string) {
    rect(x - 2, y, 5, 1, color);
    rect(x, y - 2, 1, 5, color);
  }
  function pine(x: number, size: number, t: number) {
    rect(x - 1, -5, 3, 6, plum);
    for (let tier = 0; tier < 3; tier++) {
      const radius = size + tier * 2;
      const top = -size * 4 - 5 + tier * size;
      for (let i = 0; i <= radius; i++) {
        const y = top + i * 2;
        rect(x - i, y, 2*i+1, 2, i === radius ? "#0a3638" : "#106353");
        rect(x - i, y, 1, 2, snow);
        rect(x + i, y, 1, 2, pink);
        if (i % 3 === 2) {
          for (let j = -i+1; j < i; j += 3) {
            rect(x+j, y, 1, 1, Math.sin(t*3+j+i) > .4 ? snow : j%2 ? gold : "#ff5174");
          }
        }
      }
    }
    star(x, -size*4-7, gold);
  }
  function house(x: number, y: number, color: string, t: number) {
    rect(x-12,y,25,-y,color);
    rect(x+6,y-12,4,11,plum);
    rect(x+5,y-13,6,1,snow);
    for (let i=0;i<4;i++) {
      const rise = (t*3+i*3)%12;
      rect(x+7+rise*.4+Math.sin(rise),y-14-rise,2,1,"#ffe1df80");
    }
    for (let i=0;i<10;i++) {
      const width = Math.round(i*1.5);
      rect(x-width,y-9+i,2*width+1,2,plum);
      rect(x-width-1,y-9+i,3,2,snow);
      rect(x+width-1,y-9+i,3,2,snow);
    }
    rect(x-1,y-4,3,3,gold);
    rect(x-13,y+2,27,1,pink);
    rect(x-2,-8,5,8,plum);
    rect(x+1,-4,1,1,snow);
    for (const offset of [-9,-6,5,8]) {
      for (const dy of [5,8]) rect(x+offset,y+dy,2,2,Math.sin(t+x+offset)>.5 ? snow : gold);
    }
  }
  function snowman(x: number) {
    for (const [y,r] of [[-5,5],[-13,4]]) {
      rect(x-r,y-r+2,2*r+1,2*r-3,snow);
      rect(x-r+2,y-r,2*r-3,2*r+1,snow);
      rect(x,y,1,1,plum);
    }
    rect(x-5,-10,11,2,"#ff214c");
    rect(x+3,-9,2,5,"#ff214c");
    rect(x-5,-17,11,1,plum);
    rect(x-3,-21,7,4,plum);
    rect(x-3,-18,7,1,gold);
    rect(x-2,-14,1,1,plum);
    rect(x+2,-14,1,1,plum);
    rect(x,-13,5,1,"#ff8321");
  }

  function knitForest(w: number, t: number) {
    function stitch(x: number, y: number, color: string) {
      rect(x-1,y,1,1,color);
      rect(x+1,y,1,1,color);
      rect(x,y+1,1,1,color);
    }
    for (let x=0; x<w; x+=3) {
      stitch(x,0,snow);
      stitch(x,2,pink);
    }
    const count = w < 170 ? 1 : w < 230 ? 2 : 4;
    for (const side of [-1,1]) {
      for (let i=0;i<count;i++) {
        const x = side === -1 ? 5+i*18 : w-6-i*18;
        const rows = (side === -1 ? [15,21,9,12] : [21,11,17,8])[i];
        star(x,-rows*2-3,gold);
        for (let r=0;r<rows;r++) {
          const radius = Math.floor(r/5)+(r%5>2 ? 1 : 0);
          for(let j=-radius;j<=radius;j++) {
            const lit = Math.sin(2*t+r*4+j*7+i)>.76;
            stitch(x+j*3,-(rows-r)*2,lit ? snow : r%4===0 ? pink : i===3 ? gold : "#f55aa4");
          }
        }
      }
    }
  }

  const start = performance.now() - elapsed.current;
  function draw() {
    if (!paused) elapsed.current = performance.now() - start;
    const t = elapsed.current / 1000;
    const w = canvas.width, h = canvas.height;
    const mobile = matchMedia("(max-width:820px)").matches;
    const sign = mobile ? w/2 : w*.95-57;
    ctx.setTransform(1,0,0,1,0,h-4);
    ctx.clearRect(0,4-h,w,h);
    // Stagger the bursts and let the sparks arc down under gravity.
    for (let i=0;i<3;i++) {
      const x = home ? w*(i===1 ? .91 : .09) : mobile ? w*(i===1 ? .88 : .12) : sign-113+i*65;
      const y = home ? -h*.65 : mobile ? -65 : -68-(i%2)*11;
      const age = (t+i*1.6+.55)%4.8;
      if (age>1.55) continue;
      for (let a=0;a<18;a++) {
        const angle = a*Math.PI/9;
        const r = (1-Math.exp(-age*2.4))*(a%2 ? 14 : 23);
        ctx.globalAlpha = .85*(1-age/1.55);
        rect(x+r*Math.cos(angle),y+r*Math.sin(angle)+age*age*6,1,1,a%2 ? pink : gold);
      }
    }
    ctx.globalAlpha = 1;
    for (let i=0; i<w*.28;i++) {
      const x = (i*137.73+Math.sin(t+i)*2+t*2)%w;
      const y = (i*39.63+t*(5+i%7))%h-h;
      ctx.globalAlpha = ((home ? Math.abs(x-w/2)>w*.32 : mobile || x>w*.52) ? .65 : .26) + .18*Math.sin(t*2+i);
      if (i%19===0 && x>w*.5) star(x,y,snow);
      else rect(x,y,1,1,snow);
    }
    ctx.globalAlpha = 1;
    if (home) return knitForest(w,t);
    const tree = sign-(mobile ? 65 : 78);
    pine(tree, mobile ? 6 : 9,t);
    house(tree-29,-15,"#ca4362",t);
    house(tree-58,-19,"#a33560",t);
    pine(tree-84,5,t);
    snowman(tree-103);
    pine(sign+(mobile ? 62 : 71),5,t);
    if (mobile) {
      house(sign+94,-16,"#ca4362",t);
      snowman(sign+117);
    }
    if (mobile) {
      house(sign-15,-18,"#b13356",t);
      house(sign+14,-14,"#d44d66",t);
      snowman(sign-35);
    }
    for (const x of mobile ? [sign+36] : [sign-16,sign+8,tree-16]) {
      rect(x,-7,10,7,plum);
      rect(x-1,-8,12,2,pink);
      rect(x+4,-8,2,8,gold);
      rect(x+2,-10,2,2,gold);
      rect(x+6,-10,2,2,gold);
    }
    rect(0,0,w,4,pink);
    rect(0,0,w,1,snow);
    for(let x=0;x<w;x+=3) {
      rect(x,1,1,1,snow);
      rect(x+1,2,1,1,plum);
    }
  }
  const observer = new ResizeObserver(() => {
    canvas.width = Math.ceil(canvas.clientWidth/2);
    canvas.height = Math.ceil(canvas.clientHeight/2);
    draw();
  });
  observer.observe(canvas);
  const id = paused ? undefined : window.setInterval(draw, 66);
  return () => {
    observer.disconnect();
    window.clearInterval(id);
  };
}
