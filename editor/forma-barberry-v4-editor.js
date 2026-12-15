/** Reusable blade-space microstructure, x=petiole→tip; y=abaxial lateral coordinate. */
function veinPixels(){
 const W=384,H=192,base=new Uint8Array(W*H*4),normal=new Uint8Array(base.length),height=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const t=i/(W-1), y=j/(H-1)*2-1;
  const mid=Math.exp(-((y/(.011+.03*(1-t)))**2)),a=Math.abs(y);
  let lateral=0;
  for(let k=0;k<7;k++){
   const off=.13+k*.111+(k%2&&y>0?.018:0),skew=(.13+.023*Math.sin(k*2.7))*a+.066*a*a;
   const vein=Math.exp(-(((t-off-skew)/(.006-.0022*a))**2))*(1-.74*a);
   lateral=Math.max(vein,lateral);
  }
  const gran=.50*Math.sin(i*1.63+j*.42)*Math.cos(j*2.11-i*.25)+.38*Math.sin(i*.65+j*.83);
  const patches=.50*Math.sin(t*24+y*14)*Math.sin(t*17-y*10)+.47*Math.sin(t*55+y*15)*Math.cos(y*41);
  const p=j*W+i,f=4*p,color=228+18*mid+11*lateral+6*patches+3*gran;
  base[f]=Math.min(255,color+2);base[f+1]=Math.min(255,color+(8*mid));base[f+2]=color-4*lateral;base[f+3]=255;
  height[p]=(.88*mid+.45*lateral+.12*patches+.027*gran)*Math.sin(Math.PI*(.11+.86*t));
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const f=4*(j*W+i),dx=(height[j*W+Math.min(i+1,W-1)]-height[j*W+Math.max(i-1,0)])*.75,dy=(height[Math.min(j+1,H-1)*W+i]-height[Math.max(j-1,0)*W+i])*.75;
  const len=Math.hypot(dx,dy,1);normal[f]=127.5-127.5*dx/len;normal[f+1]=127.5-127.5*dy/len;normal[f+2]=127.5+127.5/len;normal[f+3]=255;
 }
 return {W,H,base,normal};
}
const veinCache=new WeakMap();
function getVeinMaps(T){
 if(veinCache.has(T))return veinCache.get(T);
 const {W,H,base,normal}=veinPixels(), make=(data,colorSpace)=>{
   const t=new T.DataTexture(data,W,H,T.RGBAFormat);t.colorSpace=colorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
 };
 const v=[make(base,T.SRGBColorSpace),make(normal,T.NoColorSpace)];veinCache.set(T,v);return v;
}

const leafW=96,leafH=64,leafPixels="09PTANXV1QDX19cA1NTUANPT0wDU1NQA1dXVANXV1QDS0tIA19fXANbW1gDW1tYA2dnZANLS0gDW1tYA1dXVANjY2ADW1tYA1dXVANTU1ADY2NgA1tbWANjY2ADU1NQA09PTANLS0gDX19cA1NTUANfX1wDU1NQA1tbWANTU1ADS0tIA1dXVANbW1gDW1tYA1NTUANjY2ADW1tYA1tbWANXV1QDU1NQA09PTANLS0gDT09MA1tbWANTU1ADV1dUA0tLSANXV1QDV1dUA1NTUAtfX1wXW1tYF1dXVA9TU1ADS0tIA09PTANfX1wDR0dEB1tbWBNbW1gPT09MB1tbWAdXV1QDT09MA0dHRANTU1ADX19cA1NTUANHR0QDY2NgA09PTANfX1wDR0dEA09PTANPT0wDV1dUA1tbWANXV1QDU1NQA1tbWANnZ2QDV1dUA09PTANbW1gDU1NQA0dHRANfX1wDV1dUA1dXVANfX1wDV1dUA1dXVANnZ2QDU1NQA19fXANXV1QDW1tYA1tbWANTU1ADR0dEA19fXANTU1ADU1NQA19fXANXV1QDW1tYA1dXVANnZ2QDT09MA1dXVANXV1QDW1tYA0dHRANPT0wDV1dUA1NTUANfX1wDT09MA1tbWANTU1ADV1dUA09PTANnZ2QDS0tIA1tbWANvb2wDX19cA1tbWANbW1gDW1tYA19fXANfX1wDU1NQA19fXANbW1gDX19cA0tLSANPT0wDX19cA2traANLS0gHW1tYB19fXAdTU1AHX19cD2traANfX1wDX19cA1dXVANbW1gPX19c419fXddjY2DnV1dUA1dXVANXV1QDU1NQA1tbWANTU1APW1tYB0tLSANbW1gDX19cA1NTUANbW1gDW1tYA2traANPT0wDT09MA1NTUANfX1wDU1NQA0tLSANjY2ADV1dUA1tbWANPT0wDX19cA1tbWANfX1wDU1NQA1tbWANbW1gDT09MA1tbWANTU1ADW1tYA1tbWANXV1QDW1tYA1tbWANTU1ADT09MA1NTUANPT0wDW1tYA2NjYANbW1gDU1NQA1dXVANXV1QDT09MA2NjYANPT0wDW1tYA19fXANXV1QDW1tYA1NTUANfX1wDS0tIA2dnZANLS0gDT09MA1dXVANXV1QDa2toA2NjYANPT0wDU1NQA1tbWANjY2ADW1tYA1dXVANfX1wDX19cA1dXVANbW1gDT09MA09PTANXV1QDW1tYA19fXANPT0wHW1tYD1tbWA9PT0wDW1tYA09PTANXV1QDS0tIA09PTLNLS0nzU1NSA1dXVr9LS0tfX19f/1tbW/9jY2P/Z2dm609PTYdPT0zbV1dUS2NjYA9XV1QDU1NQA1NTUA9fX1wTT09MD1dXVBNPT0wHW1tYA1NTUANLS0gDZ2dkA1NTUANXV1QDW1tYA09PTANXV1QDW1tYA1NTUANXV1QDW1tYA1tbWANbW1gDR0dEA1NTUANXV1QDW1tYA0tLSANjY2ADV1dUA2dnZANLS0gDV1dUA1tbWANTU1ADV1dUA2NjYANjY2ADY2NgA1tbWANra2gDV1dUA1tbWANXV1QDV1dUA1NTUANXV1QDU1NQA2traANfX1wDa2toA1dXVANbW1gDV1dUA29vbANbW1gDU1NQA1tbWANbW1gDT09MA1dXVANXV1QDa2toA19fXANvb2wDY2NgA1dXVANXV1QDT09MA19fXANjY2ADV1dUA2dnZANXV1QTX19cD1tbWAtbW1gDZ2dkA19fXANPT0wrX19cP1tbWBtbW1h3X19eS1NTU+dTU1P/W1tb/2dnZ/9TU1P/W1tb+09PT+9XV1f7X19f/1tbW/9jY2P/W1tbt1dXV1tfX13/a2toX09PTANXV1QDY2NgA09PTANPT0wDY2NgD1dXVANXV1QDW1tYA1dXVANTU1ADV1dUA1tbWANXV1QDX19cA1tbWANra2gDb29sA1tbWANTU1ADV1dUA2NjYANjY2ADV1dUA1NTUANTU1ADW1tYA2NjYANPT0wDX19cA1NTUANfX1wDY2NgA1dXVANbW1gDW1tYA2NjYANvb2wDa2toA19fXANTU1ADW1tYA2NjYANbW1gDX19cA2dnZANjY2ADX19cA2NjYANbW1gDY2NgA2dnZANbW1gDV1dUA1dXVANfX1wDV1dUA1dXVANbW1gDW1tYA2dnZANXV1QDY2NgA2NjYANjY2ADZ2dkA1dXVANnZ2QDY2NgB1tbWAdnZ2QDX19cA2dnZANXV1QrZ2dlF2trantfX1+PU1NTq19fX2dbW1vbZ2dn/2tra/9TU1PvV1dX71dXV/NXV1f3Y2Nj/3Nzc/9nZ2f/S0tL82tra/NjY2P7b29v/2NjY/9fX1//W1tbp2dnZqtfX15DW1taw1dXVcNfX1xbY2NgA19fXAtfX1wPW1tYB1NTUANfX1wDX19cA19fXANfX1wDU1NQA1tbWANra2gDb29sA2traANbW1gDZ2dkA1tbWANXV1QDZ2dkA1tbWANXV1QDY2NgA2traANjY2ADW1tYA19fXANjY2ADX19cA1tbWANnZ2QDW1tYA2NjYANLS0gDb29sA19fXANjY2ADW1tYA2NjYANbW1gDZ2dkA3NzcANjY2ADY2NgA1tbWANjY2ADY2NgA3NzcANXV1QDX19cA2traANTU1ADZ2dkA19fXANra2gDX19cA29vbANnZ2QDW1tYA2traANbW1gDX19cA2NjYANXV1QPV1dUA0dHRANra2l7V1dWu2travdfX1+HX19f/19fX/9jY2P/Z2dn/2dnZ/9XV1f/a2tr81dXV/tra2v/Y2Nj/2NjY/9nZ2f/X19f/1tbW/9ra2v/Y2Nj/0tLS/9jY2P/Y2Nj+2NjY/dfX1/zX19f/2NjY/9nZ2f/W1tb/2tra/9jY2OXa2tpY1NTUANbW1gDZ2dkA19fXAtjY2ADY2NgA1tbWANXV1QDX19cA1NTUANvb2wDY2NgA2NjYANnZ2QDY2NgA1NTUANfX1wDW1tYA2NjYANnZ2QDZ2dkA1tbWANnZ2QDV1dUA2dnZANra2gDY2NgA1NTUANjY2ADZ2dkA19fXANXV1QDX19cA2NjYANnZ2QDX19cA19fXANXV1QDY2NgA09PTANnZ2QDX19cA2NjYANXV1QDa2toA2dnZANnZ2QDW1tYA3NzcANjY2ADc3NwA2NjYANPT0wDa2toA2dnZANzc3ADa2toA1tbWANnZ2QDa2toD29vbBNjY2ADa2toR2traqdfX1//Y2Nj/3Nzc/9ra2v/d3d3+3Nzc+9jY2P7b29v+2NjY/dra2v7Z2dn/1tbW/9PT0//W1tb/2tra/9jY2P/W1tb/2NjY/9nZ2f/W1tb/1tbW/9nZ2f/a2tr/2dnZ/9vb2//Y2Nj+2tra/NbW1vvX19f829vb+9TU1P/W1tb/2dnZxdnZ2WLY2NgF3NzcANbW1gLa2toA2dnZANfX1wDY2NgA19fXANra2gDZ2dkA2traANnZ2QDa2toA2NjYANjY2ADW1tYA2NjYANra2gDZ2dkA2dnZANfX1wDa2toA19fXANbW1gDX19cA2dnZANnZ2QDb29sA1tbWANfX1wDW1tYA2traAN7e3gDb29sA1tbWANjY2ADX19cA1tbWANbW1gDW1tYA2traAN3d3QDX19cA19fXANzc3ADa2toA2traANfX1wDa2toA19fXANnZ2QDa2toA2dnZANjY2ADX19cA2dnZAdfX1wPa2toA19fXANvb2zfb29vO2tra/9fX1/rb29v82dnZ/Nzc3P3Y2Nj/2tra/9XV1f/Z2dn/2NjY/9nZ2f/b29v/2tra/9nZ2f/W1tb/2tra/9XV1f/b29v/29vb/9fX1//Y2Nj/3t7e/9XV1f/a2tr/2NjY/9nZ2f/Z2dn/19fX/9XV1f/S0tL/19fX/9fX1/7Z2dn929vb/9jY2P/Z2dnE2dnZJtnZ2QDZ2dkC2dnZANfX1wDW1tYA2dnZANfX1wDY2NgA1tbWANjY2ADW1tYA2NjYANzc3ADU1NQA19fXANvb2wDX19cA2traANnZ2QDW1tYA2dnZANra2gDX19cA2traANjY2ADV1dUA1tbWANnZ2QDb29sA29vbANnZ2QDa2toA29vbANvb2wDZ2dkA1tbWANzc3ADY2NgA2dnZANfX1wDd3d0A1tbWANfX1wDa2toA29vbANbW1gDX19cA2dnZANnZ2QDZ2dkA19fXANXV1QDc3NwC2dnZANvb2wDY2NhE29vbsdnZ2frY2Nj/29vb+9bW1v/b29v/19fX/9bW1v/Y2Nj/2tra/9ra2v/a2tr/3d3d/9ra2v/Z2dn/29vb/9ra2v/a2tr/19fX/9jY2P/X19f/2tra/9vb2//Z2dn/19fX/9vb2//Z2dn/2NjY/9ra2v/Z2dn/2dnZ/9zc3P/X19f/2tra/9nZ2f/b29v/2dnZ/dra2vvX19f/2NjY6NjY2BXa2toA2dnZA9nZ2QDZ2dkA19fXANra2gDc3NwA2dnZANnZ2QDa2toA2NjYANnZ2QDX19cA2NjYANnZ2QDZ2dkA1tbWANra2gDc3NwA29vbANnZ2QDa2toA29vbANjY2ADc3NwA2traANnZ2QDe3t4A2traANzc3ADd3d0A2traANjY2ADY2NgA2NjYANzc3ADZ2dkA2NjYANvb2wDb29sA19fXANra2gDY2NgA2NjYANzc3ADa2toA2NjYANvb2wDZ2dkB19fXAtnZ2QXZ2dkA2traDtjY2JLY2Nj/3Nzc/9jY2P/c3Nz92NjY/9jY2P/Z2dn/2dnZ/9vb2//b29v/19fX/9ra2v/X19f/19fX/9vb2//c3Nz/2dnZ/9vb2//a2tr/1dXV/9vb2//Z2dn/29vb/9vb2//X19f/2tra/9jY2P/b29v/1tbW/9ra2v/X19f/2dnZ/9ra2v/a2tr/2tra/9zc3P/Z2dn/29vb/93d3f/d3d372dnZ/9nZ2crZ2dkR29vbANjY2APY2NgA29vbANzc3ADc3NwA2traANjY2ADe3t4A19fXANnZ2QDc3NwA2traANnZ2QDY2NgA2dnZANvb2wDb29sA2dnZANfX1wDZ2dkA2NjYANnZ2QDX19cA2NjYANjY2ADc3NwA2NjYANjY2ADb29sA19fXANra2gDa2toA2NjYANnZ2QDZ2dkA2NjYANra2gDa2toA29vbANzc3ADc3NwA2dnZANzc3ADa2toA2dnZANnZ2QPa2toA3NzcAN3d3QDb29sm19fXydnZ2f/Z2dn819fX/Nvb2/7b29v/09PT/9nZ2f/Z2dn/2dnZ/9vb2//e3t7/29vb/93d3f/b29v/3d3d/9nZ2f/Y2Nj/19fX/9nZ2f/f39//3Nzc/9vb2//c3Nz/3Nzc/9fX1//a2tr/2NjY/9nZ2f/Z2dn/29vb/9ra2v/d3d3/2dnZ/9nZ2f/X19f/3Nzc/9vb2//Y2Nj/2dnZ/9ra2v/a2tr/2dnZ/NjY2P/Z2dnK29vbEdvb2wDa2toD3NzcANra2gDb29sA2traANjY2ADX19cA29vbANjY2ADc3NwA2traANnZ2QDZ2dkA29vbAN3d3QDc3NwA29vbAN3d3QDY2NgA3d3dANzc3ADb29sA3d3dAN3d3QDb29sA2traANra2gDc3NwA29vbANvb2wDa2toA2NjYANvb2wDd3d0A2traANnZ2QDd3d0A3NzcANra2gDb29sA2NjYANnZ2QDa2toB3NzcAtvb2wDc3NwD2traOtzc3IrW1tbw3Nzc/93d3fve3t7/2NjY/9vb2//Y2Nj/2NjY/93d3f/Y2Nj/19fX/9zc3P/c3Nz/29vb/93d3f/e3t7/29vb/93d3f/c3Nz/2tra/9ra2v/a2tr/2tra/9ra2v/c3Nz/3Nzc/9zc3P/b29v/2NjY/97e3v/d3d3/3Nzc/97e3v/c3Nz/3Nzc/9nZ2f/a2tr/3d3d/9zc3P/e3t7/2tra/9ra2v/c3Nz/2tra/9zc3Pva2tr/2traztnZ2THe3t4A39/fBN3d3QDb29sA3NzcAN3d3QDY2NgA3NzcANzc3ADd3d0A19fXANzc3ADZ2dkA3t7eANzc3ADa2toA29vbANvb2wDe3t4A3t7eAN7e3gDf398A3d3dANra2gDe3t4A2traAN7e3gDd3d0A2traANjY2ADc3NwA2traANvb2wDe3t4A2traANvb2wDe3t4A3t7eANvb2wDa2toA3t7eAdnZ2QTc3NwA3NzcAN7e3lnc3NzS3Nzc/9vb2//Y2Nj/3Nzc/dvb2//a2tr/2tra/97e3v/b29v/4eHh/9vb2//b29v/3Nzc/93d3f/b29v/3Nzc/9jY2P/d3d3/29vb/97e3v/a2tr/2tra/9ra2v/b29v/2tra/9vb2//a2tr/29vb/9nZ2f/b29v/3Nzc/9zc3P/d3d3/3t7e/9vb2//e3t7/3Nzc/9zc3P/f39//29vb/9nZ2f/b29v/29vb/9vb2//b29v/29vb/9vb2//b29v82tra/9nZ2e7b29s12traANjY2APb29sA2traANfX1wDb29sA2traANzc3ADd3d0A2traANra2gDb29sA2traANzc3ADb29sA29vbAN/f3wDa2toA3d3dAN3d3QDc3NwA29vbANnZ2QDe3t4A3NzcANzc3ADZ2dkA3d3dANzc3ADg4OAA3d3dANvb2wDg4OAA3t7eAN3d3QDc3NwA39/fAN3d3QDa2toD2dnZANzc3ADb29sa3t7ep9jY2P/Y2Nj/3Nzc/t3d3fvY2Nj+2NjY/97e3v/a2tr/39/f/9vb2//Z2dn/29vb/9zc3P/Z2dn/4eHh/9vb2//e3t7/29vb/9vb2//e3t7/3d3d/9fX1//d3d3/2tra/93d3f/d3d3/3d3d/+Dg4P/b29v/3d3d/9zc3P/a2tr/19fX/9zc3P/f39//2dnZ/9vb2//d3d3/29vb/9vb2//c3Nz/2tra/9zc3P/d3d3/3t7e/9vb2//d3d3/29vb/93d3f/e3t7/2dnZ/OLi4v/d3d3u2NjYNdzc3ADb29sD3NzcANvb2wDb29sA29vbANvb2wDf398A3NzcANvb2wDa2toA3d3dANra2gDd3d0A3d3dAN/f3wDe3t4A3NzcANvb2wDf398A2dnZAN3d3QDa2toA3NzcAN7e3gDa2toA3d3dANjY2ADc3NwA29vbAN7e3gDd3d0A3t7eANvb2wDd3d0A3t7eAN3d3QPd3d0A29vbBtzc3GHc3Nzl3d3d/+Hh4fzb29v95OTk/9zc3P/e3t7/3t7e/97e3v/b29v/29vb/9ra2v/a2tr/3t7e/93d3f/a2tr/3d3d/9vb2//b29v/29vb/9zc3P/c3Nz/29vb/9zc3P/d3d3/29vb/97e3v/f39//3t7e/9nZ2f/a2tr/3Nzc/9/f3//f39//3t7e/93d3f/b29v/2tra/9zc3P/c3Nz/39/f/93d3f/c3Nz/29vb/9vb2//d3d3/29vb/9nZ2f/a2tr/2tra/93d3f/b29v/3d3d/+Hh4f3e3t7/3d3d7tzc3CHc3NwA29vbAtvb2wDc3NwA3t7eAN3d3QDc3NwA2dnZAN3d3QDb29sA3t7eANzc3ADd3d0A3d3dAN7e3gDd3d0A39/fANzc3ADb29sA3NzcANzc3ADb29sA3d3dAN/f3wDc3NwA3NzcAN/f3wDd3d0A29vbAN7e3gDd3d0A3d3dANvb2wDd3d0A3t7eBN7e3gDb29tH3d3d1Nvb2//a2tr/3d3d/OHh4f/f39//4ODg/93d3f/e3t7/4eHh/93d3f/c3Nz/3t7e/97e3v/f39//29vb/9/f3//g4OD/29vb/93d3f/a2tr/2tra/93d3f/e3t7/3d3d/+Dg4P/c3Nz/29vb/93d3f/b29v/39/f/97e3v/e3t7/3t7e/9ra2v/f39//3Nzc/97e3v/c3Nz/3Nzc/93d3f/c3Nz/3d3d/97e3v/e3t7/2tra/9/f3//c3Nz/3Nzc/9nZ2f/c3Nz/3d3d/9ra2v/e3t7/3t7e/9zc3P/d3d383d3d/9/f38vf398R4eHhAtvb2wLh4eEA3t7eAN7e3gDg4OAA4uLiAN7e3gDc3NwA3t7eANvb2wDe3t4A4eHhAN7e3gDj4+MA3t7eAN7e3gDd3d0A3t7eAN7e3gDd3d0A3t7eAN7e3gDd3d0A29vbANzc3ADc3NwA39/fANvb2wDc3NwA39/fAODg4AHc3NwD3NzcAN3d3WXe3t7/3Nzc/9vb2/zg4OD+4uLi/9/f3//c3Nz/3d3d/97e3v/g4OD/3t7e/9vb2//h4eH/3t7e/9vb2//d3d3/4ODg/+Dg4P/c3Nz/3t7e/97e3v/g4OD/4+Pj/93d3f/f39//39/f/9vb2//a2tr/3d3d/93d3f/d3d3/4ODg/9/f3//a2tr/3Nzc/9zc3P/d3d3/3t7e/97e3v/a2tr/4ODg/93d3f/e3t7/3t7e/9ra2v/f39//3t7e/93d3f/d3d3/4ODg/9vb2//d3d3/39/f/9vb2//d3d3/4eHh/9nZ2f/c3Nz/3d3d+97e3v/d3d2s39/fAN/f3wLd3d0B3d3dAN7e3gDg4OAA39/fAN/f3wDd3d0A3d3dANra2gDe3t4A3t7eAN7e3gDd3d0A39/fAN3d3QDe3t4A3d3dAN7e3gDa2toA4ODgAN7e3gDh4eEA4eHhAN7e3gDc3NwA3d3dAN3d3QDf398A3NzcA93d3QDb29sA3d3dgN3d3f/g4OD93d3d/N/f3//f39//4uLi/+Dg4P/f39//29vb/9/f3//d3d3/39/f/9zc3P/f39//29vb/+Hh4f/h4eH/4eHh/9/f3//a2tr/39/f/97e3v/d3d3/3d3d/97e3v/d3d3/3Nzc/93d3f/e3t7/39/f/97e3v/d3d3/29vb/93d3f/e3t7/4uLi/9/f3//g4OD/39/f/+Dg4P/c3Nz/39/f/+Dg4P/d3d3/39/f/97e3v/g4OD/3t7e/9/f3//e3t7/3t7e/9/f3//d3d3/39/f/9/f3//k5OT/4ODg/+Dg4P/e3t7/39/f/97e3vvb29v/29vbmuDg4ADd3d0D29vbAN/f3wDe3t4A3d3dAN3d3QDe3t4A3NzcAODg4ADd3d0A4ODgAN/f3wDe3t4A3t7eAN/f3wDd3d0A3t7eAN3d3QDf398A4eHhAN3d3QDe3t4A3NzcAN7e3gDi4uIA39/fAOHh4QDe3t4D4uLiAN/f3w7a2tqd3Nzc/9/f3/zd3d3+4ODg/97e3v/g4OD/4uLi/93d3f/e3t7/3t7e/97e3v/b29v/29vb/+Hh4f/c3Nz/4eHh/+Dg4P/j4+P/4ODg/97e3v/g4OD/39/f/9/f3//d3d3/4ODg/+Dg4P/d3d3/4ODg/+Dg4P/i4uL/3t7e/+Dg4P/d3d3/3Nzc/+Hh4f/d3d3/3t7e/97e3v/f39//39/f/9/f3//h4eH/39/f/9/f3//d3d3/39/f/9zc3P/f39//4eHh/9/f3//e3t7/4uLi/+Li4v/g4OD/3t7e/+Hh4f/f39//3Nzc/9/f3//f39//3t7e/9zc3P/f39/63t7e/+Dg4IDd3d0A4ODgBODg4ADi4uIA3d3dAN/f3wDf398A2dnZAN/f3wDe3t4A5OTkANzc3ADe3t4A39/fAODg4ADl5eUA39/fAN3d3QDe3t4A3t7eAN3d3QDg4OAA4+PjAODg4ADc3NwA4ODgAd/f3wLi4uIA4ODgR93d3dnb29v/4ODg+9/f3//d3d3/4uLi/+Pj4//e3t7/4+Pj/9/f3//f39//4ODg/97e3v/f39//4eHh/+Pj4//f39//3d3d/9/f3//f39//39/f/9/f3//h4eH/3d3d/97e3v/e3t7/39/f/+Dg4P/f39//3d3d/97e3v/i4uL/4eHh/9zc3P/f39//3t7e/93d3f/d3d3/3d3d/+Hh4f/g4OD/39/f/93d3f/j4+P/4ODg/93d3f/g4OD/4uLi/+Li4v/g4OD/3t7e/+Dg4P/g4OD/4uLi/9/f3//h4eH/4uLi/+Li4v/f39//39/f/9zc3P/i4uL/4uLi/+Hh4f/c3Nz+29vb+97e3v7h4eFD39/fAOHh4QPj4+MA4+PjAODg4ADf398A4ODgAN7e3gDd3d0A4uLiAOHh4QDf398A3t7eAN7e3gDf398A39/fAODg4ADc3NwA4uLiAODg4ADh4eEA4+PjAOHh4QDg4OAD3d3dAODg4ADf39+P4eHh/9zc3P/c3Nz84ODg/+Dg4P/g4OD/4eHh/+Hh4f/i4uL/3t7e/97e3v/e3t7/4ODg/+Hh4f/f39//3t7e/+Dg4P/i4uL/4ODg/+Hh4f/f39//4uLi/97e3v/d3d3/4ODg/+Hh4f/e3t7/3d3d/9/f3//i4uL/4+Pj/+Xl5f/g4OD/4ODg/97e3v/h4eH/39/f/+Dg4P/f39//3t7e/93d3f/g4OD/4ODg/+Hh4f/g4OD/4eHh/+Dg4P/g4OD/3d3d/+Li4v/g4OD/4eHh/93d3f/f39//4eHh/+Li4v/g4OD/4ODg/93d3f/f39//4ODg/+Dg4P/e3t7/39/f/97e3v/j4+P/4ODg/eHh4f/i4uLc4+PjD9/f3wLd3d0B4ODgAN/f3wDh4eEA4eHhAOLi4gDe3t4A4eHhAOLi4gDl5eUA3d3dAN7e3gDi4uIA3t7eANzc3ADd3d0A3NzcAOHh4QDl5eUA5OTkAeLi4gTf398A4ODgE93d3bjh4eH/4eHh/d7e3v3f39//4ODg/97e3v/l5eX/39/f/+Hh4f/h4eH/4uLi/97e3v/e3t7/4ODg/+Dg4P/e3t7/4eHh/97e3v/k5OT/4eHh/+Hh4f/h4eH/3Nzc/+Hh4f/b29v/3d3d/+Dg4P/b29v/4+Pj/9zc3P/d3d3/4uLi/+Hh4f/f39//4uLi/+Hh4f/j4+P/3t7e/+Li4v/i4uL/39/f/9/f3//e3t7/4eHh/9/f3//j4+P/4+Pj/9/f3//h4eH/4uLi/+Hh4f/f39//3t7e/97e3v/e3t7/3t7e/93d3f/j4+P/4ODg/+Tk5P/h4eH/4eHh/+Dg4P/i4uL/4ODg/+Li4v/g4OD/5ubm/+Xl5fvk5OT/4eHhgOLi4gDf398E4eHhAN3d3QDh4eEA4+PjAODg4ADh4eEA4ODgAN/f3wDf398A3NzcAOHh4QDe3t4A4ODgAOLi4gDi4uIA4ODgAOTk5ADh4eEC4eHhAN7e3gDf39874eHh2uDg4P/j4+P74ODg/+Dg4P/h4eH/4eHh/+Hh4f/l5eX/39/f/9/f3//f39//5OTk/+Dg4P/d3d3/39/f/+Li4v/g4OD/3t7e/97e3v/d3d3/4ODg/9/f3//i4uL/4ODg/+Li4v/h4eH/39/f/+Li4v/i4uL/4ODg/+Hh4f/n5+f/5+fn/+Pj4//j4+P/4eHh/97e3v/g4OD/3Nzc/+Pj4//j4+P/4eHh/+Hh4f/j4+P/6Ojo/+Hh4f/f39//4ODg/+Hh4f/k5OT/4eHh/+Hh4f/h4eH/4ODg/97e3v/h4eH/5OTk/+Li4v/i4uL/4uLi/9/f3//f39//39/f/9/f3//i4uL/4uLi/+Pj4//f39//4ODg/+Li4v7h4eH94ODg6+Dg4Bjg4OAB4eHhAuXl5QDd3d0A4ODgAODg4ADf398A4eHhAN7e3gDh4eEA5OTkAOTk5ADi4uIA4ODgAOXl5QDi4uIA5eXlAOXl5QTh4eEA4+PjD+Hh4ZLf39/64ODg/+Hh4fzg4OD/4eHh/+Li4v/f39//4uLi/+Pj4//i4uL/4ODg/9/f3//i4uL/4ODg/+Pj4//g4OD/4ODg/+Hh4f/e3t7/4ODg/+Tk5P/k5OT/4+Pj/+Hh4f/e3t7/4ODg/+Li4v/g4OD/29vb/+Pj4//h4eH/5OTk/+Tk5P/i4uL/4uLi/+Li4v/g4OD/4uLi/+Xl5f/h4eH/39/f/+Tk5P/j4+P/39/f/+Hh4f/i4uL/4ODg/+Hh4f/i4uL/3t7e/9/f3//h4eH/4uLi/97e3v/g4OD/3d3d/93d3f/g4OD/4eHh/+Pj4//l5eX/4eHh/+Dg4P/g4OD/4eHh/+Tk5P/i4uL/5OTk/+Hh4f/h4eH/4+Pj/+Li4v/g4OD84uLi/+Li4qDi4uIA4uLiA+Hh4QDi4uIA4eHhAOHh4QDh4eEA5OTkAODg4ADl5eUA3t7eAOLi4gDi4uIA4ODgAOLi4gDk5OQA4uLiBOHh4QDf39824eHh2d7e3v/h4eH/4uLi/eHh4f/f39//4ODg/+Tk5P/k5OT/5OTk/+Pj4//l5eX/39/f/+Hh4f/l5eX/4+Pj/+Tk5P/h4eH/4ODg/+Pj4//j4+P/4+Pj/+Xl5f/h4eH/39/f/+Pj4//g4OD/39/f/+Xl5f/g4OD/4uLi/+Hh4f/f39//4+Pj/+fn5//g4OD/5OTk/+Tk5P/g4OD/5OTk/+Li4v/f39//5ubm/+Li4v/i4uL/4eHh/+Tk5P/h4eH/4ODg/+Tk5P/i4uL/4eHh/+Hh4f/k5OT/4uLi/+Hh4f/f39//4ODg/+Li4v/n5+f/39/f/+Hh4f/g4OD/4eHh/+Li4v/h4eH/4+Pj/9/f3//f39//4+Pj/+Hh4f/m5ub/5eXl/+Li4v/h4eH+5ubm/uXl5fTj4+MX4eHhAOHh4QHl5eUA4eHhAODg4ADj4+MA5OTkAN7e3gDk5OQA3t7eAOPj4wDg4OAA4+PjAOLi4gDk5OQD4eHhAOTk5GLf39/y4+Pj/9/f3/vl5eX/39/f/+Hh4f/l5eX/4uLi/+Tk5P/h4eH/4+Pj/+Hh4f/g4OD/4eHh/+Dg4P/h4eH/4uLi/+Li4v/l5eX/4uLi/+Li4v/j4+P/4+Pj/+Li4v/i4uL/4eHh/+Tk5P/g4OD/5OTk/+Li4v/f39//4uLi/+Pj4//l5eX/5eXl/+fn5//f39//4uLi/+Hh4f/k5OT/4+Pj/+Tk5P/k5OT/5eXl/+Li4v/h4eH/4+Pj/+fn5//h4eH/4+Pj/+Dg4P/h4eH/4ODg/+Hh4f/l5eX/4+Pj/+Dg4P/f39//4eHh/+Tk5P/i4uL/4+Pj/9/f3//f39//5eXl/+Pj4//m5ub/5ubm/+Hh4f/h4eH/4eHh/+Pj4//j4+P/4+Pj/+Hh4f/h4eH/4uLi/OLi4v/f39+A5eXlAODg4APf398A4+PjAOTk5ADq6uoA4ODgAOTk5ADg4OAA5OTkAOXl5QDj4+MA5OTkAeXl5QPk5OQA5eXlZ+Li4v/i4uL/5OTk/OXl5f/k5OT/5OTk/+Li4v/l5eX/3t7e/+bm5v/n5+f/5OTk/+Dg4P/k5OT/4eHh/+Pj4//i4uL/4+Pj/9/f3//j4+P/4ODg/+Tk5P/l5eX/4+Pj/+Tk5P/j4+P/4+Pj/+Dg4P/i4uL/5eXl/+Xl5f/g4OD/5OTk/+Dg4P/k5OT/4+Pj/+Tk5P/i4uL/5ubm/+Dg4P/g4OD/4uLi/+Li4v/j4+P/4+Pj/+Pj4//j4+P/5ubm/+Tk5P/k5OT/4uLi/+Li4v/k5OT/4+Pj/+Hh4f/h4eH/4+Pj/+Li4v/g4OD/5ubm/+Pj4//h4eH/4uLi/+Pj4//j4+P/4uLi/+Pj4//m5ub/5OTk/+Li4v/g4OD/4+Pj/+fn5//j4+P/4uLi/+Li4v/j4+P/5eXl/t/f3//j4+Po4uLiDN7e3gHh4eEB5OTkAOfn5wDj4+MA6OjoAOLi4gDi4uIA4+PjAOXl5QDk5OQB5eXlA+Pj4wDi4uKY4+Pj/+Pj4/zi4uL+5OTk/+Li4v/e3t7/5ubm/+Hh4f/j4+P/4uLi/+Li4v/l5eX/5ubm/+Pj4//k5OT/4+Pj/+Li4v/l5eX/5eXl/+bm5v/k5OT/5eXl/+bm5v/j4+P/5ubm/+Li4v/g4OD/4eHh/+jo6P/j4+P/4ODg/+Xl5f/l5eX/4eHh/+fn5//n5+f/4+Pj/+Li4v/h4eH/5OTk/+Hh4f/k5OT/4eHh/+Pj4//g4OD/5OTk/+Xl5f/o6Oj/5ubm/+Pj4//i4uL/4ODg/+Hh4f/k5OT/5OTk/+Xl5f/h4eH/39/f/+Pj4//k5OT/5OTk/+Tk5P/k5OT/5+fn/+Xl5f/j4+P/4uLi/+Xl5f/i4uL/39/f/+Pj4//k5OT/5+fn/+bm5v/i4uL/4eHh/+Li4v/k5OT/5OTk/+Li4vzi4uL/5ubmW+Hh4QDi4uIE6enpAObm5gDh4eEA4+PjAObm5gDn5+cA5OTkAOfn5wHk5OQC6OjoAObm5prj4+P/4+Pj/OTk5P/n5+f/5ubm/+bm5v/l5eX/5eXl/+bm5v/m5ub/5+fn/+jo6P/o6Oj/4+Pj/+fn5//n5+f/5OTk/+Xl5f/n5+f/5+fn/+Xl5f/m5ub/6Ojo/+bm5v/p6en/5OTk/+Tk5P/k5OT/5ubm/+Tk5P/m5ub/5ubm/+jo6P/n5+f/5eXl/+vr6//n5+f/5ubm/+Xl5f/o6Oj/5eXl/+jo6P/n5+f/4eHh/+Pj4//k5OT/5+fn/+Tk5P/q6ur/5OTk/+bm5v/n5+f/5ubm/+fn5//n5+f/5ubm/+np6f/k5OT/5+fn/+fn5//r6+v/5+fn/+bm5v/i4uL/6Ojo/+Tk5P/n5+f/5+fn/+fn5//j4+P/4eHh/+fn5//n5+f/5ubm/+Li4v/k5OT/4uLi/+Pj4//k5OT/5+fn/+bm5vzn5+f/5eXltuXl5QDm5uYC6enpAOjo6ADn5+cA6urqAOvr6wDr6+sB6+vrA+np6QTt7e0A6+vrmufn5//p6en66urq/+jo6P/p6en/6urq/+jo6P/s7Oz/7Ozs/+Xl5f/s7Oz/7e3t/+vr6//p6en/6+vr/+fn5//m5ub/6Ojo/+np6f/o6Oj/7Ozs/+jo6P/t7e3/6enp/+rq6v/r6+v/5+fn/+jo6P/r6+v/5+fn/+jo6P/q6ur/6urq/+np6f/s7Oz/6urq/+np6f/q6ur/7Ozs/+bm5v/n5+f/6urq/+jo6P/n5+f/7Ozs/+vr6//r6+v/6+vr/+7u7v/p6en/6enp/+np6f/r6+v/6+vr/+vr6//p6en/6urq/+rq6v/n5+f/7e3t/+zs7P/s7Oz/6+vr/+vr6//n5+f/6Ojo/+rq6v/r6+v/6Ojo/+np6f/s7Oz/6enp/+vr6//t7e3/6Ojo/+fn5//n5+f/6Ojo/+vr6//n5+f/6urq/+np6f7q6ur/5ubm7unp6RTt7e0A7+/vAenp6QDr6+sA7+/vAOvr6wDs7OwA7+/vAPLy8gDu7u5/8PDw/+3t7frt7e3/6+vr//Dw8P/s7Oz/6+vr/+3t7f/s7Oz/7u7u//Hx8f/t7e3/7Ozs/+/v7//u7u7/7e3t/+zs7P/p6en/7Ozs/+7u7v/v7+//7e3t//Dw8P/y8vL/8vLy/+zs7P/x8fH/7Ozs/+jo6P/q6ur/8fHx/+3t7f/q6ur/8vLy/+rq6v/x8fH/8fHx/+/v7//w8PD/7e3t/+/v7//u7u7/8PDw/+7u7v/u7u7/8vLy/+/v7//u7u7/9PT0//Dw8P/t7e3/7+/v/+3t7f/s7Oz/7e3t/+zs7P/t7e3/8PDw/+vr6//t7e3/9PT0/+7u7v/v7+//7e3t/+3t7f/x8fH/7u7u/+7u7v/t7e3/7+/v/+zs7P/v7+//8/Pz//Ly8v/v7+//7e3t/+7u7v/s7Oz/7e3t/+3t7f/t7e3/6+vr/+7u7v/t7e398PDw/vDw8Dvw8PAA8PDwA/Dw8ADv7+8A8vLyAvPz8wDz8/M19fX1y/T09Mzw8PD+8vLy/fX19f/z8/P/9fX1//Ly8v/x8fH/7+/v//Pz8//t7e3/9vb2//X19f/y8vL/9PT0//Ly8v/w8PD/7+/v//Hx8f/09PT/8vLy//Hx8f/w8PD/8vLy//b29v/z8/P/9PT0//Ly8v/z8/P/8fHx//Ly8v/u7u7/8vLy//Pz8//y8vL/8/Pz//Ly8v/39/f/8vLy//Hx8f/z8/P/8PDw//Hx8f/w8PD/8fHx//Dw8P/y8vL/7+/v//Hx8f/39/f/8vLy//Hx8f/w8PD/8fHx//Hx8f/y8vL/8PDw//Ly8v/w8PD/8fHx//Ly8v/09PT/9vb2//Ly8v/w8PD/8fHx//Ly8v/w8PD/9fX1//Pz8//z8/P/7u7u//Ly8v/y8vL/9fX1//Pz8//y8vL/9fX1//Hx8f/u7u7/8vLy//Pz8//y8vL/8fHx/+/v7//19fX78fHx//Ly8nTv7+8A8/PzBPHx8QDu7u4A8/PzAvLy8gDu7u418/Pzy+/v78zw8PD/8vLy/e/v7/7x8fH/7+/v//Ly8v/w8PD/8PDw//Ly8v/x8fH/9PT0//X19f/w8PD/8/Pz/+3t7f/09PT/7u7u/+/v7//29vb/8vLy//Pz8//w8PD/7+/v//b29v/29vb/9PT0/+/v7//09PT/8fHx//b29v/x8fH/7+/v//Ly8v/y8vL/7+/v//X19f/19fX/8fHx/+7u7v/u7u7/8fHx/+7u7v/09PT/9PT0//T09P/19fX/8/Pz//Ly8v/39/f/9PT0//Ly8v/u7u7/8fHx//Hx8f/y8vL/7+/v//Dw8P/u7u7/7u7u//T09P/19fX/9fX1//Hx8f/w8PD/8PDw//Pz8//z8/P/8vLy//Dw8P/x8fH/8fHx//Ly8v/y8vL/8/Pz//Pz8//z8/P/8vLy//Ly8v/v7+//7+/v/+7u7v/x8fH/7+/v//T09P/y8vL79PT0//b29nTx8fEA7u7uBO7u7gDy8vIA7e3tAPDw8ADs7OwA8PDwAPHx8QDv7+9w7u7u/+/v7/ru7u7/7u7u/+7u7v/r6+v/7Ozs/+/v7//u7u7/7u7u//Hx8f/w8PD/7+/v/+/v7//q6ur/7Ozs//Dw8P/w8PD/6urq/+vr6//w8PD/7+/v//Dw8P/x8fH/7e3t//Dw8P/u7u7/6urq//Hx8f/t7e3/8PDw/+/v7//s7Oz/7e3t/+zs7P/x8fH/7u7u/+zs7P/r6+v/7e3t/+3t7f/u7u7/7Ozs/+/v7//t7e3/7u7u/+3t7f/v7+//8/Pz/+/v7//w8PD/7u7u/+/v7//u7u7/7Ozs/+3t7f/q6ur/7u7u/+3t7f/t7e3/8PDw/+3t7f/v7+//7u7u/+zs7P/s7Oz/7e3t/+3t7f/w8PD/7u7u/+/v7//s7Oz/7u7u//Hx8f/w8PD/7Ozs/+7u7v/w8PD/7e3t/+3t7f/u7u7/7u7u/+3t7f/t7e396+vr/vHx8Tvw8PAA7e3tA+7u7gDu7u4A7OzsAOnp6QDr6+sB6+vrA+jo6ATt7e0A7Ozsmuzs7P/r6+v85eXl/unp6f/l5eX/6enp/+rq6v/p6en/5+fn/+np6f/p6en/7Ozs/+jo6P/s7Oz/7e3t/+bm5v/o6Oj/6+vr/+jo6P/r6+v/6enp/+vr6//p6en/7u7u/+3t7f/m5ub/6Ojo/+rq6v/p6en/6Ojo/+vr6//o6Oj/6urq/+vr6//o6Oj/7Ozs/+zs7P/q6ur/5+fn/+rq6v/p6en/6enp/+rq6v/q6ur/7Ozs/+Xl5f/p6en/7Ozs/+7u7v/q6ur/6Ojo/+vr6//r6+v/5ubm/+fn5//s7Oz/6enp/+np6f/p6en/5+fn/+/v7//r6+v/6enp/+fn5//l5eX/6enp/+jo6P/o6Oj/6urq/+jo6P/p6en/6urq/+rq6v/t7e3/5ubm/+bm5v/q6ur/6enp/+fn5//p6en/6enp/+rq6v7p6en/6Ojo7urq6hTt7e0A6urqAejo6ADu7u4A5eXlAOfn5wDk5OQA4+PjAOfn5wHl5eUC5+fnAOjo6Jjn5+f/5ubm/OTk5P3j4+P/5+fn/+bm5v/h4eH/5eXl/+fn5//n5+f/6urq/+fn5//l5eX/5eXl/+Tk5P/m5ub/5eXl/+fn5//h4eH/6Ojo/+Tk5P/j4+P/5+fn/+vr6//l5eX/5ubm/+jo6P/j4+P/5eXl/+np6f/m5ub/5OTk/+Tk5P/m5ub/5eXl/+np6f/n5+f/5OTk/+Pj4//m5ub/5OTk/+Xl5f/m5ub/5eXl/+np6f/n5+f/5ubm/+np6f/q6ur/5eXl/+Xl5f/l5eX/4+Pj/+Li4v/j4+P/5OTk/+Pj4//o6Oj/5OTk/+bm5v/q6ur/6enp/+Pj4//n5+f/5ubm/+bm5v/m5ub/5ubm/+Hh4f/l5eX/5+fn/+Pj4//o6Oj/6Ojo/+Pj4//l5eX/5ubm/+bm5v/l5eX/5eXl/+Dg4Pzl5eX/5eXltuTk5ADo6OgC6enpAOTk5ADn5+cA4eHhAOHh4QDi4uIA4+PjAOPj4wDk5OQB6OjoA+fn5wDj4+Nn4eHh/+Li4v/k5OT86Ojo/+Li4v/h4eH/4uLi/+Hh4f/h4eH/5OTk/+Xl5f/j4+P/5+fn/+Tk5P/i4uL/4+Pj/+Dg4P/j4+P/4+Pj/+Tk5P/l5eX/5eXl/+Pj4//m5ub/4uLi/+Pj4//m5ub/5eXl/+Tk5P/l5eX/39/f/+Tk5P/j4+P/5OTk/+Pj4//k5OT/5ubm/+Li4v/k5OT/5ubm/+Li4v/k5OT/4uLi/+Pj4//k5OT/5OTk/+Hh4f/j4+P/5OTk/+Pj4//j4+P/5eXl/+Hh4f/l5eX/5OTk/+Pj4//n5+f/4+Pj/+Xl5f/m5ub/6enp/+Pj4//k5OT/5eXl/+Tk5P/l5eX/4+Pj/+Pj4//n5+f/4uLi/+Li4v/i4uL/5ubm/+np6f/j4+P/5eXl/+Hh4f/g4OD/39/f/+Pj4/zg4OD/5+fnW+fn5wDh4eEE5eXlAOfn5wDk5OQA4+PjAN/f3wDi4uIA4eHhAOPj4wDh4eEA5eXlAObm5gPl5eUA39/fR+Tk5O7j4+P/5eXl++Pj4//h4eH/5OTk/+Hh4f/j4+P/5+fn/+Hh4f/i4uL/5ubm/97e3v/k5OT/4ODg/+Hh4f/h4eH/6enp/+Pj4//e3t7/4+Pj/+Pj4//j4+P/5eXl/+Li4v/g4OD/4ODg/+Pj4//g4OD/4+Pj/+Li4v/k5OT/5OTk/+Li4v/k5OT/6Ojo/+Xl5f/g4OD/4uLi/+Li4v/k5OT/4uLi/+Xl5f/j4+P/5OTk/+Hh4f/j4+P/6Ojo/+Li4v/h4eH/4ODg/+Li4v/j4+P/4+Pj/+Dg4P/j4+P/3t7e/+Tk5P/i4uL/5+fn/+fn5//j4+P/5OTk/+Hh4f/i4uL/5OTk/+Li4v/k5OT/3t7e/+bm5v/j4+P/4+Pj/+jo6P/k5OT/4eHh/+Pj4//i4uL/4eHh/uXl5f7i4uLo4eHhDOXl5QHm5uYB5eXlAOnp6QDj4+MA3NzcAN/f3wDi4uIA4uLiAOHh4QDj4+MA4eHhAOTk5ADh4eEE4uLiAOHh4THi4uLO4+Pj/+Dg4P7k5OT94ODg/+Tk5P/j4+P/4uLi/+Pj4//k5OT/4eHh/+Xl5f/g4OD/4uLi/+Xl5f/h4eH/3t7e/+Xl5f/k5OT/5eXl/+Xl5f/j4+P/6enp/+Xl5f/i4uL/4ODg/+Hh4f/k5OT/4eHh/+Dg4P/g4OD/5OTk/+Tk5P/k5OT/5eXl/+Li4v/h4eH/4eHh/97e3v/j4+P/4+Pj/+Tk5P/f39//39/f/9/f3//i4uL/4+Pj/+Xl5f/i4uL/5ubm/+Li4v/i4uL/4uLi/+Xl5f/i4uL/5OTk/+Xl5f/j4+P/4eHh/+Xl5f/k5OT/4eHh/+Hh4f/m5ub/5OTk/+Li4v/l5eX/4eHh/+Li4v/g4OD/4eHh/+Pj4//l5eX/5OTk/+Li4v/l5eX/5OTk/OHh4f/k5OSA4+PjAOLi4gPk5OQA4uLiAODg4ADm5uYA5eXlAOTk5ADi4uIA4ODgAOTk5ADl5eUA4+PjAOXl5QDi4uIA4+PjBOXl5QDi4uIO4ODgkuTk5Pri4uL/4ODg++Hh4f/l5eX/4ODg/+Pj4//d3d3/5OTk/+Pj4//i4uL/39/f/+Hh4f/i4uL/4uLi/+Dg4P/g4OD/4uLi/+Li4v/j4+P/5eXl/+Pj4//i4uL/4+Pj/+Pj4//k5OT/4+Pj/+Xl5f/g4OD/4ODg/+Hh4f/g4OD/4uLi/+Xl5f/m5ub/4eHh/+Li4v/j4+P/3d3d/9/f3//e3t7/4+Pj/+Hh4f/g4OD/4eHh/+Li4v/l5eX/39/f/+Dg4P/g4OD/5OTk/+Tk5P/i4uL/4uLi/+Hh4f/j4+P/4eHh/+Li4v/k5OT/4eHh/97e3v/h4eH/5+fn/+Dg4P/j4+P/39/f/+Xl5f/l5eX/3Nzc/+Hh4f/k5OT/4+Pj/+Dg4P/k5OT+39/f/t7e3uzj4+MT4+PjAePj4wHj4+MA4+PjAOHh4QDi4uIA3t7eAODg4ADi4uIA4ODgAN3d3QDe3t4A4eHhAODg4ADe3t4A4eHhAObm5gLi4uIA4uLiAN3d3Tff39/I4ODg/+Li4v3g4OD93Nzc/+Dg4P/d3d3/4eHh/+Pj4//j4+P/4eHh/+Dg4P/f39//5eXl/+Hh4f/g4OD/4uLi/9/f3//g4OD/3t7e/97e3v/k5OT/4ODg/+Li4v/g4OD/4uLi/+Hh4f/g4OD/4ODg/+Li4v/f39//39/f/+Li4v/i4uL/39/f/9/f3//i4uL/39/f/+Li4v/i4uL/4eHh/9/f3//f39//4eHh/+Hh4f/g4OD/4uLi/+Hh4f/h4eH/3t7e/93d3f/g4OD/39/f/93d3f/h4eH/4eHh/+Li4v/i4uL/5ubm/+Dg4P/d3d3/4uLi/+Tk5P/i4uL/4ODg/9zc3P/i4uL/4ODg/+Dg4P/i4uL/5+fn/+Li4v/i4uL74eHh/97e3oDg4OAA39/fA9/f3wDf398A4+PjAOLi4gDj4+MA4uLiAN7e3gDf398A4uLiAODg4ADf398A4eHhAOHh4QDg4OAA5OTkAOTk5ADk5OQB39/fA+Dg4ADi4uIE4eHhgOHh4f/i4uL/3d3d++Pj4//e3t7/4eHh/+Tk5P/l5eX/4ODg/+Pj4//h4eH/3Nzc/9/f3//l5eX/3t7e/+Dg4P/g4OD/4uLi/93d3f/k5OT/4eHh/9/f3//f39//39/f/+Hh4f/f39//3t7e/9/f3//i4uL/4ODg/+Li4v/h4eH/4uLi/97e3v/d3d3/4uLi/+Hh4f/h4eH/4+Pj/+Dg4P/i4uL/4+Pj/97e3v/g4OD/5eXl/+Tk5P/f39//4eHh/+Hh4f/g4OD/39/f/+Dg4P/g4OD/3t7e/+Li4v/f39//4uLi/+Li4v/e3t7/4ODg/+Pj4//e3t7/5ubm/9zc3P/h4eH/39/f/+Hh4f/e3t7/4ODg/+Tk5P7i4uL939/f7uPj4xPf398B39/fAd/f3wDi4uIA4eHhAOLi4gDk5OQA3t7eAOLi4gDd3d0A4ODgAN/f3wDe3t4A4ODgAOHh4QDf398A39/fAODg4ADi4uIA4eHhAOPj4wPf398A4ODgAODg4Efi4uLm4ODg/+Dg4Pzk5OT+39/f/+Li4v/j4+P/4eHh/+Li4v/i4uL/3t7e/+Dg4P/g4OD/4ODg/+Hh4f/g4OD/3t7e/9zc3P/g4OD/4+Pj/+Pj4//g4OD/4ODg/+Pj4//d3d3/4ODg/+Dg4P/c3Nz/4+Pj/+Tk5P/g4OD/4uLi/+Dg4P/g4OD/4+Pj/+Tk5P/g4OD/3d3d/+Hh4f/h4eH/3d3d/+Hh4f/i4uL/4uLi/+Pj4//f39//3Nzc/9zc3P/f39//39/f/93d3f/g4OD/39/f/9/f3//i4uL/3t7e/+Li4v/j4+P/5OTk/+Hh4f/j4+P/4uLi/+Hh4f/i4uL/4eHh/9/f3//g4OD/3t7e/+Tk5Pvi4uL/4ODgbN/f3wDd3d0D4uLiAOPj4wDg4OAA4ODgAOHh4QDi4uIA3t7eAN/f3wDe3t4A3t7eAOHh4QDg4OAA4+PjAN3d3QDf398A4ODgAN3d3QDj4+MA4uLiAN/f3wDe3t4B39/fBOHh4QDi4uIa3t7ep+Dg4P/d3d3/3t7e/eDg4P/f39//4+Pj/9/f3//e3t7/39/f/9/f3//i4uL/3t7e/+Dg4P/g4OD/4ODg/+Dg4P/h4eH/4uLi/+Li4v/f39//39/f/+Dg4P/h4eH/4ODg/+Li4v/e3t7/39/f/9zc3P/i4uL/4eHh/+Dg4P/i4uL/3t7e/9zc3P/e3t7/39/f/97e3v/g4OD/4ODg/+Dg4P/h4eH/4uLi/+Hh4f/j4+P/39/f/+Dg4P/e3t7/4eHh/+Hh4f/i4uL/4eHh/97e3v/f39//39/f/9/f3//h4eH/39/f/9/f3//e3t7/39/f/9zc3P/g4OD/3t7e/+Hh4f/d3d3/39/f/ODg4P/e3t7P39/fBODg4APe3t4B4eHhAOLi4gDg4OAA39/fAN/f3wDd3d0A4eHhAN/f3wDf398A3t7eAODg4ADb29sA4ODgAOLi4gDf398A3NzcAODg4ADg4OAA39/fAOPj4wDf398A39/fAOHh4QPe3t4A4ODgAN7e3ljh4eHl39/f/93d3fvd3d3/3d3d/+Hh4f/h4eH/4uLi/+Hh4f/e3t7/4ODg/+Hh4f/g4OD/4uLi/97e3v/h4eH/3t7e/+Hh4f/g4OD/39/f/93d3f/h4eH/3t7e/+Dg4P/f39//3t7e/97e3v/d3d3/4ODg/93d3f/i4uL/39/f/9/f3//c3Nz/4+Pj/9/f3//d3d3/39/f/93d3f/f39//3t7e/97e3v/l5eX/4uLi/9vb2//e3t7/4ODg/+Dg4P/f39//29vb/+Dg4P/e3t7/3d3d/+Li4v/h4eH/3t7e/93d3f/c3Nz/4uLi/93d3f/d3d3/39/f/+Dg4P/e3t794ODg/eDg4PXf398u4uLiAOLi4gLe3t4A4ODgAN/f3wDf398A3t7eAN/f3wDh4eEA3NzcAN/f3wDg4OAA3d3dAN7e3gDh4eEA29vbAN7e3gDd3d0A3d3dAN7e3gDe3t4A3NzcAN/f3wDg4OAA3t7eAODg4ADe3t4B4eHhA93d3QDd3d0Z4uLiytzc3P/e3t764eHh/t3d3f/e3t7/3d3d/97e3v/h4eH/4ODg/93d3f/f39//39/f/+Li4v/b29v/3t7e/+Li4v/i4uL/3t7e/97e3v/g4OD/29vb/97e3v/e3t7/4ODg/97e3v/e3t7/3t7e/+Pj4//d3d3/3t7e/+Dg4P/e3t7/3Nzc/97e3v/f39//39/f/97e3v/e3t7/3d3d/9zc3P/e3t7/4eHh/9/f3//d3d3/4uLi/9zc3P/f39//4uLi/97e3v/f39//4uLi/+Hh4f/c3Nz/4eHh/9/f3//e3t7/39/f/+Hh4f/e3t7/4ODg/97e3v7d3d3839/f/93d3V/h4eEA4ODgA+Li4gDf398A4ODgAN3d3QDb29sA3d3dAN3d3QDd3d0A4ODgAN/f3wDg4OAA3d3dAN7e3gDe3t4A29vbAN7e3gDc3NwA4ODgANvb2wDf398A4ODgAN7e3gDi4uIA39/fAN3d3QDc3NwA2traAODg4ATe3t4A4ODgEeDg4Ljf39//3Nzc/+Li4vve3t7+4uLi/9zc3P/f39//3t7e/9zc3P/e3t7/3t7e/9vb2//g4OD/3Nzc/93d3f/f39//3d3d/97e3v/a2tr/39/f/9/f3//g4OD/3Nzc/93d3f/f39//3t7e/93d3f/i4uL/4ODg/97e3v/e3t7/3d3d/9nZ2f/f39//3Nzc/+Dg4P/d3d3/3t7e/97e3v/e3t7/3t7e/+Hh4f/e3t7/3t7e/+Dg4P/f39//3t7e/9/f3//d3d3/39/f/93d3f/c3Nz/4ODg/93d3f/f39//3Nzc/9vb2//b29v/3d3d/t7e3vve3t7/3NzcZd3d3QDd3d0E3d3dAN/f3wDj4+MA4ODgAN3d3QDd3d0A4ODgAN3d3QDe3t4A3t7eANzc3ADd3d0A4ODgAN7e3gDf398A39/fAN7e3gDc3NwA3t7eANzc3ADe3t4A3d3dAN3d3QDf398A4eHhAN3d3QDd3d0A3NzcAN3d3QDe3t4C4ODgAOLi4gDe3t6A2tra+dzc3P/b29v/4ODg/dzc3P/f39//3t7e/93d3f/e3t7/3Nzc/9ra2v/d3d3/3d3d/9/f3//e3t7/3Nzc/+Dg4P/c3Nz/29vb/97e3v/c3Nz/3d3d/9/f3//b29v/4ODg/9vb2//e3t7/4ODg/93d3f/h4eH/4eHh/9zc3P/d3d3/39/f/9/f3//d3d3/4ODg/93d3f/e3t7/3d3d/9zc3P/d3d3/3d3d/97e3v/g4OD/3t7e/9vb2//b29v/39/f/9ra2v/d3d3/39/f/93d3f/e3t7/3t7e/93d3f/f39//29vb+97e3v/Z2dln4ODgANzc3ATc3NwA3d3dAN3d3QDg4OAA3NzcANvb2wDZ2dkA3t7eAN3d3QDa2toA2NjYAN3d3QDc3NwA4ODgAN3d3QDh4eEA2traANra2gDf398A2traAN7e3gDa2toA3d3dAN/f3wDc3NwA3d3dAN7e3gDd3d0A29vbAN/f3wDe3t4A3d3dAdra2gHe3t4A3t7eLNnZ2Z7c3Nz64eHh/+Dg4Pvg4OD+39/f/9vb2//c3Nz/3t7e/9ra2v/a2tr/2tra/9/f3//c3Nz/3d3d/9/f3//c3Nz/3Nzc/9/f3//b29v/4ODg/9zc3P/c3Nz/39/f/9ra2v/e3t7/3t7e/+Hh4f/c3Nz/4eHh/9zc3P/e3t7/39/f/97e3v/f39//3t7e/9zc3P/Z2dn/2tra/+Hh4f/g4OD/4ODg/9ra2v/Y2Nj/29vb/9vb2//h4eH/3Nzc/9zc3P/d3d3/3Nzc/9zc3P/b29v/4ODg/9jY2P/e3t7629vb/93d3Zja2toA2traBN7e3gDc3NwA2dnZAN/f3wDc3NwA39/fAN/f3wDd3d0A3d3dANvb2wDc3NwA3d3dAN7e3gDd3d0A2traAN7e3gDb29sA2dnZANnZ2QDa2toA29vbANfX1wDd3d0A3t7eANvb2wDb29sA2traAN/f3wDZ2dkA29vbANra2gDb29sA29vbANra2gDe3t4D3t7eAN3d3QDc3Nw33NzcyNra2v/f39//2tra/Nzc3Pza2tr+3d3d/9ra2v/Z2dn/19fX/97e3v/c3Nz/3d3d/9vb2//e3t7/3Nzc/93d3f/Z2dn/29vb/9ra2v/c3Nz/3Nzc/9/f3//e3t7/3d3d/93d3f/e3t7/4ODg/9vb2//f39//3d3d/+Li4v/d3d3/3t7e/97e3v/Y2Nj/29vb/9nZ2f/a2tr/2tra/9vb2//e3t7/3Nzc/93d3f/c3Nz/3d3d/9vb2//b29v/39/f/93d3f/b29v/3t7e/93d3frc3Nz/2trarNzc3ADZ2dkE39/fAdzc3ADb29sA3NzcAN7e3gDZ2dkA3t7eANzc3ADf398A39/fAN7e3gDa2toA3d3dANvb2wDc3NwA39/fAN3d3QDb29sA29vbANra2gDd3d0A2traANzc3ADe3t4A3d3dANjY2ADc3NwA3NzcAN7e3gDc3NwA29vbANzc3ADa2toA2traAN7e3gDc3NwA3t7eAtvb2wTa2toA2dnZBN3d3X3a2trj3Nzc/9nZ2f/d3d3/3t7e/dvb2//e3t7/2NjY/9ra2v/a2tr/2dnZ/9zc3P/d3d3/3t7e/9/f3//a2tr/3d3d/93d3f/e3t7/3Nzc/9zc3P/c3Nz/2tra/97e3v/a2tr/3d3d/97e3v/d3d3/2tra/9ra2v/a2tr/3Nzc/9vb2//a2tr/2tra/9zc3P/Y2Nj/29vb/9zc3P/g4OD/29vb/93d3f/b29v/2dnZ/9ra2v/g4OD/2NjY/9ra2v/d3d3/2NjY/N/f3//c3NzE3t7eEd3d3QLa2toC3t7eANra2gDc3NwA3d3dANvb2wDe3t4A2NjYANzc3ADd3d0A2traANzc3ADb29sA3d3dAN3d3QDY2NgA3t7eANzc3ADe3t4A39/fAN3d3QDZ2dkA19fXANvb2wDe3t4A29vbANvb2wDd3d0A2traANvb2wDc3NwA3NzcANzc3ADb29sA19fXANnZ2QDZ2dkA3t7eANfX1wDc3NwC3d3dANra2gDa2toO3t7eTt/f36Ha2tr53Nzc/9vb2/vb29v/29vb/9fX1//b29v/29vb/93d3f/f39//3Nzc/+Dg4P/a2tr/29vb/9nZ2f/e3t7/3Nzc/9ra2v/c3Nz/3d3d/93d3f/a2tr/29vb/9jY2P/b29v/29vb/9vb2//f39//29vb/9zc3P/b29v/2tra/9bW1v/Z2dn/3Nzc/9zc3P/e3t7/2tra/9zc3P/a2tr/2tra/9/f3//f39//29vb/9vb2/7c3Nz83d3d/97e3pjb29sE3NzcANra2gHY2NgA29vbAN3d3QDa2toA2traANvb2wDZ2dkA2traANzc3ADb29sA3t7eANnZ2QDf398A2NjYAN3d3QDY2NgA2traANzc3ADc3NwA2dnZANzc3ADY2NgA3d3dAN3d3QDa2toA29vbANfX1wDa2toA2NjYANnZ2QDe3t4A1tbWANvb2wDZ2dkA3NzcANjY2ADa2toA2traAN3d3QDd3d0A2traAdnZ2QPa2toA3d3dANvb2wDY2Ngr19fXyd3d3f/f39/92dnZ/Nvb2/7b29v/2tra/93d3f/Z2dn/19fX/93d3f/b29v/2NjY/9nZ2f/a2tr/1tbW/9ra2v/b29v/3d3d/9vb2//b29v/2tra/9ra2v/Z2dn/3Nzc/9ra2v/c3Nz/3Nzc/9zc3P/c3Nz/3d3d/9zc3P/X19f/29vb/9vb2//b29v/2tra/9vb2//W1tb/29vb/9fX1//Y2Nj/2dnZ/t3d3fzb29v/3NzcZ9vb2wDd3d0B3NzcAt7e3gDa2toA3d3dANnZ2QDZ2dkA29vbANnZ2QDZ2dkA3NzcAN3d3QDX19cA2dnZANra2gDc3NwA2traANjY2ADa2toA2traANjY2ADY2NgA29vbANjY2ADX19cA2dnZANvb2wDd3d0A3d3dANra2gDb29sA2traANzc3ADX19cA19fXANzc3ADc3NwA29vbANnZ2QDY2NgA2NjYANzc3ADZ2dkA39/fANvb2wDZ2dkB3d3dA93d3QTa2toA2traDtnZ2ZLb29v/2NjY/9zc3P/Z2dn92dnZ/97e3v/a2tr/2tra/9nZ2f/b29v/3d3d/9zc3P/a2tr/2dnZ/9ra2v/a2tr/29vb/9ra2v/a2tr/2tra/9fX1//Z2dn/2NjY/93d3f/Z2dn/2dnZ/9vb2//Y2Nj/29vb/9nZ2f/c3Nz/2dnZ/9ra2v/c3Nz/2tra/9zc3P/Z2dn/2NjY/9ra2v/X19f+2dnZ/NnZ2f/c3Nxl2dnZANnZ2QPZ2dkB2traANra2gDa2toA3NzcANzc3ADa2toA29vbANnZ2QDa2toA2traANjY2ADc3NwA2dnZANvb2wDX19cA2traANra2gDY2NgA2NjYANvb2wDc3NwA2traANvb2wDZ2dkA2dnZANra2gDX19cA2dnZANjY2ADY2NgA29vbANra2gDa2toA3NzcANfX1wDX19cA2NjYANnZ2QDZ2dkA2traANnZ2QDZ2dkA2dnZANTU1ADb29sA3NzcANvb2wDY2NgC29vbANra2gDZ2dk41tbWntnZ2fnZ2dn/3Nzc/Nra2v/Y2Nj/2dnZ/9ra2v/a2tr/2tra/9nZ2f/Y2Nj/2dnZ/9jY2P/a2tr/2NjY/9jY2P/b29v/2dnZ/93d3f/a2tr/2dnZ/9nZ2f/c3Nz/2NjY/9ra2v/a2tr/2NjY/9bW1v/Z2dn/29vb/9nZ2f/Z2dn/2dnZ/97e3v/Y2Nj/2NjY/tnZ2fvd3d3+2NjY/9ra2mXZ2dkA2NjYBdfX1wDZ2dkA2traANzc3ADZ2dkA2traANfX1wDa2toA19fXANjY2ADb29sA19fXANbW1gDZ2dkA2dnZANjY2ADa2toA19fXANbW1gDZ2dkA2NjYANra2gDZ2dkA29vbANvb2wDY2NgA2traANnZ2QDb29sA2dnZANjY2ADY2NgA29vbANra2gDd3d0A19fXANra2gDa2toA3NzcANnZ2QDZ2dkA29vbANra2gDZ2dkA19fXANjY2ADY2NgA29vbANnZ2QDa2toA3NzcAdbW1gPb29sA2traANfX1yvW1tbE1NTU/9jY2PzX19f72NjY/NjY2Pzb29v+2dnZ/9ra2v/X19f/2dnZ/9fX1//Z2dn/2tra/9bW1v/a2tr/2NjY/9bW1v/a2tr/2dnZ/9ra2v/Z2dn/2tra/9fX1//Z2dn/2dnZ/9bW1v/b29v/29vb/9jY2P/Z2dn/39/f/9nZ2f7Z2dn82tra/9bW1v/Y2Nj72NjYZdvb2wDY2NgE3d3dANra2gDX19cA2NjYANvb2wDd3d0A2dnZANnZ2QDZ2dkA1tbWANTU1ADV1dUA19fXANra2gDa2toA1tbWANzc3ADY2NgA2dnZANfX1wDV1dUA2dnZANjY2ADV1dUA2NjYANfX1wDb29sA19fXANfX1wDX19cA2traANvb2wDb29sA2NjYANnZ2QDb29sA2NjYANjY2ADV1dUA29vbANjY2ADX19cA2traANbW1gDY2NgA1tbWANnZ2QDc3NwA2dnZANvb2wDZ2dkA2dnZANjY2ADX19cC19fXBNfX1wDY2NgF2dnZmNnZ2f/W1tb/29vb/9jY2P/X19f/2NjY+9nZ2fzY2Nj82dnZ/NjY2P3Y2Nj/1tbW/9nZ2f/Y2Nj/2NjY/9nZ2f/b29v/2dnZ/9fX1//Z2dn/2dnZ/9fX1//X19f/19fX/9fX1//Y2Nj+1tbW/NfX1/zZ2dn82NjY+9fX1//X19f/2tra+NjY2LHY2Ng319fXANbW1gTZ2dkA1tbWANbW1gDY2NgA2NjYANfX1wDZ2dkA2dnZANra2gDW1tYA2traANfX1wDa2toA2dnZANvb2wDa2toA2dnZANnZ2QDb29sA2dnZANfX1wDZ2dkA29vbANjY2ADZ2dkA1tbWANbW1gDa2toA0tLSANjY2ADY2NgA1dXVANjY2ADa2toA2traANnZ2QDY2NgA2dnZANnZ2QDZ2dkA2NjYAN3d3QDb29sA19fXANXV1QDa2toA1dXVANnZ2QDX19cA2dnZANnZ2QDZ2dkA19fXANfX1wDZ2dkA2NjYANXV1QPY2NgA2dnZANjY2EXW1taA19fXrdjY2MrY2Nj829vb/9XV1f/c3Nz/3Nzc/9vb2//W1tb819fX/tbW1v/W1tb/19fX/9bW1v/X19f/1tbW/9nZ2f/X19f/2dnZ/9TU1P7a2tr+1tbW/dvb2/vZ2dn/2dnZ/9fX1//V1dX/2NjY/9nZ2frb29uS2NjYKNjY2ADY2NgA2NjYAtfX1wDY2NgA2NjYANjY2ADY2NgA19fXANjY2ADa2toA2traANjY2ADY2NgA2dnZANfX1wDY2NgA2dnZANnZ2QDY2NgA2traANLS0gDb29sA1dXVANbW1gDX19cA1NTUANXV1QDV1dUA2dnZANPT0wDa2toA1dXVANbW1gDd3d0A2traANbW1gDV1dUA1dXVANbW1gDW1tYA19fXANbW1gDb29sA1NTUANra2gDZ2dkA2NjYANra2gDX19cA2dnZANjY2ADa2toA1tbWANfX1wDX19cA1tbWANfX1wDU1NQA1dXVANbW1gDV1dUB1tbWAdjY2ADY2NgA2traANfX1wDT09Mt19fXi9bW1r3W1ta919fXvtra2uTX19f/2dnZ/9bW1vvY2Nj719fX+9vb2/zW1tb+2NjY/9ra2v/V1dX82NjY/Nvb2//U1NT/19fX/9bW1v/W1tby2dnZwdbW1r3Y2Ni83Nzcn9bW1jfX19cA2dnZANbW1gPW1tYC29vbANjY2ADX19cA1NTUANjY2ADV1dUA1dXVANTU1ADU1NQA1dXVANnZ2QDZ2dkA29vbANra2gDW1tYA19fXANbW1gDZ2dkA2dnZANPT0wDb29sA29vbANbW1gDb29sA2NjYANXV1QDV1dUA1dXVANfX1wDV1dUA1dXVANbW1gDX19cA2NjYANTU1ADX19cA2dnZANXV1QDW1tYA1dXVANjY2ADW1tYA09PTANLS0gDV1dUA19fXANjY2ADa2toA1dXVANbW1gDX19cA2dnZANnZ2QDW1tYA1dXVANfX1wDV1dUA1NTUANfX1wDV1dUA2dnZANXV1QPV1dUE2traA9bW1gHW1tYA1tbWANXV1QDV1dUA1tbWANbW1g3Y2Nht1dXV6dbW1v/c3Nz/2NjY/9fX1//V1dX/2NjY/dXV1f7V1dX/1tbW/9jY2PzV1dXt19fX4tfX14Db29sb2dnZANXV1QDY2NgA1NTUANTU1ADY2NgD19fXAtbW1gDa2toA1tbWANfX1wDY2NgA1tbWANzc3ADY2NgA1tbWANbW1gDZ2dkA2dnZANbW1gDZ2dkA2NjYANXV1QDX19cA1dXVANbW1gDV1dUA1dXVANbW1gDY2NgA2NjYANLS0gDX19cA1tbWANPT0wDV1dUA1dXVANjY2ADa2toA1NTUANXV1QDT09MA2traANLS0gDZ2dkA1tbWANTU1ADW1tYA1NTUANfX1wDV1dUA2NjYANbW1gDV1dUA2dnZANTU1ADX19cA1dXVANjY2ADW1tYA1tbWANPT0wDT09MA2NjYANXV1QDV1dUA2NjYANPT0wDU1NQA1dXVANXV1QDW1tYA1NTUANbW1gDY2NgC2NjYBNXV1QLU1NQC1dXVAtfX1wDS0tIA2dnZFtfX12HV1dV/0dHRg9XV1cbU1NT81tbW/9TU1P/T09O52dnZUdTU1CrW1tYR1dXVCtbW1gDW1tYA1tbWAtfX1wLW1tYC1tbWA9TU1ALQ0NAA1tbWANXV1QDV1dUA1dXVANXV1QDX19cA1NTUANXV1QDX19cA0tLSANXV1QDT09MA19fXANnZ2QDX19cA2dnZANXV1QDV1dUA19fXANXV1QDX19cA2traANjY2ADPz88A09PTANfX1wDS0tIA1dXVANTU1ADV1dUA1dXVANbW1gDW1tYA1tbWANbW1gDT09MA1dXVANnZ2QDX19cA1tbWANTU1ADY2NgA0tLSANPT0wDV1dUA19fXANbW1gDX19cA1dXVANbW1gDX19cA1dXVANXV1QDY2NgA1NTUANvb2wDU1NQA1tbWANjY2ADY2NgA1tbWANTU1ADY2NgA1NTUANXV1QDW1tYA1dXVANjY2ADS0tIA1NTUANXV1QDX19cA1dXVANXV1QHW1tYD0dHRANbW1gDV1dUA2NjYANbW1gDX19co09PTQdXV1TTV1dUA1NTUANTU1ADU1NQA2NjYANLS0gTY2NgB1tbWANfX1wDW1tYA1NTUANXV1QDV1dUA2NjYANbW1gDY2NgA09PTANXV1QDU1NQA09PTANPT0wDS0tIA1NTUANbW1gDX19cA1tbWANnZ2QDU1NQA0tLSANXV1QDU1NQA19fXANXV1QDZ2dkA1dXVANTU1ADV1dUA0tLSANTU1ADU1NQA0tLSANfX1wDT09MA1NTUANXV1QDW1tYA1dXVANbW1gDY2NgA1dXVANXV1QDT09MA09PTANHR0QDX19cA1dXVANPT0wDV1dUA1NTUANvb2wDV1dUA1dXVANbW1gDW1tYA1dXVANfX1wDT09MA1NTUANbW1gDV1dUA2dnZANfX1wDU1NQA1NTUANbW1gDY2NgA1dXVANfX1wDR0dEA0tLSANXV1QDU1NQA0tLSANbW1gDV1dUA1tbWANXV1QDY2NgA1tbWAdHR0QTT09ME1tbWBNTU1AHV1dUA1dXVANjY2ADX19cB1tbWA9HR0QLW1tYB1dXVAc/PzwDT09MA1tbWANXV1QDV1dUA1tbWANbW1gDY2NgA09PTANXV1QDW1tYA1tbWANTU1ADV1dUA09PTANTU1ADX19cA1NTUANXV1QDS0tIA1dXVANXV1QDV1dUA09PTANTU1ADU1NQA1tbWANXV1QDZ2dkA1tbWANTU1ADU1NQA1tbWANXV1QDS0tIA09PTANPT0wDU1NQA1dXVANTU1ADU1NQA0dHRANPT0wDQ0NAA0tLSANTU1ADW1tYA1NTUANbW1gDS0tIA1dXVANXV1QDW1tYA1dXVANbW1gDV1dUA0tLSANPT0wDU1NQA09PTANbW1gDT09MA09PTANXV1QDW1tYA1NTUANXV1QDU1NQA1NTUANXV1QDV1dUA1NTUANXV1QDT09MA09PTANjY2ADS0tIA0tLSANLS0gDU1NQA1NTUANTU1ADT09MA09PTANPT0wDV1dUA1NTUANLS0gDY2NgC0tLSA9HR0QPU1NQA09PTANbW1gDS0tIA1NTUANTU1ADW1tYA1tbWANXV1QDY2NgA0dHRANTU1ADT09MA1tbWANDQ0ADX19cA1NTUANTU1ADV1dUA1NTUANXV1QDV1dUA09PTANfX1wDW1tYA0tLSANLS0gDS0tIA19fXANPT0wDT09MA09PTANXV1QDa2toA19fXANTU1ADU1NQA";
let leafBytes;
/** FORMA • Berberis thunbergii 'Atropurpurea' • metre scale • independent geometry LODs. */
function createBarberryMobile(T,options={}){
 const num=(x,lo,hi,d)=>x!=null&&Number.isFinite(+x)?Math.max(lo,Math.min(hi,+x)):d;
 const lod=Math.round(num(options.lod,1,2,1)),age=num(options.age,4,30,16),grown=(age-4)/26;
 const H=num(options.height,.28,2.1,.42+1.12*grown**.63), D=num(options.diameter,.40,3.0,.62+1.94*grown**.63);
 const density=num(options.density,.40,1,.83),seed=(Number(options.seed)>>>0)||5175;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),P=a=>V(Math.cos(a),0,Math.sin(a));
 const tau=2*Math.PI,mix=(a,b,t)=>a+(b-a)*t,half=D*.5;
 function rng(hash){let a=hash>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
 const baseR=rng(seed),shift=baseR()*tau,bias=baseR()*tau,bias2=baseR()*tau;
 const buckets=[{p:[],c:[],i:[]},{p:[],c:[],i:[],uv:[]},{p:[],c:[],i:[]},{p:[],c:[],i:[],uv:[]}];
 const palette=a=>a.map(c=>new T.Color(c)),at=(arr,n)=>arr[Math.min(arr.length-1,Math.floor(n*arr.length))];
 const bark=palette(['#4d3a36','#5c4840','#55423c','#604646']);
 const young=palette(['#5f3338','#4b353a','#674140','#633b3e','#5c393c']);
 const shade=palette(['#492731','#4c2935','#562a36','#492732','#513037','#47343b']);
 const sun=palette(['#682b42','#783548','#702f44','#86394c','#5f2b40','#694145','#7b483e','#59503b']);
 const fruit=palette(['#a32939','#851e2d','#ad303c','#8d2a35']);
 const dot=(b,p,c)=>{const j=b.p.length/3;b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);return j};
 function basis(t){let x=(Math.abs(t.y)>.96?V(0,0,1):UP).clone().cross(t).normalize();return [x,t.clone().cross(x).normalize()]}
 function pipe(curve,sides,co,r0,r1,steps){
  const b=buckets[0],start=b.p.length/3;
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=curve.getPoint(t),d=curve.getTangent(t).normalize(),[u,v]=basis(d),r=mix(r0,r1,t);
   for(let j=0;j<sides;j++){const a=j*tau/sides;dot(b,p.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)),co)}
   if(i){const a=start+(i-1)*sides;for(let j=0;j<sides;j++){const k=(j+1)%sides;b.i.push(a+j,a+k,a+j+sides,a+k,a+k+sides,a+j+sides)}}
  }
 }
 function branchlet(p,d,length,width,roll,shade){
  const b=buckets[3],side=basis(d)[0].applyAxisAngle(d,roll);
  const c=new T.Color().setRGB(shade,shade,shade),base=b.p.length/3;
  for(const t of [0,.49,1]){
   const core=p.clone().addScaledVector(d,length*t).addScaledVector(UP,Math.sin(t*2.08)*length*.16);
   for(const j of [0,1]){const pt=core.clone().addScaledVector(side,(j-.5)*width);pt.y=Math.max(.015,pt.y);dot(b,pt,c);b.uv.push(t,j)}
  }
  for(let j=0;j<4;j+=2)b.i.push(base+j,base+j+1,base+j+2,base+j+1,base+j+3,base+j+2)
 }
 function leaf(p,dir,size,width,rr,c){
   if(lod===2){size*=.87;width*=.90;}
   const b=buckets[1],right=UP.clone().cross(dir).normalize();
   if(right.lengthSq()<.1)right.set(1,0,0);
   right.applyAxisAngle(dir,(rr()-.5)*1.12);const n=dir.clone().cross(right).normalize();
   const tip=p.clone().addScaledVector(dir,size).addScaledVector(n,size*(.053+.07*rr()));
   const j=dot(b,p,c.clone().multiplyScalar(.83));
   if(lod===2){
    // Full rectangular UV support; the soft leaf outline is tied to this bent plane.
    const begin=p.clone().addScaledVector(dir,-.034*size);
    const end=tip.clone().addScaledVector(dir,.045*size);
    const z=width*1.14;
    b.p.splice(j*3,3,...begin.clone().addScaledVector(right,-z).toArray());b.uv.push(0,0);
    dot(b,begin.clone().addScaledVector(right,z),c.clone().multiplyScalar(.95));b.uv.push(0,1);
    dot(b,end.clone().addScaledVector(right,-z*.96),c.clone().multiplyScalar(1.08));b.uv.push(1,0);
    dot(b,end.clone().addScaledVector(right,z),c.clone().multiplyScalar(1.04));b.uv.push(1,1);
    b.i.push(j,j+2,j+1,j+1,j+2,j+3);
   }else if(lod===1){
    b.uv.push(0,.5);
    for(const [t,w] of [[.28,-.67],[.72,-1],[1,0],[.73,1],[.28,.67]]){
      const o=p.clone().addScaledVector(dir,size*t).addScaledVector(right,width*w);
      o.addScaledVector(n,size*(.045+.10*Math.sin(t*3.1))*(1-.67*Math.abs(w)));
      dot(b,o,c.clone().multiplyScalar(.96+.15*t-.06*Math.abs(w)));b.uv.push(t,.5+w*.45);
    }
    b.i.push(j,j+2,j+1,j,j+5,j+2,j+2,j+5,j+4,j+2,j+4,j+3);
   }else{
    for(const [t,w] of [[.27,-.55],[.61,-1],[.85,-.72],[1,0],[.85,.72],[.61,1],[.27,.55]]){
     const u=p.clone().addScaledVector(dir,size*t).addScaledVector(right,width*w*(.91+.14*rr())).addScaledVector(n,size*.089*t-width*.25*Math.abs(w));dot(b,u,c.clone().multiplyScalar(.925+.16*t+.043*rr()));
    }
    const mid=p.clone().addScaledVector(dir,size*.57).addScaledVector(n,size*(.083+rr()*.075));
    dot(b,mid,c.clone().multiplyScalar(1.13));
    for(let k=0;k<8;k++)b.i.push(j+k,j+8,j+(k+1)%8);
   }
 }
 function berry(p,r,col){
  const b=buckets[2],i=b.p.length/3;
  dot(b,p.clone().add(V(0,-r*1.35,0)),col.clone().multiplyScalar(.74));
  for(let j=0;j<5;j++)dot(b,p.clone().addScaledVector(P(j*tau/5),r*.78),col);
  dot(b,p.clone().add(V(0,r*1.25,0)),col);
  for(let j=0;j<5;j++){const x=i+1+j,y=i+1+(j+1)%5;b.i.push(i,x,y,i+6,y,x);}
 }
 let leaves=0,stems=0,twigs=0,berries=0;
 const caneCount=Math.min([34,33,32][lod],Math.round(24+7*grown+5*density));
 for(let i=0;i<caneCount;i++){
   const r=rng(seed^Math.imul(i+1,901527871));
   const a=shift+i*tau/caneCount+(r()-.5)*.24;
   const dr=P(a),side=P(a+Math.PI*.5),lo=i%6===2||i%7===0,core=i%4===0&&!lo;
   const spread=(lo?.88:core?.43:.77)*(1+.12*Math.sin(a*3+bias)+.10*Math.cos(a*2+bias2))*(.79+.38*r());
   const top=(lo?.24:core?.80:.68)*(.83+.25*r());
   const base=dr.clone().multiplyScalar(half*(.042+.30*r())).addScaledVector(side,(r()-.5)*half*.19);
   const p1=base.clone().addScaledVector(dr,half*spread*.12).add(V(0,H*(lo?.24:.56),0));
   const p2=dr.clone().multiplyScalar(half*spread*.74).addScaledVector(side,(r()-.5)*half*.29);p2.y=H*(top+(lo?.16:.26));
   const end=dr.clone().multiplyScalar(half*spread);end.y=H*top;
   const cane=new T.CubicBezierCurve3(base,p1,p2,end);
   const r0=Math.min(.010,H*(.0038+.004*r())),stemColor=at(bark,r());
   pipe(cane,[6,4,3][lod],stemColor,r0,.001,[11,7,5][lod]);stems++;
   // Leafy, oblique short shoots cover the lower arch and the gaps between canes.
   const filler=rng(seed^Math.imul(i+5,8173163)),cap=lod===0?33:lod===1?36:35;
   for(let j=0;j<cap;j++){
    const lower=j<16,t=.20+(lower?j/15:(j-16)/(cap-17))*(lower?.49:.78);
    const sideSign=(j%2?1:-1);
    const source=cane.getPoint(t),a1=a+sideSign*(.36+1.31*filler());
    if(lower){source.y*=.56+.38*filler();source.addScaledVector(dr,half*(.11+.19*filler()));}
    source.addScaledVector(side,sideSign*half*(.019+.077*filler()));
    const tangent=P(a1).add(V(0,lower?(filler()-.38)*.30:(filler()-.48)*.55,0)).normalize();
    const length=half*(.177+.141*filler())*(.70+.35*density);
    const width=half*(.117+.103*filler())*(.75+.28*density);
    if(lod===0)branchlet(source,tangent,length,width,sideSign*(.32+1.14*filler()),.93+.18*filler());
    else {
      const ph=filler()*tau;
      const right=P(a1+Math.PI*.5);
      const n=lod===1?3:2;
      for(let k=0;k<n;k++){
        const f=(k+.12+.76*filler())/n, sign=k%2?-1:1;
        const pos=source.clone().addScaledVector(tangent,length*f*.85).addScaledVector(right,sign*width*(.03+.29*filler()));
        pos.y=Math.max(.021,pos.y+H*(.019+.019*Math.sin(ph+f*2))+(filler()-.5)*width*(lower?1.45:.85));
        if(lower)pos.y*=.54+.43*filler();
        const dir=P(a1+sign*(.48+1.69*filler())).add(V(0,(filler()-.50)*1.32,0)).normalize();
        const size=half*(.060+.046*filler())*(.92+.19*density)*(lower?1.16:1);
        const c=at(shade,filler()).clone().lerp(at(sun,filler()),lower?.27:.64).multiplyScalar(.78+.46*filler());
        leaf(pos,dir,size,size*(.36+.09*filler()),filler,c);leaves++;
      }
    }
   }
   const count=lo?11:core?13:14;
   for(let j=0;j<count;j++){
    const rr=rng(seed^Math.imul(i+11,69069)^Math.imul(j+13,381327));
    if(lod===2&&j%3!==0||lod===1&&j%4===2)continue;
    const t=.18+.78*(j+rr()*.66)/count;
    const root=cane.getPoint(t),tangent=cane.getTangent(t).normalize(),turn=(j%2?-1:1)*(.51+.82*rr());
    const bigger=half*(.14+.15*rr())*(lo?1.12:1)*(1-.24*t);
    const dir=P(a+turn).addScaledVector(tangent,.42).add(V(0,lo?.02:.055,0)).normalize();
    const m=root.clone().addScaledVector(dir,bigger*.51);m.y+=H*(.022+.077*rr());
    const endT=root.clone().addScaledVector(dir,bigger).addScaledVector(side,(rr()-.5)*bigger*.46);endT.y+=H*((rr()-.49)*.16);
    const twig=new T.QuadraticBezierCurve3(root,m,endT);
    if(lod<=1||j%2===0){pipe(twig,lod===0?4:3,at(young,rr()),r0*(.17+.12*rr()),.00032,lod===0?4:1);twigs++;}
    const nodes=lod===0?10:lod===1?5:3;
    for(let k=0;k<nodes;k++){
     const pr=rng(seed^Math.imul(i+7,15792167)^Math.imul(j+13,4256233)^Math.imul(k+13,953467));
     if(pr()>.70+.30*density)continue;
     const q=.095+.87*(k+pr()*.47)/nodes;
     const a0=twig.getPoint(q),tv=twig.getTangent(q);
     const turn0=Math.atan2(tv.z,tv.x),cluster=lod===0?3:lod===1?1:1;
     if(lod===0&&k%3===1&&pr()<.53){
       const spike=V((pr()-.5)*.9,-.67,(pr()-.5)*.75).normalize(),sp=a0.clone().addScaledVector(spike,.009+.019*pr());
       pipe(new T.LineCurve3(a0,sp),3,at(young,pr()),.0007,.00009,1);
     }
     if(options.fruit!==false&&q>.48&&pr()<(lod===0?.037:lod===1?.018:0)){
       const f=a0.clone().add(V(0,-.015-pr()*.009,0));pipe(new T.LineCurve3(a0,f),3,at(young,pr()),.00042,.00027,1);berry(f,.0029+.0015*pr(),at(fruit,pr()));berries++;
     }
     for(let l=0;l<cluster;l++){
      const lsign=(k%2?1:-1)*(l%2?1:-1);
      const dir=P(turn0+lsign*(.69+.99*pr())+l*.47).add(V(0,(pr()-.46)*.72,0)).normalize();
      const f=half*(.022+.023*pr())*(.84+.22*t)*(lod===2?1.12:1);
      const p=a0.clone().addScaledVector(dir,l*.0022);
      const mixv=Math.max(0,Math.min(1,.27+.43*t+.19*q-.22*(lo?1:0)+(pr()-.50)*.29));
      const c=at(shade,pr()).clone().lerp(at(sun,pr()),mixv).multiplyScalar(.77+.40*pr());
      leaf(p,dir,f,f*(.25+.085*pr()),pr,c);leaves++;
     }
    }
   }
 }
 const group=new T.Group();group.name='FORMA | Berberis thunbergii Atropurpurea';
 const names=['Arching woody canes','Burgundy spatulate leaves','Sparse red berries','Burgundy short shoots • leaf atlas'];let tri=0;
 for(let j=0;j<buckets.length;j++){
  const data=buckets[j];if(!data.i.length)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3));geo.setIndex(data.i);geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({name:names[j],vertexColors:true,metalness:0,roughness:[.87,.69,.50,.72][j],side:(j===1||j===3)?T.DoubleSide:T.FrontSide});
  if(j===1&&lod>0){
    const rgba=leafBytes??=Uint8Array.from(atob(leafPixels),v=>v.charCodeAt(0));
    const tex=new T.DataTexture(rgba,leafW,leafH);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
    geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));mat.map=tex;mat.alphaTest=.24;
  }
  const m=new T.Mesh(geo,mat);m.name=names[j];m.castShadow=true;m.receiveShadow=j!==1&&j!==3;group.add(m);tri+=data.i.length/3;
 }
 const bbox=new T.Box3().setFromObject(group),size=bbox.getSize(V()),mid=bbox.getCenter(V());
 const dz=D*(.88+.09*(seed%503)/502);
 for(const m of group.children){m.geometry.translate(-mid.x,-bbox.min.y,-mid.z);m.geometry.scale(D/size.x,H/size.y,dz/size.z);m.geometry.computeBoundingSphere();}
 group.userData={species:'Berberis thunbergii Atropurpurea',age,seed,height:H,diameter:D,depth:dz,density,lod,stats:{triangles:tri,drawCalls:group.children.length,leaves,stems,twigs,berries}};
 return group;
}

/** FORMA • Berberis thunbergii 'Atropurpurea' • metre scale • independent geometry LODs. */
function createBarberryHigh(T,options={}){
 const num=(x,lo,hi,d)=>x!=null&&Number.isFinite(+x)?Math.max(lo,Math.min(hi,+x)):d;
 const lod=0,age=num(options.age,4,30,16),grown=(age-4)/26;
 const H=num(options.height,.28,2.1,.42+1.12*grown**.63), D=num(options.diameter,.40,3.0,.62+1.94*grown**.63);
 const density=num(options.density,.40,1,.83),seed=(Number(options.seed)>>>0)||5175;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),P=a=>V(Math.cos(a),0,Math.sin(a));
 const tau=2*Math.PI,mix=(a,b,t)=>a+(b-a)*t,half=D*.5;
 function rng(hash){let a=hash>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
 const baseR=rng(seed),shift=baseR()*tau,bias=baseR()*tau,bias2=baseR()*tau;
 const buckets=[{p:[],c:[],i:[]},{p:[],c:[],i:[],uv:[]},{p:[],c:[],i:[]}];
 const palette=a=>a.map(c=>new T.Color(c)),at=(arr,n)=>arr[Math.min(arr.length-1,Math.floor(n*arr.length))];
 const bark=palette(['#4d3a36','#5c4840','#55423c','#604646']);
 const young=palette(['#5f3338','#4b353a','#674140','#633b3e','#5c393c']);
 const shade=palette(['#492731','#4c2935','#562a36','#492732','#513037','#47343b']);
 const sun=palette(['#682b42','#783548','#702f44','#86394c','#5f2b40','#694145','#7b483e','#59503b']);
 const petiole=new T.Color('#694248');
 const fruit=palette(['#a32939','#851e2d','#ad303c','#8d2a35']);
 const dot=(b,p,c)=>{const j=b.p.length/3;b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);return j};
 function basis(t){let x=(Math.abs(t.y)>.96?V(0,0,1):UP).clone().cross(t).normalize();return [x,t.clone().cross(x).normalize()]}
 function pipe(curve,sides,co,r0,r1,steps){
  const b=buckets[0],start=b.p.length/3;
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=curve.getPoint(t),d=curve.getTangent(t).normalize(),[u,v]=basis(d),r=mix(r0,r1,t);
   for(let j=0;j<sides;j++){const a=j*tau/sides;dot(b,p.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)),co)}
   if(i){const a=start+(i-1)*sides;for(let j=0;j<sides;j++){const k=(j+1)%sides;b.i.push(a+j,a+k,a+j+sides,a+k,a+k+sides,a+j+sides)}}
  }
 }
 // Rounded spatulate blade: narrow base, broad shoulders, cambered lamina and curved midrib.
 function leaf(p,dir,size,width,rr,c){
   const b=buckets[1],right=UP.clone().cross(dir).normalize();
   if(right.lengthSq()<.1)right.set(1,0,0);
   right.applyAxisAngle(dir,(rr()-.5)*1.78);const n=dir.clone().cross(right).normalize();
   const bend=(rr()-.44)*.35,twist=(rr()-.5)*.24,side=(rr()-.5)*.26,shape=rr();
   const start=b.p.length/3,ret=dir.clone();
   const terminus=p.clone().addScaledVector(dir,.0024+.0027*rr()).addScaledVector(n,-.00075);
   pipe(new T.LineCurve3(p,terminus),3,petiole,.00029,.00014,1);
   const vert=(t,w)=>{
    const trans=Math.sin(Math.PI*t)*side, arch=Math.sin(Math.PI*t)*(.085+bend*.29)+t*t*bend;
    const shift=(1-t)*.012;
    const point=terminus.clone().addScaledVector(ret,t*size).addScaledVector(right,(w+trans)*width)
      .addScaledVector(n,arch*size-width*(.19+.44*shape)*w*w+size*twist*t*w);
    const color=c.clone().multiplyScalar(.92+.17*t-.08*Math.abs(w)+shift);
    dot(b,point,color);
    b.uv.push(t,.5+.48*w);
   };
   const rows=[[.15,.29],[.37,.71],[.63,1],[.83,.91],[.963,.50]];
   vert(0,0);
   for(const [t,w] of rows){
      const o=w*(.86+.13*shape);
      vert(t,-o*(.93+.10*Math.sin(t*7+shape)));
      vert(t,0);
      vert(t,o*(.94+.10*Math.cos(t*9+shape)));
   }
   vert(1,0);
   b.i.push(start,start+1,start+2,start,start+2,start+3);
   for(let j=0;j<rows.length-1;j++){
      const i=start+1+j*3;
      for(let k=0;k<2;k++)b.i.push(i+k,i+k+3,i+k+4,i+k,i+k+4,i+k+1);
   }
   const i=start+1+(rows.length-1)*3,f=start+1+rows.length*3;
   b.i.push(i,f,i+1,i+1,f,i+2);
 }
 // Genuine branched shoots occupy the volume formerly represented by alpha cards.
 // Small spatulate leaves are dorsiventral, curled, and placed in loose fascicles.
 function detailedSpray(anchor,p,d,ln,width,roll,rr,shadeFactor,detail){
  const u=basis(d)[0].applyAxisAngle(d,roll);
  const c0=p.clone().addScaledVector(d,ln*.49);c0.y+=ln*.16;
  const tip=p.clone().addScaledVector(d,ln);tip.y+=ln*(.07-.15*rr());
  const sprig=new T.QuadraticBezierCurve3(p,c0,tip), bark=at(young,rr());
  if(anchor.distanceToSquared(p)>.0005){
    const mount=anchor.clone().lerp(p,.56);mount.y+=.010;
    pipe(new T.QuadraticBezierCurve3(anchor,mount,p),3,bark,.00087,.00051,2);
  }
  pipe(sprig,3,bark,.00120,.00023,3);
  const count=3+Math.floor(rr()*3)+Number(detail);
  for(let i=0;i<count;i++){
    const t=.11+.86*(i+.92*rr())/count;
    const a=sprig.getPoint(t),td=sprig.getTangent(t).normalize(),sign=i%2?-1:1;
    const axis=td.clone().multiplyScalar(.48+.23*rr()).addScaledVector(u,sign*(.58+rr()*.47)).add(V(0,(rr()-.32)*.49,0)).normalize();
    const length=width*(.36+.38*rr())*(1-.18*t);
    const pivot=a.clone().addScaledVector(axis,length*.52);pivot.y+=length*.13;
    const tiplet=a.clone().addScaledVector(axis,length);
    const twig=new T.QuadraticBezierCurve3(a,pivot,tiplet);
    pipe(twig,3,bark,.00059,.00015,1);
    const count2=2+Math.floor(rr()*3)+Number(detail);
    for(let k=0;k<count2;k++){
      const q=Math.min(.99,.48+.38*(k+.92*rr())/count2+((k===0&&count2>3)?-.27:0));
      const pos=twig.getPoint(q),dir0=twig.getTangent(q),sg=k%2?-1:1;
      const a2=Math.atan2(dir0.z,dir0.x)+sg*(.45+rr()*1.45);
      const dir=P(a2).add(V(0,(rr()-.44)*.81,0)).normalize();
      const f=Math.min(.041,H*(.021+.019*rr()))*(.90+.15*shadeFactor);
      const c=at(shade,rr()).clone().lerp(at(sun,rr()),shadeFactor).multiplyScalar(.86+.28*rr());
      leaf(pos,dir,f,f*(.28+.085*rr()),rr,c);leaves++;
    }
  }
 }
 function berry(p,r,col){
  const b=buckets[2],i=b.p.length/3;
  dot(b,p.clone().add(V(0,-r*1.35,0)),col.clone().multiplyScalar(.74));
  for(let j=0;j<5;j++)dot(b,p.clone().addScaledVector(P(j*tau/5),r*.78),col);
  dot(b,p.clone().add(V(0,r*1.25,0)),col);
  for(let j=0;j<5;j++){const x=i+1+j,y=i+1+(j+1)%5;b.i.push(i,x,y,i+6,y,x);}
 }
 let leaves=0,stems=0,twigs=0,berries=0;
 const caneCount=Math.min([34,33,32][lod],Math.round(17+6*grown+4*density));
 for(let i=0;i<caneCount;i++){
   const r=rng(seed^Math.imul(i+1,901527871));
   const a=shift+i*tau/caneCount+(r()-.5)*.24;
   const dr=P(a),side=P(a+Math.PI*.5),lo=i%6===2||i%7===0,core=i%4===0&&!lo;
   const spread=(lo?.85:core?.57:.83)*(1+.12*Math.sin(a*3+bias)+.10*Math.cos(a*2+bias2))*(.79+.38*r());
   const top=(lo?.29:core?.73:.66)*(.77+.35*r());
   const base=dr.clone().multiplyScalar(half*(.042+.30*r())).addScaledVector(side,(r()-.5)*half*.19);
   const p1=base.clone().addScaledVector(dr,half*spread*(.36+.19*r())).addScaledVector(side,(r()-.5)*half*.34).add(V(0,H*(lo?.27:.49),0));
   const p2=dr.clone().multiplyScalar(half*spread*(.77+.20*r())).addScaledVector(side,(r()-.5)*half*.53);p2.y=H*(top+(lo?.16:.26));
   const end=dr.clone().multiplyScalar(half*spread);end.y=H*top;
   const cane=new T.CubicBezierCurve3(base,p1,p2,end);
   const r0=Math.min(.010,H*(.0038+.004*r())),stemColor=at(bark,r());
   pipe(cane,[6,4,3][lod],stemColor,r0,.001,[11,7,5][lod]);stems++;
   // Leafy, oblique short shoots cover the lower arch and the gaps between canes.
   const filler=rng(seed^Math.imul(i+5,8173163)),cap=Math.round(14+6*density);
   for(let j=0;j<cap;j++){
    const lower=j<7,t=.20+(lower?(j+.74*filler())/7:(j-7+.89*filler())/(cap-7))*(lower?.42:.76);
    const sideSign=(j%2?1:-1);
    const anchor=cane.getPoint(t),source=anchor.clone(),a1=a+sideSign*(.36+1.31*filler());
    if(lower){source.y*=.79+.18*filler();source.addScaledVector(dr,half*(.06+.10*filler()));}
    source.addScaledVector(side,sideSign*half*(.019+.077*filler()));
    const tangent=P(a1).add(V(0,lower?(filler()-.58)*.44:(filler()-.48)*.57,0)).normalize();
    const length=half*(.143+.157*filler())*(.70+.35*density);
    const width=half*(.142+.115*filler())*(.75+.28*density);
    detailedSpray(anchor,source,tangent,length,width,sideSign*(.36+.98*filler()),filler,lower?.25+.17*filler():.46+.37*filler(),!lower&&j%3===0);
   }
   // Low/mid crown has lateral inward-facing ramification, not a hollow radial fan.
   const inside=rng(seed^Math.imul(i+17,84293671));
   if(!lo)for(let k=0;k<5;k++){
    const t=.32+.36*(k+.78*inside())/5,anchor=cane.getPoint(t),left=k%2?-1:1;
    const dir=P(a+left*(1.16+.63*inside())).add(V(0,-.11+.42*inside(),0)).normalize();
    const length=half*(.14+.15*inside());
    detailedSpray(anchor,anchor.clone(),dir,length,half*(.14+.065*inside()),left*(.59+.87*inside()),inside,.26+.46*inside(),false);
   }
   const count=lo?11:core?13:14;
   for(let j=0;j<count;j++){
    const rr=rng(seed^Math.imul(i+11,69069)^Math.imul(j+13,381327));
    if(lod===2&&j%3!==0||lod===1&&j%4===2)continue;
    const t=.18+.78*(j+rr()*.66)/count;
    const root=cane.getPoint(t),tangent=cane.getTangent(t).normalize(),turn=(j%2?-1:1)*(.51+.82*rr());
    const bigger=half*(.14+.15*rr())*(lo?1.12:1)*(1-.24*t);
    const dir=P(a+turn).addScaledVector(tangent,.42).add(V(0,lo?.02:.055,0)).normalize();
    const m=root.clone().addScaledVector(dir,bigger*.51);m.y+=H*(.022+.077*rr());
    const endT=root.clone().addScaledVector(dir,bigger).addScaledVector(side,(rr()-.5)*bigger*.46);endT.y+=H*((rr()-.49)*.16);
    const twig=new T.QuadraticBezierCurve3(root,m,endT);
    if(lod<=1||j%2===0){pipe(twig,lod===0?4:3,at(young,rr()),r0*(.17+.12*rr()),.00032,lod===0?4:2);twigs++;}
    const nodes=5;
    for(let k=0;k<nodes;k++){
     const pr=rng(seed^Math.imul(i+7,15792167)^Math.imul(j+13,4256233)^Math.imul(k+13,953467));
     if(pr()>.70+.30*density)continue;
     const q=.095+.87*(k+pr()*.47)/nodes;
     const a0=twig.getPoint(q),tv=twig.getTangent(q);
     const turn0=Math.atan2(tv.z,tv.x),cluster=2+Math.floor(pr()*3);
     if(lod===0&&k%3===1&&pr()<.53){
       const spike=V((pr()-.5)*.9,-.67,(pr()-.5)*.75).normalize(),sp=a0.clone().addScaledVector(spike,.009+.019*pr());
       pipe(new T.LineCurve3(a0,sp),3,at(young,pr()),.0007,.00009,1);
     }
     if(options.fruit!==false&&q>.48&&pr()<(lod===0?.037:lod===1?.018:0)){
       const f=a0.clone().add(V(0,-.015-pr()*.009,0));pipe(new T.LineCurve3(a0,f),3,at(young,pr()),.00042,.00027,1);berry(f,.0029+.0015*pr(),at(fruit,pr()));berries++;
     }
     for(let l=0;l<cluster;l++){
      const lsign=(k%2?1:-1)*(l%2?1:-1);
      const dir=P(turn0+lsign*(.69+.99*pr())+l*.47).add(V(0,(pr()-.46)*.72,0)).normalize();
      const f=Math.min(.041,half*(.021+.027*pr())*(.91+.18*t));
      const p=a0.clone().addScaledVector(dir,l*.0022);
      const mixv=Math.max(0,Math.min(1,.27+.43*t+.19*q-.22*(lo?1:0)+(pr()-.50)*.29));
      const c=at(shade,pr()).clone().lerp(at(sun,pr()),mixv).multiplyScalar(.77+.40*pr());
      leaf(p,dir,f,f*(.25+.085*pr()),pr,c);leaves++;
     }
    }
   }
 }
 // Layered renewal wood. Compact near-ground crown contains upward shoots from arched runners.
 for(let i=0;i<17;i++){
   const r=rng(seed^Math.imul(i+31,19432049)),angle=shift+i*tau/17+(r()-.5)*.51;
   const dr=P(angle),side=P(angle+Math.PI*.5), midCrown=i%3===0;
   const p0=dr.clone().multiplyScalar(half*(.06+.20*r()));
   const ctrl=p0.clone().addScaledVector(dr,half*.30).add(V(0,H*(.24+.12*r()),0));
   const ctrl2=dr.clone().multiplyScalar(half*(.39+.22*r())).add(V(0,H*(.20+.21*r()+.10*midCrown),0)).addScaledVector(side,(r()-.5)*half*.34);
   const tip=dr.clone().multiplyScalar(half*(midCrown?.49:.61+.13*r())).add(V(0,H*(.16+.20*r()+.17*midCrown),0)).addScaledVector(side,(r()-.5)*half*.26);
   const runner=new T.CubicBezierCurve3(p0,ctrl,ctrl2,tip);
   pipe(runner,5,at(bark,r()),(.0023+.0015*r()),.00045,8);stems++;
   const count=7+Math.floor(r()*5);
   for(let j=0;j<count;j++){
    const t=.21+.75*(j+.85*r())/count,sp=j%2?1:-1;
    const at0=runner.getPoint(t);
    const dir=P(angle+sp*(.65+1.04*r())).add(V(0,.01+.43*r(),0)).normalize();
    const length=half*(.14+.15*r());
    detailedSpray(at0,at0.clone(),dir,length,half*(.14+.085*r()),sp*(.42+.85*r()),r,.25+.33*r(),j%6===0);
   }
 }
 // Rounded layered crown: densely foliated short shoots extend across the spaces
 // between the long framework canes. Direction and node spacing vary by each branch.
 const growthColor=new T.Color('#735147');
 for(let i=0;i<Math.round(10+6*density);i++){
   const r=rng(seed^Math.imul(i+407,829180261)),az=shift+i*2.399963+(r()-.5)*.49;
   const dr=P(az),sd=P(az+Math.PI*.5),high=(i%5<2);
   const p0=dr.clone().multiplyScalar(half*(.08+.20*r()));
   const c1=p0.clone().addScaledVector(dr,half*(.24+.19*r())).addScaledVector(sd,(r()-.5)*half*.3).add(V(0,H*(.22+.25*r()),0));
   const c2=dr.clone().multiplyScalar(half*(high?.42:.58+.11*r())).addScaledVector(sd,(r()-.5)*half*.35).add(V(0,H*(high?.78+.06*r():.37+.20*r()),0));
   const ep=dr.clone().multiplyScalar(half*(high?.49+.07*r():.72+.10*r())).add(V(0,H*(high?.68+.12*r():.29+.17*r()),0));
   const stem=new T.CubicBezierCurve3(p0,c1,c2,ep);pipe(stem,5,at(bark,r()),(.0031+.002*r()),.0005,9);stems++;
   const nn=Math.round((8+4*r())*(.73+.26*density));
   for(let j=0;j<nn;j++){
     const t=.26+.72*(j+.85*r())/nn,origin=stem.getPoint(t),dir0=stem.getTangent(t);
     const turn=(j%2?1:-1)*(.68+r()*1.60);
     const axis=P(az+turn).addScaledVector(dir0,.40).add(V(0,-.33+.53*r(),0)).normalize();
     const len=half*(.13+.14*r())*(1-.28*t);
     const c=origin.clone().addScaledVector(axis,len*.51).add(V(0,len*.25,0));
     const end=origin.clone().addScaledVector(axis,len).add(V(0,len*(-.10+.26*r()),0));
     const twig=new T.QuadraticBezierCurve3(origin,c,end);
     const activeBark=at(young,r()).clone().lerp(growthColor,.13+.27*r());
     pipe(twig,3,activeBark,(.0007+.00055*r()),.00016,4);twigs++;
     const n=5+Math.floor(r()*3);
     for(let k=0;k<n;k++){
       const q=.11+.87*(k+.70*r())/n,node=twig.getPoint(q),dir=twig.getTangent(q);
       const bp=Math.atan2(dir.z,dir.x),groupPhase=(k%2?1:-1)*(.40+.83*r());
       const cluster=3+Math.floor(r()*3),pigment=at(shade,r()).clone().lerp(at(sun,r()),.26+.56*r());
       if(k%3===0&&r()<.63){
         const tip=node.clone().addScaledVector(V(-dir.z,-.6,dir.x).normalize(),.010+.006*r());
         pipe(new T.LineCurve3(node,tip),3,activeBark,.00056,.00006,1);
       }
       for(let l=0;l<cluster;l++){
         const d=P(bp+groupPhase+(l-cluster*.5)*(.57+.32*r())).add(V(0,-.34+.87*r(),0)).normalize();
         const f=Math.min(.040,H*(.019+.019*r()))*(.95+.13*r());
         leaf(node.clone().addScaledVector(dir,l*.0007),d,f,f*(.31+.075*r()),r,pigment.clone().multiplyScalar(.86+.27*r()));
         leaves++;
       }
     }
   }
 }
 const group=new T.Group();group.name='FORMA | Berberis thunbergii Atropurpurea';
 const names=['Arching woody canes','Burgundy spatulate leaves','Sparse red berries','Burgundy short shoots • leaf atlas'];let tri=0;
 for(let j=0;j<buckets.length;j++){
  const data=buckets[j];if(!data.i.length)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3));geo.setIndex(data.i);if(data.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({name:names[j],vertexColors:true,metalness:0,roughness:[.86,.41,.44][j],side:(j===1||j===3)?T.DoubleSide:T.FrontSide});
  if(j===1){const [albedo,normal]=getVeinMaps(T);mat.map=albedo;mat.normalMap=normal;mat.userData.sharedVeins=true;mat.normalScale.set(.44,.44);}
  const m=new T.Mesh(geo,mat);m.name=names[j];m.castShadow=true;m.receiveShadow=true;group.add(m);tri+=data.i.length/3;
 }
 const bbox=new T.Box3().setFromObject(group),size=bbox.getSize(V()),mid=bbox.getCenter(V());
 const dz=D*(.88+.09*(seed%503)/502);
 for(const m of group.children){m.geometry.translate(-mid.x,-bbox.min.y,-mid.z);m.geometry.scale(D/size.x,H/size.y,dz/size.z);m.geometry.computeBoundingSphere();}
 group.userData={species:'Berberis thunbergii Atropurpurea',age,seed,height:H,diameter:D,depth:dz,density,lod,stats:{triangles:tri,drawCalls:group.children.length,leaves,stems,twigs,berries}};
 return group;
}

export function createBarberry(T,options={}){return Number(options.lod||0)>0?createBarberryMobile(T,options):createBarberryHigh(T,options);}

/* Authoritative native replacement for the catalogue barberry for leafy spring/summer.
 * Shared mesh buffers, per-instance material and transform; saved IDs remain untouched.
 */
const barberryTemplates=new WeakMap();
export function barberryDeviceFor({width=1440,height=900,touch=false,tabletDetail=false,compact=false}={}){
 const short=Math.min(width,height);
 return touch?(short<600?'phone':'tablet'):compact?'phone':tabletDetail?'tablet':'desktop';
}
function barberryTemplate(T,variant,lod){
 let cache=barberryTemplates.get(T);
 if(!cache)barberryTemplates.set(T,cache=new Map());
 const key=variant+':'+lod;
 if(!cache.has(key)){
   const seed=[5175,6015,7081][variant-1];
   const g=createBarberry(T,{age:16,seed,height:1.04,diameter:1.68,density:.83,lod});
   cache.set(key,g);
 }
 return cache.get(key);
}
export function createEditorBarberry(T,instance,{season='summer',mode='standard',compact=false,tabletDetail=false,device}={}){
 const g=new T.Group();
 const s=globalThis.screen,w=globalThis.window;
 const touch=Boolean(globalThis.matchMedia?.('(pointer:coarse)').matches||globalThis.navigator?.maxTouchPoints>0);
 const target=device??barberryDeviceFor({width:s?.width||w?.innerWidth,height:s?.height||w?.innerHeight,touch,tabletDetail,compact});
 const profile=target==='phone'?[2,2,2]:target==='tablet'?[1,1,2]:mode==='speed'?[1,2,2]:[0,1,2];
 const limit=(v,min,max,d)=>Number.isFinite(Number(v))&&v!=null?Math.max(min,Math.min(max,Number(v))):d;
 const height=limit(instance.height,.05,30,1.04),diameter=limit(instance.diameter,.10,60,1.68);
 const variant=Math.round(limit(instance.variant,1,3,1));
 let active=null,current=null;
 function set(tier){
   const index=tier==='near'?0:tier==='far'?2:1, lod=profile[index];
   if(lod!==current){
     const tmpl=barberryTemplate(T,variant,lod),next=tmpl.clone(true);
     next.scale.set(diameter/1.68,height/1.04,diameter/1.68);
     next.traverse(m=>{
       if(!m.isMesh)return;
       m.material=m.material.clone();
       m.userData.bundledSharedGeometry=true; // existing scene cleanup skips shared buffers
       if(season==='spring'&&m.material.name.includes('leaves'))m.material.color.setHex(0xf6ffef);
     });
     if(active){
       g.remove(active);
       active.traverse(m=>{if(m.isMesh)m.material.dispose();});
     }
     active=next;current=lod;g.add(next);
     g.userData.formaBarberryLod=lod;
     g.userData.formaBarberryTriangles=tmpl.userData.stats.triangles;
   }
   g.userData.botanicalCurrentLod=tier;
   return tier;
 }
 g.name='FORMA visual · Berberis thunbergii Atropurpurea V4';
 Object.assign(g.userData,{species:'barberry',physicalHeight:height,crownDiameter:diameter,variant,
   botanicalMode:mode,botanicalLod:true,botanicalCompact:compact,formaBarberryDevice:target,formaBarberrySetTier:set});
 set('far');return g;
}
