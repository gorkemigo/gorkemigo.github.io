"use strict";
/* Bir iniş, bir gün. Kareler Blender render'ı; su, yazı kırılması, ışık kıpırtısı ve yıldızlar canlı. */
const $ = s => document.querySelector(s), kok = document.documentElement, cv = $("#sahne");
const sakin = matchMedia("(prefers-reduced-motion:reduce)").matches;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x) };

/* ---- içerik ---- */
const NOTLAR = {
  hakkimda: ["Durmuyor", ["Dağınık bir zihnim var, durduğu da pek görülmedi.", "Dört yıl inşaat mühendisliği okudum. Hesap yerinde duruyordu, ben durmuyordum. Hareket eden, görünen, değişen şeylerle daha iyi düşündüğümü fark edince mimarlığa geçtim.", "Şimdi Hatay Mustafa Kemal Üniversitesi'nde birinci sınıftayım. Kalan zamanda bir ozalit ofisinde çalışıyorum, akşamları müzik çalıyorum. Yerdeki kâğıtlar da toplanacak bir gün."]],
  projeler: ["Kapsül", ["Şu an içinde duruyorsun.", "Avluda herkesin geçtiği, kimsenin durmadığı bir yer vardı. Oraya havuz koydum, altına da kendimi.", "Yukarıda insanlar oturuyor, aşağıda biri uyuyor. Birbirlerini görmüyorlar, yalnız ışıkları karışıyor. İlk hâli yuvarlaktı, yatak sığmadı."]],
  kup: ["Yıldızlı Gece", ["Van Gogh'un göğünü 30 santimlik bir kutuya sığdırmaya çalışıyorum. Sığmıyor, güzel olan da o.", "Tek bir noktadan bakınca halkalar birleşiyor. Yarım adım kay, yine dağılıyor. Avludaki harfler gibi. Benim gibi."]],
  cizimler: ["Asılı duruyor", ["Bunları düzene sokmadım. Fotoğraf, kolaj, plan, hepsi aynı duvarda, hepsi hâlâ sürüyor.", "Ozalit ofisinde çalışınca kâğıda saygın artıyor. Atamıyorum."]],
  muzik: ["Kafama göre", ["Klasörlerimin adı bu. Kafama göre, kafama göre 2, kafama göre 3, kafama göre 4, karışık kaset.", "Çalan parçanın adı Nocturnal Underwater, bu oda için yapıldı. Yanında Daft Punk ve Massive Attack duruyor, duvarda da Fatih Akın."]]
};
const VAKIT = [[.30, "sabah"], [.58, "öğle"], [.84, "ikindi"], [2, "gece"]];
/* yerler render'dan ölçüldü */
const YER = {
  yatay: { hakkimda: [.30, .735], projeler: [.645, .895], cizimler: [.462, .462], kup: [.587, .43], muzik: [.535, .775] },
  dikey: { hakkimda: [.30, .655], projeler: [.40, .775], cizimler: [.52, .51], kup: [.875, .475], muzik: [.79, .675] }
};
const CANLI = { yatay: [.19, .29, .43, .60], dikey: [.13, .37, .55, .55] }, KARE_F = 32, VURUS = 86 / 60;

/* ---- kareler: sıkışık halde bekler, yalnız yakındakiler çözülür ---- */
let takim, SET;
const kare = new Map(), sira = [];
let ucus = 0;
function url(y) { return (window.KARE_VERI && KARE_VERI[y]) || "kare/" + y }
function iste(y, once) {
  let k = kare.get(y); if (k) return k;
  k = { y, im: null, blob: null, durum: 0, son: 0 }; kare.set(y, k);
  const q = /\/(\w+)\/(\w+)\./.exec(y); k.tip = q[1]; k.no = +q[2] || 0; sira.push(k); pompala(); return k
}
const yer = { tip: "yol", i: 0, yon: 1 };
function puan(k) {
  const kaba = k.no % 8 === 0 ? 0 : k.no % 4 === 0 ? 1 : k.no % 2 === 0 ? 2 : 3;
  if (k.tip === "isik" || k.tip === "canli") return S > 2.5 ? 20 : 260;
  if (k.tip !== yer.tip) return (k.tip === "cati" && S > E.oda ? 60 : 330) + kaba * 100;
  const d = (k.no - yer.i) * yer.yon; if (d >= -1 && d <= 10) return 25 + d;
  return kaba * 100 + Math.min(90, Math.abs(d) * (d < 0 ? .6 : .3))
}
function pompala() {
  while (ucus < (miniBitti ? 14 : 3) && sira.length) {
    let e = 0, ep = 1e9; for (let i = 0; i < sira.length; i++) { const p = puan(sira[i]); if (p < ep) { ep = p; e = i } }
    const k = sira.splice(e, 1)[0]; ucus++;
    fetch(url(k.y)).then(r => { if (!r.ok) throw r.status; return r.blob() }).then(b => { k.blob = b; k.durum = 1 }).catch(() => { k.dene = (k.dene || 0) + 1; if (k.dene < 6 && kare.get(k.y) === k) setTimeout(() => { sira.unshift(k); pompala() }, 300 * 2 ** k.dene); else k.durum = -1 }).finally(() => { ucus--; pompala() })
  }
}
let saat = 0;
function coz(k) {
  k.son = ++saat; if (k.im || k.durum !== 1) return;
  k.durum = 2; createImageBitmap(k.blob).then(b => { k.im = b; k.durum = 1; buda() }).catch(() => { k.durum = -1 })
}
function buda() {
  const a = [...kare.values()].filter(k => k.im); if (a.length < 44) return;
  a.sort((p, q) => p.son - q.son).slice(0, a.length - 36).forEach(k => { k.im.close(); k.im = null })
}
const fad = i => `${takim}/canli/${i}.webp`;
const yad = i => `${takim}/yol/${String(i).padStart(3, "0")}.webp`, cad = i => `${takim}/cati/${String(i).padStart(3, "0")}.webp`, iad = i => `${takim}/isik/${i === SET.isik ? "gece" : String(i).padStart(2, "0")}.webp`;
function komsu(ad, i, yon, son) {                // i'den son'a doğru ilk çözülmüş kare; yolda inmiş olanı çözdürür
  let istendi = 0; for (let j = i; yon > 0 ? j <= son : j >= son; j += yon) { const k = kare.get(ad(j)); if (!k) continue; if (k.im) { k.son = ++saat; return [k, j] } if (k.blob && istendi < 2) { coz(k); istendi++ } }
  return null
}

/* bütün yolun küçük kopyası: tek dosya, ilk o iner; keskin kare gelene dek onun yerine durur */
let mini = {}, miniOran = 0, miniBitti = false;
async function miniAl(t) {                       // indikçe açılır: baştaki kareler paketin sonunu beklemez
  const bu = mini = {}, l = []; miniOran = 0; miniBitti = false;
  for (const tip in KARELER[t].mini) for (const [no, a, n] of KARELER[t].mini[tip]) l.push({ tip, no, a, n });
  const top = l.reduce((a, q) => a + q.n, 0); let i = 0;
  for (let n = 0; n < 8 && i < l.length; n++) try {
    const r = await fetch(`kare/${t}/mini.bin`); if (!r.ok) throw r.status; const o = r.body.getReader(), d = new Uint8Array(top); let al = 0;
    for (; ;) {
      const { done, value } = await o.read(); if (bu !== mini) { o.cancel().catch(() => { }); return } if (done) break; d.set(value, al); al += value.length; miniOran = Math.max(miniOran, al / top);
      for (; i < l.length && l[i].a + l[i].n <= al; i++) { const q = l[i], im = await createImageBitmap(new Blob([d.subarray(q.a, q.a + q.n)], { type: "image/webp" })); if (bu !== mini) return; (bu[q.tip] ||= []).push({ y: `mini/${t}/${q.tip}/${q.no}`, no: q.no, im }) }
    }
    if (al < top) throw "eksik"
  } catch { await new Promise(r => setTimeout(r, 400 * (n + 1))); if (bu !== mini) return }
  miniBitti = true; pompala()
}
function miniCift(tip, x, alt, ust) {
  const l = mini[tip]; if (!l) return null; let a = null, b = null; for (const k of l) { if (k.no < alt || k.no > ust) continue; if (k.no <= x) a = k; else { b = k; break } }
  a = a || b; b = b || a; return a && [[a, a.no], [b, b.no]]
}

/* ---- webgl ---- */
const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
if (!gl) { document.body.classList.add("glsiz"); $("#bekle p").textContent = "Bu tarayıcı suyu çizemiyor. Güncel bir tarayıcıyla açar mısın?"; throw new Error("webgl2 yok") }
const yuzer = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
gl.getExtension("OES_texture_float_linear");
const VS = `#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const DALGA = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D h;uniform vec2 px,oran;uniform vec4 d[4];
void main(){vec4 c=texture(h,v);float s=texture(h,v+vec2(px.x,0)).r+texture(h,v-vec2(px.x,0)).r+texture(h,v+vec2(0,px.y)).r+texture(h,v-vec2(0,px.y)).r;
float y=(s*.5-c.g)*.984;for(int i=0;i<4;i++){float r=length((v-d[i].xy)*oran);y+=d[i].w*exp(-r*r/(d[i].z*d[i].z));}o=vec4(clamp(y,-2.,2.),c.r,0,1);}`;
const CIZ = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,A1,B0,B1,H,Y,F0,F1;uniform vec4 fb;uniform vec3 ff;uniform float fm,fv,bas,tiz,oz,cn;uniform vec2 ozm;uniform vec4 gv;uniform vec3 ck;uniform mat3 cr;uniform vec2 co;uniform float am,bm,bw,su,t,gren,pir,yaz,yildiz,dalgaVar,sabah,ak;uniform vec2 ek,kare,hp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 kapla(vec2 u){float e=ek.x/ek.y,k=kare.x/kare.y;vec2 s=e>k?vec2(1,k/e):vec2(e/k,1);return (u-.5)*s+.5;}
float kos(vec2 p){float c=0.;mat2 m=mat2(.8,-.6,.6,.8);for(int i=0;i<3;i++){p=m*p*1.35+vec2(t*.11,-t*.07);vec2 q=p+.55*sin(p.yx*1.7+t*.45);c+=pow(1.-abs(sin(q.x)*cos(q.y)),5.);}return c/3.;}
vec3 al(vec2 u){vec2 q=vec2(u.x,1.-u.y);vec3 a=mix(texture(A,q).rgb,texture(A1,q).rgb,am);if(bw>0.){vec3 b=mix(texture(B0,q).rgb,texture(B1,q).rgb,bm);a=mix(a,b,bw);}return a;}
vec3 kr(sampler2D s,float i,vec2 p){vec2 k=vec2(mod(i,8.),floor(i/8.));return texture(s,(k+p)/vec2(8.,4.)).rgb;}
vec3 fark(sampler2D s,vec2 p){return mix(kr(s,ff.x,p),kr(s,ff.y,p),ff.z)-kr(s,0.,p);}
vec3 sahne(vec2 u){vec3 a=al(u);if(fv>0.){vec2 p=(u-fb.xy)/(fb.zw-fb.xy);if(p.x>0.&&p.y>0.&&p.x<1.&&p.y<1.){p.y=1.-p.y;vec2 e=smoothstep(vec2(0),vec2(.03),p)*smoothstep(vec2(0),vec2(.03),1.-p);p=clamp(p,.004,.996);a+=mix(fark(F0,p),fark(F1,p),fm)*fv*bw*e.x*e.y;}}return a;}
float isk(vec2 u){return dot(sahne(u),vec3(.35,.5,.15));}
void main(){
 vec2 g=vec2(0);
 if(su>0.){
  if(dalgaVar>.5){vec2 a=hp*1.5;float q=texture(H,v+a).r,w=texture(H,v+vec2(-a.x,a.y)).r,e=texture(H,v+vec2(a.x,-a.y)).r,z=texture(H,v-a).r;g=vec2(q+e-w-z,q+w-e-z)*.5;}
  vec2 p=v*vec2(ek.x/ek.y,1.)*5.;
  g+=.05*vec2(cos(p.x*1.3+p.y*.7+t*.7)+.6*cos(p.x*2.9-p.y*1.9-t*1.1),cos(p.y*1.5-p.x*.6+t*.6)+.6*cos(p.y*3.1+p.x*1.7+t*.9));
  g*=su;}
 vec2 kir=g*.05*vec2(ek.y/ek.x,1.);
 vec2 u=kapla((v+kir-.5)*(1.-.010*bas*(1.-su*.5))+.5);
 vec3 c=sahne(u);
 if(su>0.){vec3 c2=al(kapla(v+kir*1.16));c.b=mix(c.b,c2.b,.8);}
 if(yildiz>0.){vec2 s=(v+kir*1.6)*ek/ek.y*46.;vec2 id=floor(s),f=fract(s)-.5;float r=h1(id);if(r>.86){vec2 of=(vec2(h1(id+3.1),h1(id+7.7))-.5)*.7;float d=length(f-of);float b=(r-.86)/.14;c+=yildiz*vec3(1.,.95,.86)*smoothstep(.07+.05*b,0.,d)*(.35+.65*b)*(.7+.3*sin(t*(1.+3.*h1(id+1.7))+r*40.));}}
 if(sabah>0.){vec2 k=(v+kir*2.2)*vec2(ek.x/ek.y,1.);float a=kos(k*7.),b=kos(k*3.1+9.);vec3 w=pow(c,vec3(1.25))*vec3(.50,.93,1.0)*1.32;w+=vec3(.75,1.,.95)*(pow(a,1.3)*.42+b*.16);w=mix(w,vec3(.36,.47,.72),.20*smoothstep(.15,.75,.5+.5*sin(k.x*2.1+k.y*1.3+t*.12)));c=mix(c,w,sabah);}
 if(yaz>0.){vec4 y=texture(Y,vec2(v.x+kir.x*1.7,1.-v.y-kir.y*1.7));float yg=0.;for(int i=0;i<12;i++){float n=float(i)*2.399,m=sqrt(float(i)+.5)*.0042;yg+=texture(Y,vec2(v.x+kir.x*2.4-.005,1.-v.y-kir.y*2.4-.014)+m*vec2(cos(n)*ek.y/ek.x,sin(n))).a;}c*=1.-.34*yg/12.*yaz*(1.-y.a);c=mix(c,y.rgb/max(y.a,.001),y.a*yaz);}
 if(su>0.){vec3 n=normalize(vec3(-g*2.2,1.));float s=pow(max(dot(n,normalize(vec3(-.45,.6,.75))),0.),42.);c+=vec3(1.,.97,.9)*s*.8*su;c*=1.+.6*(g.y-g.x)*su;}
 if(pir>0.){float l=dot(c,vec3(.3,.5,.2));float m=smoothstep(.80,.97,l);c*=1.+m*pir*(kos(kapla(v)*vec2(kare.x/kare.y,1.)*15.)-.42)*(.55+1.1*bas);}
 if(bw>0.||cn>0.){float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float d=(mx-mn)*smoothstep(.45,.95,mx);c+=c*d*bas*1.5*max(bw,cn);c+=c*bas*.10;}
 if(cn>0.){vec3 y=cr*vec3((v-.5)*co,-1.);if(y.z<0.){vec2 g2=ck.xy+y.xy*(-ck.z/y.z)-vec2(-.1,.2);float q2=length(g2*vec2(1.,1.12));float f=0.;for(int i=0;i<3;i++){float h=q2-tiz*5.-float(i)*5.;f+=exp(-h*h*3.)*exp(-(tiz*5.+float(i)*5.)*.13);}f*=smoothstep(1.9,2.6,q2);c+=cn*(c*2.4+.03)*vec3(1.,.72,.42)*f*(.35+bas);}}
 c=mix(c,vec3(.80,.90,.88),ak);
if(oz>0.){vec2 as=vec2(ek.x/ek.y,1.),w=(v-ozm)*as;float an=atan(w.y,w.x);float R=oz*2.3,e=length(w)+.05*sin(an*5.+t*.8)*sin(an*3.-t*.5);float ic=smoothstep(R,R-.05,e);
  if(ic>0.){vec2 x=vec2(1.3/ek.x*1.2,0.),yy=vec2(0.,1.3/ek.y*1.2);float a=isk(u-x+yy),b=isk(u+yy),d=isk(u+x+yy),f=isk(u-x),h=isk(u+x),i=isk(u-x-yy),j=isk(u-yy),k=isk(u+x-yy);
   float G=length(vec2(d+2.*h+k-a-2.*f-i,a+2.*b+d-i-2.*j-k));float ln=smoothstep(.05,.30,G);float l=dot(c,vec3(.3,.5,.2));
   vec2 gp=v*ek/ek.y*22.;vec2 gg=abs(fract(gp)-.5);float iz=smoothstep(.485,.5,max(gg.x,gg.y))*.10;float kg=h1(floor(v*ek*.5))*.05+.03*sin(v.y*ek.y*.02+t*.3);
   vec3 m=mix(vec3(.012,.060,.36),vec3(.05,.17,.62),l*.8+kg)+iz+vec3(.80,.89,1.)*ln*(.62+.5*bas)*(1.-.86*smoothstep(gv.x-.05,gv.x,v.x)*smoothstep(gv.z+.05,gv.z,v.x)*smoothstep(gv.y-.05,gv.y,v.y)*smoothstep(gv.w+.05,gv.w,v.y));c=mix(c,m,ic);}
  float kn=exp(-pow((e-R)*16.,2.));c+=vec3(.55,.75,1.)*kn*.9*step(oz,.985);}
 vec2 q=v-.5;c*=1.-.34*dot(q,q)*(1.-.7*bw);
 c+=(h1(v*ek+fract(t)*61.)-.5)*gren;
 o=vec4(c,1);}`;
function prog(fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
  gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a) } return { p, u }
}
const PD = prog(DALGA), PC = prog(CIZ); gl.bindVertexArray(gl.createVertexArray());
function doku() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t }
const T = { A: doku(), A1: doku(), F0: doku(), F1: doku(), B0: doku(), B1: doku(), Y: doku() }, dolu = {};
function koy(ad, k) { if (!k || dolu[ad] === k.y) return; gl.bindTexture(gl.TEXTURE_2D, T[ad]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k.im); dolu[ad] = k.y; if (ad === "A") boy = [k.im.width, k.im.height] }
let boy = [16, 9], W = 1, H = 1, hav = [], hw = 1, hh = 1;
function havuzKur() {
  hav.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f) }); hav = []; if (!yuzer) return;
  const o = W / H; hh = Math.round(o > 1 ? 288 : 460); hw = Math.round(hh * o);
  for (let i = 0; i < 2; i++) {
    const t = doku(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, hw, hh, 0, gl.RGBA, gl.HALF_FLOAT, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { hav = []; break } gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); hav.push({ t, f })
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
}
/* suyun dibindeki yazı */
const yz = document.createElement("canvas"); let yazan = "";
function yaziYaz(ne) {
  const a = ne + W + "x" + H; if (yazan === a) return; yazan = a;
  yz.width = W; yz.height = H; const x = yz.getContext("2d"), dik = H > W; x.clearRect(0, 0, W, H); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fbf6ea";
  const st = ne === "ad" ? (dik ? ["Görkem", "Özçelik"] : ["Görkem Özçelik"]) : (dik ? ["Başladığın", "suyun", "altındasın"] : ["Başladığın suyun", "altındasın"]);
  let b = 400; x.font = `${b}px Marcellus`; x.letterSpacing = "-8px"; const en = Math.max(...st.map(s => x.measureText(s).width));
  b = Math.min(b * W * (dik ? .84 : ne === "ad" ? .74 : .60) / en, H * .3); x.font = `${b}px Marcellus`; x.letterSpacing = -b * .02 + "px";
  const sa = b * 1.0, y0 = H * .5 - sa * (st.length - 1) / 2 + b * .30; st.forEach((s, i) => x.fillText(s, W / 2, y0 + i * sa));
  gl.bindTexture(gl.TEXTURE_2D, T.Y); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, yz)
}

/* ---- kaydırma -> yol ---- */
/* ekran boyu cinsinden: açılışta bekle, in, odada kal, yukarı bak, bekle */
const E = { bas: .2, oda: 5.0, cik: 7.2, son: 9.0, dal: 9.7, cati: 12.4 };
let hedefS = 0, S = 0, isik = .35, isikH = .35, elle = false, sonEl = 0;
function yolU(s) { const n = SET.yol - 1, a = SET.oda / n, b = (SET.oda + 1) / n; return s < E.bas ? 0 : s < E.oda ? a * (s - E.bas) / (E.oda - E.bas) : s < E.cik ? (s < (E.oda + E.cik) / 2 ? a : b) : kis(b + (1 - b) * (s - E.cik) / (E.son - E.cik)) }
const olay = [];
function damla(x, y, r, g) { if (olay.length < 24) olay.push([x, 1 - y, r, g]) }
let fx = -1, fy = -1;
addEventListener("pointermove", e => {
  const x = e.clientX / innerWidth, y = e.clientY / innerHeight; if (fx >= 0) { const v = Math.hypot(x - fx, y - fy); if (v > .002) damla(x, y, .028, Math.min(.16, .03 + v * 2)) } fx = x; fy = y;
  if (document.body.classList.contains("odada") && !$("#not").open) { isikH = kis((x - .06) / .88); elle = true; sonEl = performance.now() }
}, { passive: true });
addEventListener("pointerdown", e => damla(e.clientX / innerWidth, e.clientY / innerHeight, .04, .42), { passive: true });

let olcek = 1, agir = 0;
function olcu() {
  const d = Math.min(devicePixelRatio || 1, 1.5) * olcek, w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w === W && h === H) return;
  W = cv.width = w; H = cv.height = h; yazan = ""; havuzKur(); const y = W / H < .85 ? "dikey" : "yatay"; if (y !== takim) takimKur(y); yerlestir()
}
function takimKur(y) {
  takim = y; SET = KARELER[y]; miniAl(y); kare.forEach(k => k.im && k.im.close()); kare.clear(); sira.length = 0; for (const a in dolu) delete dolu[a];
  for (let i = 0; i < SET.yol; i++) iste(yad(i)); for (let i = 0; i <= SET.isik; i++) iste(iad(i)); for (let i = 0; i < 5; i++) iste(fad(i)); for (let i = 0; i < SET.cati; i++) iste(cad(i))
}
function yerlestir() {
  if (!takim) return; const e = innerWidth / cv.clientHeight, k = SET.en / SET.boy, sx = e > k ? 1 : e / k, sy = e > k ? k / e : 1;
  document.querySelectorAll("#esyalar button").forEach(b => { const [x, y] = YER[takim][b.dataset.k]; b.style.left = kis((x - .5) / sx + .5, .09, .91) * 100 + "vw"; b.style.top = ((y - .5) / sy + .5) * cv.clientHeight + "px" })
}

const duraklar = [...document.querySelectorAll(".durak")], gunes = $("#gunes"), vakit = $("#vakit");
function arayuz(u, odada, disari, c) {
  for (const d of duraklar) d.classList.toggle("acik", d.dataset.oda ? odada : d.dataset.cati ? c > .8 : !disari && u >= +d.dataset.a && u <= +d.dataset.b);
  document.body.classList.toggle("odada", odada); document.body.classList.toggle("indi", u > .06);
  const v = VAKIT.find(q => isik < q[0]);
  if (odada) { const a = Math.PI * (1 - isik); gunes.setAttribute("cx", 60 + 52 * Math.cos(a)); gunes.setAttribute("cy", 40 - 36 * Math.sin(a)); vakit.textContent = v[1] }
  const gece = odada && isik > .86; document.body.classList.toggle("yazili", odada || duraklar.some(d => d.id !== "su" && d.id !== "gok" && d.classList.contains("acik"))); kok.style.setProperty("--renk", gece ? "#f6efe2" : "#2a1f17")
}

/* ---- ses: kendiliğinden başlamaz; düğmeyle ya da setup'a dokununca. Aynı süzgeç: indikçe suyun altı ---- */
let ac, suz, kaz, olcer, veri, muzik, bs = 0, orta = .25; const calan = () => !!muzik && !muzik.paused;
function sesKur() {
  muzik = new Audio("ses/parca.mp3"); muzik.loop = true; muzik.preload = "auto"; ac = new AudioContext(); suz = ac.createBiquadFilter(); suz.type = "lowpass"; suz.Q.value = .8; suz.frequency.value = 9000; kaz = ac.createGain(); kaz.gain.value = 0; olcer = ac.createAnalyser(); olcer.fftSize = 1024; olcer.smoothingTimeConstant = .55; veri = new Uint8Array(512);
  const k = ac.createMediaElementSource(muzik); k.connect(olcer); k.connect(suz).connect(kaz).connect(ac.destination)
}
async function cal(ac_) {
  if (!muzik) sesKur(); if (ac_) { await ac.resume(); try { await muzik.play() } catch { ac_ = false } kaz.gain.setTargetAtTime(.8, ac.currentTime, .5) } else { kaz.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => { if ($("#ses").getAttribute("aria-pressed") === "false") muzik.pause() }, 450) }
  document.querySelectorAll("[data-cal]").forEach(b => { b.setAttribute("aria-pressed", ac_); b.textContent = ac_ ? "müziği kapat" : "müziği aç" })
}
document.addEventListener("click", e => { const b = e.target.closest("[data-cal]"); if (b) cal(b.getAttribute("aria-pressed") !== "true") });
document.addEventListener("visibilitychange", () => { if (!ac) return; document.hidden ? ac.suspend().then(() => muzik.pause()) : $("#ses").getAttribute("aria-pressed") === "true" && ac.resume().then(() => muzik.play()) });
function dinle(dt) {
  let h = 0; if (calan()) { olcer.getByteFrequencyData(veri); let a = 0; for (let i = 1; i < 5; i++) a += veri[i] / 1020; orta += (a - orta) * dt * .8; h = kis((a - orta) * 5 + .12) }
  bs += (h - bs) * (1 - Math.exp(-dt * (h > bs ? 26 : 6)))
}

/* ---- döngü ---- */
const DURUM = {}; let onceki = 0, sonrakiDamla = 1.2, hi = 0;
const rs = () => Math.random();
function dongu(ms) {
  requestAnimationFrame(dongu); olcu(); const t = ms / 1000, dt = Math.min(.05, t - onceki); agir = kis(agir + (t - onceki > .024 ? 1 : -.6), 0, 60); if (agir >= 45 && olcek > .6) { olcek *= .8; agir = 0 } onceki = t;
  hedefS = scrollY / cv.clientHeight; S += (hedefS - S) * (sakin ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(hedefS - S) < .0004) S = hedefS;
  const u = yolU(S), odada = S > E.oda - .12 && S < E.cik + .02, disari = S > E.dal, c = kis((S - E.dal) / (E.cati - E.dal)), ad = disari ? cad : yad, n = disari ? SET.cati : SET.yol, x = (disari ? c : u) * (n - 1), i = Math.floor(x + 1e-6);
  yer.tip = disari ? "cati" : "yol"; yer.i = i; yer.yon = hedefS >= S ? 1 : -1;
  const ileri = 7 + Math.min(12, Math.round(Math.abs(hedefS - S) * 40)); for (let d = -3; d <= ileri; d++) { const j = i + (hedefS >= S ? d : -d); if (j >= 0 && j < n) coz(iste(ad(j), true)) }
  if (S > E.son - .6 && !disari) for (let j = 0; j < 3; j++) coz(iste(cad(j), true));
  const kesim = !disari && SET.oda, alt = kesim && i > kesim ? kesim + 1 : 0, ust = kesim && i <= kesim ? kesim : n - 1;
  let p0 = komsu(ad, i, -1, alt), p1 = komsu(ad, Math.min(i + 1, ust), 1, ust), am = 0;
  if (!p0 || (!p1 && x > p0[1]) || (p1 && p1[1] - p0[1] > 8)) { const m = miniCift(disari ? "cati" : "yol", x, alt, ust); if (m) [p0, p1] = m }
  if (p0 || p1) { p0 = p0 || p1; p1 = p1 || p0; const a = p0[0], b = p1[0]; if (dolu.A1 === a.y || dolu.A === b.y) { [T.A, T.A1] = [T.A1, T.A];[dolu.A, dolu.A1] = [dolu.A1, dolu.A] } koy("A", a); koy("A1", b); am = p1[1] > p0[1] ? kis((x - p0[1]) / (p1[1] - p0[1])) : 0 }
  /* odadaki güneş: el değmezse kaydırmayla ilerler */
  const od = kis((S - E.oda) / (E.cik - E.oda)); if (!odada) elle = false; if (!elle) isikH = .35 + yum(.05, .75, od) * .65; else if (od > .74) isikH = Math.max(isikH, yum(.74, .9, od));
  isik += (isikH - isik) * (1 - Math.exp(-dt * 5)); let bw = 0, bm = 0;
  if (S > E.oda - 1.2 && S < E.cik + .5) {
    const m = SET.isik - 1, g = isik < .84 ? isik / .84 * m : m + yum(.84, .95, isik), a = kis(Math.floor(g), 0, m), b = Math.min(a + 1, m + 1); bm = g - a;
    for (let d = -2; d <= 3; d++) if (a + d >= 0 && a + d <= m + 1) coz(iste(iad(a + d), true));
    const k0 = kare.get(iad(a)), k1 = kare.get(iad(b));
    if (k0.im && k1.im) { if (dolu.B1 === k0.y || dolu.B0 === k1.y) { [T.B0, T.B1] = [T.B1, T.B0];[dolu.B0, dolu.B1] = [dolu.B1, dolu.B0] } koy("B0", k0); koy("B1", k1) }
    if (dolu.B0 && dolu.B1) bw = yum(E.oda - .02, E.oda + .16, S) * (1 - yum(E.cik - .22, E.cik, S))
  }
  /* figür: müzik çalıyorsa vuruşta, yoksa ağır ağır */
  dinle(dt); let fv = 0; const fz = ((calan() ? (muzik.currentTime * VURUS + .0) / 4 : t / 5.6) % 1) * KARE_F, q0 = isik < .84 ? isik / .84 : 1, dn = [0, .324, .662, 1]; let li = dn.findIndex((z, j) => q0 < (dn[j + 1] ?? 9)); if (li < 0) li = 3; let fm = li < 3 ? (q0 - dn[li]) / (dn[li + 1] - dn[li]) : yum(.84, .95, isik);
  if (S > E.oda - 1.5 && S < E.cik + .3) { for (let j = 0; j < 5; j++) coz(iste(fad(j), true)); const k0 = kare.get(fad(li)), k1 = kare.get(fad(li + 1)); if (k0.im && k1.im) { if (dolu.F1 === k0.y || dolu.F0 === k1.y) { [T.F0, T.F1] = [T.F1, T.F0];[dolu.F0, dolu.F1] = [dolu.F1, dolu.F0] } koy("F0", k0); koy("F1", k1); fv = sakin ? 0 : 1 } }
  ozH += ((ozAc ? 1 : 0) - ozH) * (1 - Math.exp(-dt * (ozAc ? 2.6 : 4.5))); if (Math.abs(ozH - (ozAc ? 1 : 0)) < .002) ozH = ozAc ? 1 : 0;
  const dal = Math.exp(-(((S - E.dal) / .16) ** 2)), su = Math.max(1 - yum(.02, .13, u), disari ? 1 - yum(.0, .16, c) : yum(.955, .995, u)) + dal * 2.2, bas = u < .5;
  /* dalga */
  if (su > .01 && hav.length) {
    if (!sakin && t > sonrakiDamla) { damla(.1 + rs() * .8, .1 + rs() * .8, .02 + rs() * .02, .25 + rs() * .25); sonrakiDamla = t + 1.4 + rs() * 2.6 }
    gl.useProgram(PD.p); gl.viewport(0, 0, hw, hh); gl.uniform1i(PD.u.h, 0); gl.uniform2f(PD.u.px, 1 / hw, 1 / hh); gl.uniform2f(PD.u.oran, W / H, 1);
    for (let k = 0; k < 2; k++) { const d = new Float32Array(16); for (let j = 0; j < 4; j++) { const q = olay.shift(); d.set(q || [0, 0, 1, 0], j * 4) } gl.uniform4fv(PD.u.d, d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, hav[hi].t); hi ^= 1; gl.bindFramebuffer(gl.FRAMEBUFFER, hav[hi].f); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  } else olay.length = 0;
  const yaz = bas ? 1 - yum(.012, .06, u) : yum(.972, .998, u) * (1 - yum(E.dal - .35, E.dal - .08, S)); if (yaz > 0) yaziYaz(bas ? "ad" : "son");
  gl.useProgram(PC.p); gl.viewport(0, 0, W, H);
  [["A", T.A], ["A1", T.A1], ["B0", T.B0], ["B1", T.B1], ["H", hav.length ? hav[hi].t : T.Y], ["Y", T.Y], ["F0", T.F0], ["F1", T.F1]].forEach(([a, d], k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, d); gl.uniform1i(PC.u[a], k) }); gl.activeTexture(gl.TEXTURE0);
  const f = (a, x) => gl.uniform1f(PC.u[a], x); f("am", am); f("fv", fv); f("fm", fm); f("bas", sakin ? 0 : bs); f("tiz", (calan() ? muzik.currentTime * VURUS / 2 : t * .22) % 1); f("oz", ozH); f("cn", disari ? yum(.93, 1, c) * (sakin ? 0 : 1) : 0); gl.uniform2f(PC.u.ozm, ozM[0], ozM[1]); if (ozAc) { const q = not.querySelector(".govde").getBoundingClientRect(), h = cv.clientHeight; ozG = [q.left / innerWidth, 1 - q.bottom / h, q.right / innerWidth, 1 - q.top / h] } gl.uniform4f(PC.u.gv, ...ozG); gl.uniform4f(PC.u.fb, ...CANLI[takim]); gl.uniform3f(PC.u.ff, Math.floor(fz), (Math.floor(fz) + 1) % KARE_F, fz % 1); catiKam(); f("bm", bm); f("bw", bw); f("su", su); f("t", sakin ? 0 : t % 600); f("gren", .035); f("pir", sakin ? 0 : yum(.66, .76, u) * (1 - yum(.84, .9, u))); f("yaz", yaz); f("yildiz", disari ? 0 : yum(.95, 1, u)); f("ak", dal * .5); f("dalgaVar", hav.length ? 1 : 0); f("sabah", bas ? su : 0);
  gl.uniform2f(PC.u.ek, W, H); gl.uniform2f(PC.u.kare, ...boy); gl.uniform2f(PC.u.hp, 1 / hw, 1 / hh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  arayuz(u, odada, disari, c);
  if (suz) suz.frequency.setTargetAtTime(disari ? 700 + 13000 * c * c : odada ? 9000 : u > .8 ? 700 : 14000 * Math.pow(.05, yum(.3, .62, u)) + 8000 * yum(.68, .78, u), ac.currentTime, .15);
  window.__d = DURUM; DURUM.S = S; DURUM.x = x; DURUM.g = p0 ? p0[1] + am * (p1[1] - p0[1]) : -1; DURUM.ara = p0 ? p1[1] - p0[1] : -1; DURUM.isik = isik; DURUM.bw = bw
}

/* çatı karesinin kamerası: ışık halkaları yere bu bakışla düşer */
function catiKam() {
  const d = takim === "dikey", e = (d ? 45 : 48) * Math.PI / 180, z = -127 * Math.PI / 180, mm = d ? 24 : 26, ce = Math.cos(e), se = Math.sin(e), cz = Math.cos(z), sz = Math.sin(z), en = SET.en / SET.boy, uz = 36 / mm, kx = d ? uz * en : uz, ky = d ? uz : uz / en, o = W / H, sx = o > en ? 1 : o / en, sy = o > en ? en / o : 1;
  gl.uniform3f(PC.u.ck, -11.6, 8.4, 14.6); gl.uniform2f(PC.u.co, kx * sx, ky * sy); gl.uniformMatrix3fv(PC.u.cr, false, [cz, sz, 0, -sz * ce, cz * ce, se, sz * se, -cz * se, ce])
}

/* ---- notlar ---- */
const not = $("#not"); let ozAc = false, ozH = 0, ozM = [.5, .5], ozG = [2, 2, 3, 3];
document.querySelectorAll("#esyalar button").forEach(b => b.onclick = () => {
  const [h, p] = NOTLAR[b.dataset.k], a = not.querySelector("article"), q = b.getBoundingClientRect(), yap = (e, o) => Object.assign(document.createElement(e), o); ozM = [(q.left + q.width / 2) / innerWidth, 1 - (q.top + q.height / 2) / cv.clientHeight]; ozAc = true;
  const g = yap("div", { className: "govde" }); g.append(...p.map(x => yap("p", { textContent: x })));
  if (b.dataset.k === "muzik") { const d = yap("button", { type: "button", className: "cal" }); d.dataset.cal = ""; d.textContent = calan() ? "müziği kapat" : "müziği aç"; d.setAttribute("aria-pressed", calan()); g.append(d) }
  if (b.dataset.k === "kup") g.prepend(kupKur());
  a.replaceChildren(yap("h3", { textContent: h }), g); not.showModal(); document.body.classList.add("ozalit")
});
not.onclose = () => { ozAc = false; document.body.classList.remove("ozalit") };
$("#kapat").onclick = () => not.close(); not.onclick = e => { if (e.target === not) not.close() };
/* küp: sürükleyince döner */
function kupKur() {
  const c = document.createElement("canvas"), x = c.getContext("2d"), N = 77, im = new Image(); c.width = c.height = 480; c.className = "kup"; c.tabIndex = 0; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Yıldızlı Gece küpü. Sürükleyince ya da ok tuşlarıyla döner."); let k = 0, hz = .16, tut = null;
  const ciz = () => { const i = ((Math.round(k) % N) + N) % N; if (im.complete) x.drawImage(im, (i % 11) * 480, (i / 11 | 0) * 480, 480, 480, 0, 0, 480, 480) }; im.src = window.KUP_VERI || "kup.webp";
  c.onpointerdown = e => { tut = e.clientX; c.setPointerCapture(e.pointerId) }; c.onpointermove = e => { if (tut === null) return; const d = (e.clientX - tut) * .14; k += d; hz = d * .5; tut = e.clientX }; c.onpointerup = c.onpointercancel = () => tut = null; c.onkeydown = e => { if (e.key === "ArrowLeft") k--; else if (e.key === "ArrowRight") k++ };
  (function f() { if (!c.isConnected && im.complete && k) return; if (tut === null) { k += hz; hz += ((sakin ? 0 : .16) - hz) * .03 } ciz(); requestAnimationFrame(f) })(); return c
}
document.querySelectorAll('a[href="#su"]').forEach(a => a.onclick = e => { e.preventDefault(); S = Math.min(S, 1.2); scrollTo(0, 0) });
document.querySelector("#yol").style.height = (E.cati + 1.9) * 100 + "lvh";

/* ---- başla ---- */
addEventListener("resize", yerlestir);
const yaziTipi = document.fonts.load("100px Marcellus", "Görkem Özçelik ğışİ").catch(() => { }).then(() => { yazan = "" });
Promise.race([yaziTipi, new Promise(r => setTimeout(r, 2500))]).then(() => {
  olcu(); const ilk = () => {
    const k = kare.get(yad(0)); if (k.durum === 1) coz(k); const var_ = k.im || mini.yol; kok.style.setProperty("--p", var_ ? 1 : Math.min(.9, miniOran * 8));
    if (var_) { document.body.classList.add("hazir"); requestAnimationFrame(dongu); setTimeout(() => damla(.5, .5, .06, .7), 500) } else setTimeout(ilk, 60)
  }; ilk()
});
