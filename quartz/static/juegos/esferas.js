/* Modelos 3D de la Luna y el Sol del Atlas de Vero Cosmos (el mismo código que las fichas, copiado de ficha.html).
   VJEsfera(tipo, luz, fija, giro) devuelve dibuja(contexto, ancho, alto) para pintarlos en un <canvas> transparente. */
(function () {
const mkRand = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
let V = { ry: 0, rx: 0, sway: false }
/* ---- esferas con textura procedural: Luna, Saturno y Sol ---- */
function h3(a,b,c){let n=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function vn(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),sz=fz*fz*(3-2*fz);
  const l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(h3(ix,iy,iz),h3(ix+1,iy,iz),sx),l(h3(ix,iy+1,iz),h3(ix+1,iy+1,iz),sx),sy),l(l(h3(ix,iy,iz+1),h3(ix+1,iy,iz+1),sx),l(h3(ix,iy+1,iz+1),h3(ix+1,iy+1,iz+1),sx),sy),sz);
}
function fbm(x,y,z,o){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f,z*f);a*=.5;f*=2}return s}
/* Texturas procedurales de alta resolucion (se calculan una vez) */
function makeTex(fn,W2,H2){
  const t=new Uint8ClampedArray(W2*H2*3);
  for(let j=0;j<H2;j++){const lat=(.5-(j+.5)/H2)*Math.PI,cl=Math.cos(lat),y=Math.sin(lat);
    for(let i=0;i<W2;i++){const lon=((i+.5)/W2-.5)*2*Math.PI,c=fn(cl*Math.sin(lon),y,cl*Math.cos(lon)),o=(j*W2+i)*3;t[o]=c[0];t[o+1]=c[1];t[o+2]=c[2]}}
  return{d:t,w:W2,h:H2};
}
function moonTex(){
  /* albedo + mapa de alturas: de las alturas salen las pendientes que dan relieve a los crateres */
  const W2=1024,H2=512,a=new Float32Array(W2*H2),hh=new Float32Array(W2*H2),mareA=new Float32Array(W2*H2);
  for(let j=0;j<H2;j++){const lat=(.5-(j+.5)/H2)*Math.PI,cl=Math.cos(lat),y=Math.sin(lat);
    for(let i=0;i<W2;i++){
      const lon=((i+.5)/W2-.5)*2*Math.PI,x=cl*Math.sin(lon),z=cl*Math.cos(lon),o=j*W2+i;
      const v=.62+(fbm(x*5,y*5,z*5,5)-.5)*.34+(fbm(x*42,y*42,z*42,2)-.5)*.08;
      const m=fbm(x*1.4+9,y*1.4,z*1.4,4),near=Math.max(0,z*.9+.1),mare=Math.max(0,Math.min(1,(m-.46)*6))*Math.min(1,near*1.7);
      a[o]=v*(1-mare*.5);mareA[o]=mare;
      hh[o]=(fbm(x*16,y*16,z*16,4)-.5)*.0045*(1-mare*.75);
    }}
  const r=mkRand(77),N=2600;
  for(let n=0;n<N;n++){
    const lat=Math.asin(r()*2-1),lon=(r()-.5)*2*Math.PI,rr=.0035+Math.pow(r(),5)*.11,cl=Math.cos(lat),st=.5+.5*r();
    const cx=cl*Math.sin(lon),cy=Math.sin(lat),cz=cl*Math.cos(lon),cosR=Math.cos(rr*1.5);
    const v0=(.5-lat/Math.PI)*H2,u0=(lon/(2*Math.PI)+.5)*W2,dv=Math.ceil(rr*1.55*H2/Math.PI)+1,du=Math.min(W2/2,Math.ceil(rr*1.55*W2/(2*Math.PI*Math.max(.04,cl)))+1);
    const depth=rr*.18*st,rim=rr*.05*st,big=rr>.05;
    for(let j=Math.max(0,Math.floor(v0-dv));j<=Math.min(H2-1,Math.ceil(v0+dv));j++){
      const la=(.5-(j+.5)/H2)*Math.PI,cla=Math.cos(la),ya=Math.sin(la);
      for(let k=-du;k<=du;k++){
        let i=Math.floor(u0)+k;i=((i%W2)+W2)%W2;
        const lo=((i+.5)/W2-.5)*2*Math.PI,dt=cla*Math.sin(lo)*cx+ya*cy+cla*Math.cos(lo)*cz;
        if(dt<=cosR)continue;
        const d=Math.acos(Math.min(1,dt))/rr,o=j*W2+i;
        let dh=0,da=0;
        if(d<.9){const t=d/.9;dh=-depth*(1-t*t)*(1-.15*t)+(big&&d<.14?depth*.55*(1-d/.14):0);da=-.035*st*(1-t*t)}
        else if(d<1.12){const t=(d-1.0)/.12;dh=rim*Math.exp(-t*t*2.2)-depth*Math.max(0,(.98-d)*0);da=.05*st*Math.exp(-t*t*2.5)}
        else if(d<1.5){const t=(1.5-d)/.38;dh=rim*.35*t*t;da=big?.02*st*t:0}
        hh[o]+=dh;a[o]+=da;
      }
    }
  }
  /* pendientes (este y norte) a partir de las alturas */
  const sx=new Float32Array(W2*H2),sy=new Float32Array(W2*H2),dlon=2*Math.PI/W2,dlat=Math.PI/H2;
  for(let j=0;j<H2;j++){
    const cl=Math.max(.05,Math.cos((.5-(j+.5)/H2)*Math.PI)),jn=Math.max(0,j-1),js=Math.min(H2-1,j+1);
    for(let i=0;i<W2;i++){
      const o=j*W2+i,ie=(i+1)%W2,iw=(i+W2-1)%W2;
      sx[o]=(hh[j*W2+ie]-hh[j*W2+iw])/(2*dlon*cl);
      sy[o]=(hh[jn*W2+i]-hh[js*W2+i])/((js-jn)*dlat);
    }
  }
  const t=new Uint8ClampedArray(W2*H2*3);
  for(let o=0;o<W2*H2;o++){const k=Math.max(0,Math.min(1,a[o]))*255;t[o*3]=k;t[o*3+1]=k*.985;t[o*3+2]=k*.95}
  return{d:t,w:W2,h:H2,sx,sy};
}
function saturnTex(){
  return makeTex((x,y,z)=>{
    const lat=Math.asin(y),t=fbm(x*2,y*6,z*2,3);
    const b1=Math.sin(lat*24+t*5)*.5+.5,b2=Math.sin(lat*61+t*9)*.5+.5,n=(fbm(x*7,y*30,z*7,4)-.5)*.28;
    let v=.84+(b1-.5)*.2+(b2-.5)*.08+n;
    const eq=Math.exp(-Math.pow(lat/.22,2));v+=.07*eq;
    v*=1-.33*Math.pow(Math.abs(y),3);
    const mix=Math.max(0,Math.min(1,(b1+n*1.6)));
    return[Math.min(255,(214+30*mix)*v),Math.min(255,(176+36*mix)*v),Math.min(255,(120+40*mix)*v)];
  },768,384);
}
function sunTex(){
  const r=mkRand(5),sp=[];
  for(let i=0;i<6;i++){const lat=(r()-.5)*.8,lon=r()*6.283,rr=.045+r()*.06;sp.push([Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon),rr,Math.cos(rr*2.4)])}
  return makeTex((x,y,z)=>{
    const g=Math.abs(2*vn(x*70,y*70,z*70)-1),g2=Math.abs(2*vn(x*140+3,y*140,z*140)-1);
    let v=.8+(1-g)*.2+(1-g2)*.07+(fbm(x*5,y*5,z*5,3)-.5)*.16;
    for(const q of sp){const dt=x*q[0]+y*q[1]+z*q[2];if(dt>q[4]){const d=Math.acos(Math.min(1,dt))/q[3];v*=d<1?.28+.3*d:1+.12*Math.max(0,(2.4-d)/1.4)}}
    v=Math.max(0,Math.min(1.12,v));return[Math.min(255,255*v),Math.min(255,172*v+14),Math.min(255,62*v)];
  },1024,512);
}
/* anillos de Saturno: perfil por radio (en radios del planeta) */
function ringLUT(){
  const N=900,lut=new Float32Array(N*4),r0=1.2,r1=2.4;
  const cl=x=>Math.max(0,Math.min(1,x));
  for(let i=0;i<N;i++){
    const r=r0+(r1-r0)*i/(N-1),n=vn(r*70,3,7);let a=0,c=[0,0,0];
    if(r>1.24&&r<1.53){a=.14+.14*n;c=[122,110,100]}
    else if(r>=1.53&&r<1.95){a=.8+(n-.5)*.4+.1*Math.sin(r*95);c=[240,216,174]}
    else if(r>=1.95&&r<2.03){a=.05+.06*n;c=[150,140,130]}
    else if(r>=2.03&&r<2.27){a=.64+(n-.5)*.3;c=[214,194,162];if(Math.abs(r-2.21)<.011)a*=.12}
    else if(r>=2.27&&r<2.33){a=.05;c=[165,155,145]}
    const edge=cl(Math.min((r-1.24)/.015,(2.33-r)/.015));
    lut[i*4]=c[0];lut[i*4+1]=c[1];lut[i*4+2]=c[2];lut[i*4+3]=cl(a)*(r>1.24&&r<2.33?Math.max(edge,.0):0);
  }
  return{lut,N,r0,r1};
}
/* lock: la luz va fija a la esfera (Luna): al girarla se ve la cara iluminada que no mira hacia nosotros */
function sphereRender(kind,L,lock){
  const tex=TEXFN[kind]?TEXFN[kind]():kind==='moon'?moonTex():kind==='saturn'?saturnTex():sunTex(),TW=tex.w,TH=tex.h,TD=tex.d,TSX=tex.sx||null,TSY=tex.sy||null;
  const RING=kind==='saturn',span=RING?2.42:1,ring=RING?ringLUT():null,RELIEF=1.5;
  let SZ=0,off=null,oc=null,img=null,px=null,NX=null,NY=null,quality=1,ema=16;
  function setup(n){
    SZ=n;off=document.createElement('canvas');off.width=off.height=n;oc=off.getContext('2d');img=oc.createImageData(n,n);px=img.data;
    NX=new Float32Array(n*n);NY=new Float32Array(n*n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){NX[j*n+i]=((i+.5)/n*2-1)*span;NY[j*n+i]=(1-(j+.5)/n*2)*span}
  }
  return(c,w,h)=>{
    const t0=performance.now();
    const ry=V.ry+(V.sway?Math.sin(performance.now()/2600)*.28:0),rx=V.rx,Rpx=Math.min(w,h)*(RING?.2:.34),cx=w/2,cy=h/2;
    const dpr=devicePixelRatio||1,want=Math.min(720,Math.max(24,Math.round(2*span*Rpx*dpr*quality)));
    if(Math.abs(want-SZ)>8)setup(want);
    const cyy=Math.cos(ry),syy=Math.sin(ry),cxx=Math.cos(rx),sxx=Math.sin(rx),ps=2*span/SZ;
    if(kind==='sun'){c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(cx,cy,Rpx*.92,cx,cy,Rpx*1.75);gr.addColorStop(0,'rgba(255,170,60,.42)');gr.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}
    const nvx=0,nvy=cxx,nvz=sxx,ldn=L[0]*nvx+L[1]*nvy+L[2]*nvz,ringBright=((ldn>0)===(nvz>0))?1:.42;
    /* luz en el sistema del objeto (para el relieve) */
    const ly1=L[1]*cxx+L[2]*sxx,lz1=-L[1]*sxx+L[2]*cxx,lox=lock?L[0]:L[0]*cyy-lz1*syy,loy=lock?L[1]:ly1,loz=lock?L[2]:L[0]*syy+lz1*cyy;
    for(let o=0;o<SZ*SZ;o++){
      const x=NX[o],y=NY[o],q=x*x+y*y,rq=Math.sqrt(q),p4=o*4;
      let pr=0,pg=0,pb=0,pa=0,zs=-9;
      if(rq<1+ps){
        const nz=rq<1?Math.sqrt(1-q):0;zs=nz;
        pa=Math.max(0,Math.min(1,(1-rq)/ps+.5));
        const y1=y*cxx+nz*sxx,z1=-y*sxx+nz*cxx,x2=x*cyy-z1*syy,z2=x*syy+z1*cyy;
        const lon=Math.atan2(x2,z2),lat=Math.asin(Math.max(-1,Math.min(1,y1)));
        /* muestreo bilineal de la textura (sin escalones ni dientes de sierra) */
        const uf=(lon/6.283185+.5)*TW-.5,vf=Math.max(0,Math.min(TH-1,(.5-lat/3.141593)*TH-.5));
        const i0=Math.floor(uf),j0=Math.floor(vf),fu=uf-i0,fv=vf-j0,ia=((i0%TW)+TW)%TW,ib=(ia+1)%TW,ja=j0,jb=Math.min(TH-1,j0+1);
        const w00=(1-fu)*(1-fv),w10=fu*(1-fv),w01=(1-fu)*fv,w11=fu*fv,a00=(ja*TW+ia),a10=(ja*TW+ib),a01=(jb*TW+ia),a11=(jb*TW+ib);
        const r0=TD[a00*3]*w00+TD[a10*3]*w10+TD[a01*3]*w01+TD[a11*3]*w11,g0=TD[a00*3+1]*w00+TD[a10*3+1]*w10+TD[a01*3+1]*w01+TD[a11*3+1]*w11,b0=TD[a00*3+2]*w00+TD[a10*3+2]*w10+TD[a01*3+2]*w01+TD[a11*3+2]*w11;
        let k;
        if(kind==='sun')k=.4+.6*Math.pow(nz,.55);
        else if(TSX){
          /* luna: la normal se inclina segun la pendiente del terreno */
          const sxv=TSX[a00]*w00+TSX[a10]*w10+TSX[a01]*w01+TSX[a11]*w11,syv=TSY[a00]*w00+TSY[a10]*w10+TSY[a01]*w01+TSY[a11]*w11;
          const cl=Math.max(.02,Math.hypot(x2,z2)),ex=z2/cl,ez=-x2/cl,nxx=-y1*x2/cl,nyy=cl,nzz=-y1*z2/cl;
          let Nx=x2-RELIEF*(sxv*ex+syv*nxx),Ny=y1-RELIEF*(syv*nyy),Nz=z2-RELIEF*(sxv*ez+syv*nzz);
          const nl=Math.sqrt(Nx*Nx+Ny*Ny+Nz*Nz)||1,d=(Nx*lox+Ny*loy+Nz*loz)/nl,d0=x2*lox+y1*loy+z2*loz;
          /* terminador suave: la luz se corta segun la inclinacion real de la superficie */
          {const s=Math.max(0,Math.min(1,(d0+.1)/.18));k=(lock?.17:.02)+Math.max(0,Math.min(lock?1.02:1.15,d*(lock?1.02:1.15)))*s*s*(3-2*s)}
        }else{const d=x*L[0]+y*L[1]+nz*L[2];k=.05+Math.max(0,Math.min(1,d*1.2))*.95}
        pr=r0*k;pg=g0*k;pb=b0*k;
        /* Luna: la zona en sombra conserva algo de luz cenicienta (reflejo de la Tierra), algo azulada, para que se distinga */
        if(lock&&TSX){const e=Math.max(0,Math.min(1,(.4-k)/.23));pr*=1-.1*e;pb*=1+.22*e}
      }
      if(RING&&Math.abs(nvz)>.02){
        const zr=-(nvx*x+nvy*y)/nvz,rr=Math.sqrt(q+zr*zr);
        if(rr>ring.r0&&rr<ring.r1){
          const li=((rr-ring.r0)/(ring.r1-ring.r0)*(ring.N-1))|0,ra=ring.lut[li*4+3];
          if(ra>.01){
            let br=ringBright;
            const t1=-(x*L[0]+y*L[1]+zr*L[2]);if(t1>0&&(q+zr*zr-t1*t1)<1)br*=.3;
            const cr=ring.lut[li*4]*br,cg=ring.lut[li*4+1]*br,cb=ring.lut[li*4+2]*br;
            if(pa<=0){pr=cr;pg=cg;pb=cb;pa=ra}
            else if(zr>zs){const A=ra+pa*(1-ra);pr=(cr*ra+pr*pa*(1-ra))/A;pg=(cg*ra+pg*pa*(1-ra))/A;pb=(cb*ra+pb*pa*(1-ra))/A;pa=A}
            else{const A=pa+ra*(1-pa);pr=(pr*pa+cr*ra*(1-pa))/A;pg=(pg*pa+cg*ra*(1-pa))/A;pb=(pb*pa+cb*ra*(1-pa))/A;pa=A}
          }
        }
      }
      px[p4]=pr;px[p4+1]=pg;px[p4+2]=pb;px[p4+3]=pa*255;
    }
    oc.putImageData(img,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(off,cx-span*Rpx,cy-span*Rpx,2*span*Rpx,2*span*Rpx);
    /* calidad adaptable: si el equipo va justo, baja la resolucion; si sobra, la sube */
    const dt=performance.now()-t0;V.dt=dt;ema=ema*.9+dt*.1;
    if(ema>38&&quality>.55)quality=Math.max(.55,quality*.9);else if(ema<20&&quality<1)quality=Math.min(1,quality*1.04);
  };
}


const hechas = {}
/* texturas añadidas desde fuera (otros planetas): VJEsfera.registra('marte', () => VJEsfera.util.makeTex(...)) */
const TEXFN = {}
window.VJEsfera = function (kind, L, lock, giro, inc) {
  /* inc: inclinación hacia la cámara (Saturno se ve con los anillos abiertos) */
  const v = { ry: 0, rx: inc || 0, sway: kind === 'moon', speed: giro || 0 }
  let r = null
  return function (c, w, h) {
    const ck = kind + '|' + L.join(',') + '|' + !!lock
    if (!r) r = hechas[ck] || (hechas[ck] = sphereRender(kind, L, lock))
    V = v; r(c, w, h); v.ry += v.speed
  }
}
window.VJEsfera.registra = (kind, fn) => { TEXFN[kind] = fn }
window.VJEsfera.util = { makeTex, fbm, vn, h3, mkRand, moonTex }
})()
