// Inhalt: Mathe 7 (Dreiecke & Vierecke). Engine und Design: ../shared/lern.js, ../shared/lern.css
const even=(f)=>{let r;do r=f();while(r.p%2);return r}; // Produkt gerade -> ganze Ergebnisse

// ---- Fragen-Generatoren: {q, opts?, ans, unit?, why} ----
const SIDES=['gleichseitig','gleichschenklig','ungleichseitig'], ANGLES=['spitzwinklig','rechtwinklig','stumpfwinklig'];
const VIER=['Quadrat','Rechteck','Raute','Parallelogramm','Trapez','Drachen'];
const VBANK=[
 ['4 gleich lange Seiten und 4 rechte Winkel','Quadrat'],['4 Symmetrieachsen','Quadrat'],
 ['Gegenüberliegende Seiten parallel und gleich lang, alle Winkel 90°, Nachbarseiten verschieden lang','Rechteck'],
 ['Diagonalen halbieren sich und sind gleich lang; die Seiten sind nicht alle gleich','Rechteck'],
 ['4 gleich lange Seiten, Diagonalen stehen senkrecht, keine rechten Winkel','Raute'],
 ['Zwei Symmetrieachsen (die Diagonalen), alle Seiten gleich lang, keine rechten Winkel','Raute'],
 ['Gegenüberliegende Seiten parallel und gleich lang, keine rechten Winkel, Nachbarseiten verschieden lang','Parallelogramm'],
 ['Punktsymmetrisch, aber ohne Symmetrieachse','Parallelogramm'],
 ['Genau ein Paar paralleler Seiten','Trapez'],
 ['Zwei Paare benachbarter, gleich langer Seiten; Diagonalen stehen senkrecht; nicht alle Seiten gleich','Drachen'],
 ['Genau eine Symmetrieachse, die durch zwei Ecken (eine Diagonale) geht','Drachen']];
// ---- Figuren (SVG): Dreiecke maßstabsgetreu in der Form, alle anderen nur als Skizze ----
const svgT=(x,y,s,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="14">${s}</text>`;
const svgPoly=p=>`<polygon class="f" stroke-width="2" stroke-linejoin="round" points="${p.map(q=>q.join(',')).join(' ')}"/>`;
const svgDash=(x1,y1,x2,y2)=>`<line class="h" stroke-width="2" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const svgRA=(x,y)=>`<path d="M${x},${y-10}h10v10" fill="none" stroke-width="1.5"/>`; // rechter Winkel
const fig=(b,note='Skizze, nicht maßstabsgetreu')=>`<svg class="m" viewBox="0 0 240 130" width="240" role="img" aria-label="Skizze zur Aufgabe">${b}</svg><div class="sub cap">${note}</div>`;
function triPts(a,b,c){const x=(b*b+c*c-a*a)/(2*c),y=Math.sqrt(Math.max(b*b-x*x,1e-9));
 const x0=Math.min(0,x),x1=Math.max(c,x),s=Math.min(160/(x1-x0),72/y);
 return [[0,0],[c,0],[x,y]].map(([X,Y])=>[+(40+(X-x0)*s).toFixed(1),+(100-Y*s).toFixed(1)]);}
const cen3=P=>[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3];
const away=(p,c,d)=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*d,p[1]+dy/l*d]};
const lab=(o,t)=>svgT(o[0].toFixed(1),(o[1]+5).toFixed(1),t);
const MS='Form maßstabsgetreu, Größe angepasst';
function figTriSides(a,b,c){const P=triPts(a,b,c),m=cen3(P),[A,B,C]=P,mid=(p,q)=>{const o=[(p[0]+q[0])/2,(p[1]+q[1])/2],ex=q[0]-p[0],ey=q[1]-p[1],l=Math.hypot(ex,ey)||1;let nx=ey/l,ny=-ex/l;if(nx*(o[0]-m[0])+ny*(o[1]-m[1])<0){nx=-nx;ny=-ny}const d=8+26*Math.abs(nx);return[o[0]+nx*d,o[1]+ny*d]};
 return fig(svgPoly(P)+lab(mid(B,C),a+' cm')+lab(mid(A,C),b+' cm')+lab(mid(A,B),c+' cm'),MS);}
function figTriAngles(al,be,ga){const r=d=>Math.sin(d*Math.PI/180),P=triPts(r(al),r(be),r(ga)),m=cen3(P);
 return fig(svgPoly(P)+[al,be,ga].map((w,i)=>lab(away(P[i],m,17),w+'°')).join(''),MS);}
const figRect=(a,b)=>fig(svgPoly([[30,25],[160,25],[160,95],[30,95]])+svgT(95,115,a)+svgT(168,65,b,'start'));
const figQuad=a=>fig(svgPoly([[70,20],[150,20],[150,100],[70,100]])+svgT(110,120,a));
const figPara=(a,b)=>fig(svgPoly([[30,95],[155,95],[195,25],[70,25]])+svgT(92,115,a)+svgT(183,65,b,'start'));
const figTrap4=(a,b,c,d)=>fig(svgPoly([[35,95],[185,95],[155,25],[70,25]])+svgT(110,115,a)+svgT(178,65,b,'start')+svgT(112,17,c)+svgT(44,65,d,'end'));
const figRaute=a=>fig(svgPoly([[120,15],[200,60],[120,105],[40,60]])+svgT(172,32,a,'start'));
const figTri=(g,h)=>fig(svgPoly([[30,100],[200,100],[80,25]])+svgDash(80,25,80,100)+svgRA(80,100)+svgT(115,120,g)+svgT(88,84,h,'start'));
const figParaH=(g,h)=>fig(svgPoly([[40,100],[170,100],[220,25],[90,25]])+svgDash(90,25,90,100)+svgRA(90,100)+svgT(105,120,g)+svgT(98,68,h,'start'));
const figTrapH=(a,c,h)=>fig(svgPoly([[30,100],[205,100],[170,25],[80,25]])+svgDash(80,25,80,100)+svgRA(80,100)+svgT(120,120,a)+svgT(125,17,c)+svgT(88,68,h,'start'));
const figDiag=(d,e,f)=>{const P=d?[[120,10],[195,50],[120,112],[45,50]]:[[120,10],[210,60],[120,108],[30,60]],y=d?50:60;
 return fig(svgPoly(P)+svgDash(120,10,120,P[2][1])+svgDash(P[3][0],y,P[1][0],y)+svgRA(120,y)+svgT(120,P[2][1]+15,'e')+svgT(P[1][0]+10,y+5,'f','start'),`e = ${e} · f = ${f} · Skizze, nicht maßstabsgetreu`);};

const G={
 dreieck(){
  if(Math.random()<.5){ const k=rnd(SIDES); let a,b,c;
   if(k==='gleichseitig'){a=b=c=rint(3,9)}
   else if(k==='gleichschenklig'){a=b=rint(4,9);do c=rint(2,2*a-1);while(c===a)}
   else do{[a,b,c]=[rint(3,12),rint(3,12),rint(3,12)].sort((x,y)=>x-y)}while(a===b||b===c||a+b<=c);
   return {q:`Dreieck mit den Seiten ${a} cm, ${b} cm, ${c} cm. Welche Art (nach Seiten)?`,fig:figTriSides(a,b,c),opts:SIDES,ans:k,why:'Gleich lange Seiten zählen: 3 = gleichseitig, 2 = gleichschenklig, 0 = ungleichseitig.'};}
  const k=rnd(ANGLES); let a,b,c;
  do{ if(k==='rechtwinklig'){a=90;b=rint(25,65);c=90-b}
      else if(k==='spitzwinklig'){a=rint(50,80);b=rint(50,80);c=180-a-b}
      else{a=rint(100,150);b=rint(10,175-a);c=180-a-b} }while(c<=0||(k==='spitzwinklig'&&c>=90)||(k==='rechtwinklig'&&b===c));
  const w=shuffle([a,b,c]);
  return {q:`Dreieck mit den Winkeln ${w.join('°, ')}°. Welche Art (nach Winkeln)?`,fig:figTriAngles(...w),opts:ANGLES,ans:k,why:'Größter Winkel: <90° spitz, =90° rechtwinklig, >90° stumpf.'};
 },
 viereck(){ const [t,a]=rnd(VBANK); return {q:`Welches Viereck? „${t}“`,opts:VIER,ans:a,why:`${a}: ${t}.`}; },
 umfang(){
  const a=rint(3,12),b=rint(3,12),c=rint(3,12),d=rint(3,12);
  return rnd([
   ()=>({q:`Rechteck mit a = ${a} cm, b = ${b} cm. Umfang?`,fig:figRect(a+' cm',b+' cm'),ans:2*(a+b),unit:'cm',why:`u = 2·(a+b) = 2·(${a}+${b}) = ${2*(a+b)}`}),
   ()=>({q:`Quadrat mit a = ${a} cm. Umfang?`,fig:figQuad(a+' cm'),ans:4*a,unit:'cm',why:`u = 4·a = ${4*a}`}),
   ()=>{let x,y,z;do{[x,y,z]=[rint(3,12),rint(3,12),rint(3,12)]}while(x+y<=z||x+z<=y||y+z<=x);
    return {q:`Dreieck mit a = ${x} cm, b = ${y} cm, c = ${z} cm. Umfang?`,fig:figTriSides(x,y,z),ans:x+y+z,unit:'cm',why:`u = a+b+c = ${x+y+z}`}},
   ()=>({q:`Parallelogramm mit a = ${a} cm, b = ${b} cm. Umfang?`,fig:figPara(a+' cm',b+' cm'),ans:2*(a+b),unit:'cm',why:`u = 2·(a+b) = ${2*(a+b)}`}),
   ()=>({q:`Trapez mit Seiten ${a} cm, ${b} cm, ${c} cm, ${d} cm. Umfang?`,fig:figTrap4(a+' cm',b+' cm',c+' cm',d+' cm'),ans:a+b+c+d,unit:'cm',why:`Alle vier Seiten addieren = ${a+b+c+d}`}),
   ()=>({q:`Raute mit a = ${a} cm. Umfang?`,fig:figRaute(a+' cm'),ans:4*a,unit:'cm',why:`u = 4·a = ${4*a}`}),
   ()=>({q:`Ein Quadrat hat den Umfang ${4*a} cm. Wie lang ist eine Seite?`,fig:figQuad('a = ?'),ans:a,unit:'cm',why:`a = u : 4 = ${a}`}),
   ()=>({q:`Rechteck: u = ${2*(a+b)} cm, a = ${a} cm. Wie lang ist b?`,fig:figRect(a+' cm','b = ?'),ans:b,unit:'cm',why:`b = u:2 − a = ${a+b} − ${a} = ${b}`}),
  ])();
 },
 flaeche(){
  const a=rint(3,12),b=rint(3,12);
  return rnd([
   ()=>({q:`Rechteck: a = ${a} cm, b = ${b} cm. Flächeninhalt?`,fig:figRect(a+' cm',b+' cm'),ans:a*b,unit:'cm²',why:`A = a·b = ${a*b}`}),
   ()=>{const {g,h}=even(()=>{const g=rint(4,14),h=rint(3,10);return{g,h,p:g*h}});return {q:`Dreieck: Grundseite g = ${g} cm, Höhe h = ${h} cm. Flächeninhalt?`,fig:figTri('g = '+g+' cm','h = '+h+' cm'),ans:g*h/2,unit:'cm²',why:`A = g·h/2 = ${g}·${h}/2 = ${g*h/2}`}},
   ()=>({q:`Parallelogramm: g = ${a} cm, h = ${b} cm. Flächeninhalt?`,fig:figParaH('g = '+a+' cm','h = '+b+' cm'),ans:a*b,unit:'cm²',why:`A = g·h = ${a*b}`}),
   ()=>{const {s,h}=even(()=>{const s=rint(4,16),h=rint(3,10);return{s,h,p:s*h}});const x=rint(1,s-1);return {q:`Trapez: parallele Seiten a = ${x} cm und c = ${s-x} cm, Höhe h = ${h} cm. Flächeninhalt?`,fig:figTrapH('a = '+x+' cm','c = '+(s-x)+' cm','h = '+h+' cm'),ans:s*h/2,unit:'cm²',why:`A = (a+c)/2·h = ${s}/2·${h} = ${s*h/2}`}},
   ()=>{const {e,f}=even(()=>{const e=rint(4,14),f=rint(3,12);return{e,f,p:e*f}});const dr=Math.random()<.5;return {q:`${dr?'Drachen':'Raute'}: Diagonalen e = ${e} cm, f = ${f} cm. Flächeninhalt?`,fig:figDiag(dr,e+' cm',f+' cm'),ans:e*f/2,unit:'cm²',why:`A = e·f/2 = ${e*f/2}`}},
   ()=>{const g=rint(4,12),h=rint(3,9);return {q:`Dreieck: A = ${g*h/2} cm² (g = ${g} cm). Wie groß ist die Höhe h?`,fig:figTri('g = '+g+' cm','h = ?'),ans:h,unit:'cm',why:`h = 2A/g = ${g*h}/${g} = ${h}`}},
   ()=>({q:`Parallelogramm: A = ${a*b} cm², g = ${a} cm. Wie groß ist die Höhe h?`,fig:figParaH('g = '+a+' cm','h = ?'),ans:b,unit:'cm',why:`h = A/g = ${b}`}),
  ])();
 }};
// Hinweis: Höhe-Dreieck mit ungerader g·h ergibt .5-Flächen; Eingabe akzeptiert Komma/Punkt.

// Mathe-Generatoren liefern {q, fig, opts?, ans, unit?, why}; adapt() macht daraus die Standard-Frage der Engine.
const adapt=({q,fig,opts,ans,unit,why})=>({prompt:esc(de(q)),fig,opts:opts&&shuffle(opts),answer:ans,unit,explain:esc(de(why))});
// ---- Inhalte ----
const HOEHE=`<svg class="m" viewBox="0 0 220 100" width="220"><polygon points="20,80 190,80 120,15" fill="none" stroke-width="2"/><line class="h" x1="120" y1="15" x2="120" y2="80" stroke-width="2"/><text x="124" y="52" font-size="14" stroke="none" fill="currentColor">h</text><text x="95" y="96" font-size="14" stroke="none" fill="currentColor">g</text></svg>`;
const TOPICS=[
 {id:'dreieck',title:'Dreiecksarten',icon:'🔺',kann:'… Dreiecke nach Seiten und nach Winkeln benennen.',gen:()=>adapt(G.dreieck()),
  learn:`<ul><li><b>Nach Seiten:</b> gleichseitig (3 gleiche), gleichschenklig (2 gleiche), ungleichseitig.</li><li><b>Nach Winkeln:</b> spitzwinklig (alle &lt;90°), rechtwinklig (ein 90°), stumpfwinklig (ein &gt;90°).</li><li>Winkelsumme immer <b>180°</b>.</li></ul>`},
 {id:'viereck',title:'Vierecksarten',icon:'🟦',kann:'… Quadrat, Rechteck, Raute, Parallelogramm, Trapez und Drachen an ihren Eigenschaften erkennen.',gen:()=>adapt(G.viereck()),
  learn:`<ul><li><b>Quadrat:</b> 4 gleiche Seiten, 4 rechte Winkel.</li><li><b>Rechteck:</b> 4 rechte Winkel.</li><li><b>Raute:</b> 4 gleiche Seiten, Diagonalen senkrecht.</li><li><b>Parallelogramm:</b> 2 Paar parallele Seiten.</li><li><b>Trapez:</b> mind. 1 Paar parallele Seiten.</li><li><b>Drachen:</b> 2 Paar benachbarte gleiche Seiten.</li></ul>Haus der Vierecke: Quadrat ⊂ Rechteck/Raute ⊂ Parallelogramm ⊂ Trapez.`},
 {id:'umfang',title:'Umfang',icon:'📏',kann:'… den Umfang von Drei- und Vierecken berechnen.',gen:()=>adapt(G.umfang()),
  learn:`Umfang = Summe aller Seitenlängen.<div class="formula">Rechteck/Parallelogramm: u = 2·(a+b)</div><div class="formula">Quadrat/Raute: u = 4·a</div><div class="formula">Dreieck: u = a+b+c</div>`},
 {id:'flaeche',title:'Höhen & Flächeninhalt',icon:'🟪',kann:'… Höhe und Flächeninhalt von Dreieck, Parallelogramm, Trapez, Raute und Drachen berechnen.',gen:()=>adapt(G.flaeche()),
  learn:`Die <b>Höhe</b> steht senkrecht (90°) auf der Grundseite.${HOEHE}<div class="formula">Rechteck: A = a·b</div><div class="formula">Parallelogramm: A = g·h</div><div class="formula">Dreieck: A = g·h/2</div><div class="formula">Trapez: A = (a+c)/2·h</div><div class="formula">Raute/Drachen: A = e·f/2</div>Umstellen: h = 2A/g (Dreieck), h = A/g (Parallelogramm).`}];


lern('mathe',{topics:TOPICS});
