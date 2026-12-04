// Inhalt: Geographie 7 (Geographiearbeit 1). Engine und Design: ../shared/lern.js, ../shared/lern.css
// ---------- Zahlen-Parser (Maßstab) ----------
function parseNum(s){
  s=String(s).trim();
  if(!/^\d[\d.,]*$/.test(s)) return NaN;
  if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s=s.replace(/\./g,'').replace(',','.');   // 1.500 oder 1.500,5
  else if(/^\d+(,\d+)?$/.test(s)) s=s.replace(',','.');                              // 1,5 oder 1500
  else if(!/^\d+\.\d+$/.test(s)) return NaN;                                         // 1.5 bleibt Dezimalpunkt
  return parseFloat(s);
}
const UNIT_CM={cm:1,m:100,km:100000};
// liefert die Länge in cm oder NaN; ohne Einheit gilt die geforderte Einheit
function parseDist(str,wantUnit){
  const m=String(str).toLowerCase().trim().match(/^([\d.,]+)\s*(km|cm|m)?$/);
  if(!m) return NaN;
  const n=parseNum(m[1]); if(isNaN(n)) return NaN;
  return n*UNIT_CM[m[2]||wantUnit];
}
// ---------- Koordinaten ----------
const fl = v=>v===0?'0°':`${Math.abs(v)}° ${v>0?'N':'S'}`;
const fo = v=>v===0?'0°':`${Math.abs(v)}° ${v>0?'O':'W'}`;
// "50° N, 8° O" (auch Nord/Ost/E, Dezimalkomma); Toleranz ±1°; liefert {ok,usedE}
function checkCoord(str,lat,lon,tol=1){
  let s=String(str).toLowerCase().replace(/[°º]/g,' ').replace(/(\d),(\d)/g,'$1.$2').replace(/,/g,' ');
  s=s.replace(/\bnord(en)?\b/g,'n').replace(/\bs(ü|ue)d(en)?\b/g,'s').replace(/\bost(en)?\b/g,'o').replace(/\bwest(en)?\b/g,'w').replace(/\s+/g,' ').trim();
  const m=s.match(/^(\d+(?:\.\d+)?) ?([ns]) (\d+(?:\.\d+)?) ?([oew])$/);
  if(!m) return {ok:false};
  const la=(m[2]==='n'?1:-1)*parseFloat(m[1]);
  const lo=(m[4]==='w'?-1:1)*parseFloat(m[3]);
  return {ok:Math.abs(la-lat)<=tol && Math.abs(lo-lon)<=tol, usedE:m[4]==='e'};
}
const CITIES=[['Mainz',50,8],['Kairo',30,31],['Rio de Janeiro',-23,-43],['Sydney',-34,151],['Tokio',36,140],['New York',41,-74],['Moskau',56,38],['Nairobi',-1,37],['Buenos Aires',-35,-58],['Los Angeles',34,-118],['Madrid',40,-4],['Rom',42,12],['Hamburg',54,10],['Peking',40,116],['Kapstadt',-34,18]];
const cstr=(la,lo)=>`${fl(la)}, ${fo(lo)}`;
function coordWrongs(lat,lon){
  const right=cstr(lat,lon);
  const c=[cstr(-lat,lon),cstr(lat,-lon),cstr(-lat,-lon)];
  const sw=[Math.sign(lat||1)*Math.abs(lon),Math.sign(lon||1)*Math.abs(lat)];
  if(Math.abs(sw[0])<=90) c.push(cstr(sw[0],sw[1]));
  [10,-10,5,-5].forEach(d=>{ if(Math.abs(lat+d)<=90) c.push(cstr(lat+d,lon)); c.push(cstr(lat,lon+d)); });
  return [...new Set(c)].filter(x=>x!==right);
}

// ---------- SVG: Gradnetz ----------
function gridQ(){
  const latStart=rint(-6,6)*10, lonStart=rint(-17,13)*10;
  const x0=56,x1=316,y0=14,y1=204;
  let svg=`<svg viewBox="0 0 352 240" role="img" aria-label="Gradnetz mit Punkt P">`;
  for(let i=0;i<4;i++){ const lat=latStart+10*i, y=y1-i*(y1-y0)/3;
    svg+=`<line class="gl${lat===0?' zero':''}" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/><text class="gt lat" x="${x0-6}" y="${y+4}" text-anchor="end" data-y="${y}">${fl(lat)}</text>`; }
  for(let j=0;j<5;j++){ const lon=lonStart+10*j, x=x0+j*(x1-x0)/4;
    svg+=`<line class="gl${lon===0?' zero':''}" x1="${x}" x2="${x}" y1="${y0}" y2="${y1}"/><text class="gt lon" x="${x}" y="${y1+17}" text-anchor="middle" data-x="${x}">${fo(lon)}</text>`; }
  const lat=latStart+5*rint(1,5), lon=lonStart+5*rint(1,7);
  const px=x0+(lon-lonStart)/40*(x1-x0), py=y1-(lat-latStart)/30*(y1-y0);
  svg+=`<circle class="pt" id="P" cx="${px}" cy="${py}" r="6"/><text class="pl" x="${px+9}" y="${py-8}">P</text></svg>`;
  const right=cstr(lat,lon);
  return mc('Welche Koordinaten hat der Punkt P?','Erst die Breite (waagerechte Linien), dann die Länge. Norden ist oben, Osten rechts.',right,pickWrongs(right,coordWrongs(lat,lon)),`P liegt bei <b>${right}</b> (Breite zuerst, dann Länge).`,{fig:svg});
}
// ---------- SVG: Höhenlinien ----------
function hillSvg(pts){
  const mirror=Math.random()<.5, base=rnd([100,200,300,500]), step=rnd([50,100]);
  const H=[0,1,2,3].map(k=>base+step*k);
  const X=x=>mirror?300-x:x;
  let svg=`<svg viewBox="0 0 300 200" role="img" aria-label="Höhenlinien eines Berges">`, ring=[];
  for(let k=0;k<4;k++){ const rx=130-26*k, ry=84-17*k, cx=150+14*k, cy=100; ring.push({rx,ry,cx,cy});
    svg+=`<ellipse class="hl" cx="${X(cx)}" cy="${cy}" rx="${rx}" ry="${ry}"/>`; }
  for(let k=0;k<4;k++){ const r=ring[k];
    svg+=`<rect class="pill" x="${X(r.cx)-20}" y="${r.cy-r.ry-8}" width="40" height="15" rx="4"/><text class="gt hh" x="${X(r.cx)}" y="${r.cy-r.ry+4}" text-anchor="middle">${H[k]} m</text>`; }
  (pts||[]).forEach(([name,k,deg])=>{ const r=ring[k], t=deg*Math.PI/180;
    const x=X(r.cx+r.rx*Math.cos(t)), y=r.cy+r.ry*Math.sin(t);
    svg+=`<circle class="pt" cx="${x}" cy="${y}" r="5"/><text class="pl" x="${x}" y="${y-9}" text-anchor="middle">${name}</text>`; });
  return {svg:svg+'</svg>',H,mirror};
}
// ---------- SVG: Kompassrose ----------
const DIRS=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'];
const OPP={Norden:'Süden',Süden:'Norden',Osten:'Westen',Westen:'Osten',Nordosten:'Südwesten',Südwesten:'Nordosten',Südosten:'Nordwesten',Nordwesten:'Südosten'};
function roseSvg(idx){
  const cx=110,cy=110,a=idx*45*Math.PI/180, dx=Math.sin(a), dy=-Math.cos(a), px=Math.cos(a), py=Math.sin(a);
  let svg=`<svg viewBox="0 0 220 220" role="img" aria-label="Kompassrose mit Pfeil"><circle class="cc" cx="${cx}" cy="${cy}" r="72"/>`;
  for(let i=0;i<8;i++){ const t=i*45*Math.PI/180; svg+=`<line class="sp" x1="${cx}" y1="${cy}" x2="${cx+72*Math.sin(t)}" y2="${cy-72*Math.cos(t)}"/>`; }
  svg+=`<text class="cl" x="110" y="22" text-anchor="middle">N</text><text class="cl" x="203" y="116" text-anchor="middle">O</text><text class="cl" x="110" y="208" text-anchor="middle">S</text><text class="cl" x="17" y="116" text-anchor="middle">W</text>`;
  const tx=cx+64*dx, ty=cy+64*dy;
  svg+=`<line class="ar" x1="${cx}" y1="${cy}" x2="${tx-8*dx}" y2="${ty-8*dy}"/><polygon class="ah" points="${tx},${ty} ${tx-16*dx+7*px},${ty-16*dy+7*py} ${tx-16*dx-7*px},${ty-16*dy-7*py}"/></svg>`;
  return svg;
}

// ---------- Themen ----------
const STD='⚠️ Dieser Teil stammt nicht aus euren Folien. Er wurde mit Schulbuch-Material (Klett), Fachlexika und Schulportalen abgeglichen, nicht mit dem Hamburger Bildungsplan. Bitte mit Heft und Atlas vergleichen.';
const SC=['Physische (topographische) Karte','Politische Karte','Thematische Karte'];
const TOPICS=[
{id:'luft',title:'Schräg- und Senkrechtluftbild',kann:'… den Unterschied zwischen Schrägsicht/Schrägluftbild und Draufsicht/Senkrechtluftbild.',std:true,
 merk:['<b>Senkrechtluftbild (Draufsicht):</b> Aufnahme senkrecht von oben. Man sieht nur den Grundriss, keine Fassaden. Es ist die Grundlage für Stadtpläne und Karten.','<b>Schrägluftbild (Schrägsicht):</b> Aufnahme schräg von oben. Leicht perspektivisch verzerrt, vorn wirkt alles größer als hinten. Dafür sind Fassaden und Bäume gut zu erkennen. Für Karten ist es nicht geeignet.','Vergleichst du dasselbe Motiv in beiden Ansichten: Im Schrägbild erkennst du Gebäude besser, im Senkrechtbild den Grundriss.'],
 gen(){ const L=['Schrägluftbild','Senkrechtluftbild'], SY=['Schrägsicht','Draufsicht'];
  const it=[['Blick genau von oben, wie bei einer Karte.',1,'Das ist die Draufsicht.'],['Blick schräg von oben: Man sieht auch die Seiten (Fassaden) der Häuser.',0,'Von schräg oben sieht man auch die Fassaden.'],['Gegenstände im Vordergrund wirken größer als im Hintergrund.',0,'Beim Schrägbild ändert sich die Größe mit der Entfernung.'],['Man sieht nur den Grundriss der Gebäude, keine Fassaden.',1,'Von senkrecht oben sieht man nur den Grundriss.'],['Das ist die Draufsicht.',1,'Draufsicht = Senkrechtluftbild.'],['Das ist die Schrägsicht.',0,'Schrägsicht = Schrägluftbild.'],['Dieses Bild ist die Grundlage für die Herstellung von Stadtplänen.',1,'Aus Senkrechtluftbildern entstehen Stadtpläne und Karten.'],['Das Bild ist leicht perspektivisch verzerrt. Fassaden und Bäume sind gut zu erkennen.',0,'Schrägbilder zeigen die Seiten der Gebäude, sind aber verzerrt.']];
  const [t,a,e]=rnd(it); return mc(t,'Schräg- oder Senkrechtluftbild?',L[a],[L[1-a]],`<b>${L[a]}</b> (= ${SY[a]}): ${e}`);}},
{id:'sig',title:'Kartenzeichen und Signaturen',kann:'… beschreiben, wie reale Landschaftselemente (Häuser, Straßen, Flüsse, Bäume) zu Kartenzeichen und Signaturen vereinfacht werden.',std:true,
 merk:['Die Wirklichkeit wird vereinfacht und mit <b>Kartenzeichen (Signaturen)</b> dargestellt, damit die Karte übersichtlich bleibt.','<b>Punktsignatur:</b> einzelne Objekte, die im Kartenmaßstab nicht als Grundriss darstellbar sind (z. B. Kirche, Haltestelle). <b>Liniensignatur:</b> linienförmige Objekte wie Straße, Bahnlinie, Fluss. <b>Flächensignatur:</b> flächige Objekte wie Wald oder See, dargestellt mit Farben, Rastern oder Mustern.','Die <b>Legende</b> (Zeichenerklärung) erklärt, was ein Zeichen bedeutet. Unbekannte Zeichen suchst du in der Legende.'],
 gen(){ const T=['Punktsignatur','Liniensignatur','Flächensignatur'];
  const r=Math.random();
  if(r<.5){ const [o,a]=rnd([['eine Kirche',0],['eine Haltestelle',0],['ein Berggipfel (Höhenpunkt)',0],['eine Straße',1],['eine Bahnlinie',1],['ein Fluss',1],['ein Wald',2],['ein See',2],['eine Wiese',2]]);
   return mc(`Wie wird ${o} meist dargestellt?`,'Punkt, Linie oder Fläche?',T[a],T.filter((_,i)=>i!==a),`<b>${T[a]}</b>: ${o[0].toUpperCase()+o.slice(1)} ist ${['ein einzelnes Objekt','ein langgezogenes Objekt','ein flächiges Objekt'][a]}.`);}
  if(r<.7) return mc('Wo findest du die Bedeutung eines unbekannten Kartenzeichens?','','In der Legende (Zeichenerklärung)',['Im Maßstab','Im Gradnetz','Im Register'],'Unbekannte Zeichen suchst du in der Legende.');
  if(r<.8) return mc('Wozu dient die Legende?','','Sie erklärt die Bedeutung der Kartenzeichen',['Sie gibt die Höhe der Berge an','Sie nennt das Jahr der Karte','Sie misst Entfernungen'],'Die Legende erklärt die Kartenzeichen.');
  return mc('Warum werden Landschaftselemente zu Kartenzeichen vereinfacht?','','Damit die Karte übersichtlich und lesbar bleibt',['Damit alle Karten gleich aussehen','Weil die Landschaft sonst nicht auf die Erde passt','Weil Häuser keine echte Form haben'],'Vereinfachen macht die Karte übersichtlich.');}},
{id:'mass',title:'Bedeutung des Maßstabs',kann:'… die Bedeutung des Maßstabs (z. B. 1 : 100 000 oder 1 : 50 000) und weiß, wofür wir eine Maßstabsangabe brauchen.',
 merk:['<b>1 : 25.000</b> heißt: 1 cm auf der Karte = 25.000 cm in der Wirklichkeit (= 250 m = 0,25 km). Beide Zahlen beziehen sich auf dieselbe Einheit.','<b>Merksatz: Erst die Einheiten angleichen.</b>','Die Maßstabsangabe brauchen wir, um aus Strecken auf der Karte die echte Entfernung zu berechnen.','<b>Großer Maßstab</b> (1 : 10.000): kleiner Ausschnitt, viele Details, Gebäude und Wege sichtbar.<br><b>Kleiner Maßstab</b> (1 : 1.000.000): großer Ausschnitt, wenige Details, ganze Regionen sichtbar.','<b>Je kleiner die Zahl hinter dem Doppelpunkt, desto größer der Maßstab.</b>'],
 gen(){ const NS=[10000,25000,50000,100000,500000,1000000], r=Math.random();
  if(r<.35){ const N=rnd(NS); return mc(`Was bedeutet der Maßstab 1 : ${fmt(N)}?`,'',`1 cm auf der Karte = ${fmt(N)} cm in Wirklichkeit`,[`${fmt(N)} cm auf der Karte = 1 cm in Wirklichkeit`,`1 cm auf der Karte = ${fmt(N)} m in Wirklichkeit`,`1 cm auf der Karte = ${fmt(N/10)} cm in Wirklichkeit`],`1 : ${fmt(N)} heißt: 1 cm auf der Karte sind ${fmt(N)} cm = ${fmt(N/100)} m in Wirklichkeit.`);}
  if(r<.6){ const [a,b]=shuffle(NS).slice(0,2), big=Math.min(a,b);
   return mc('Welcher Maßstab ist der größere?','',`1 : ${fmt(big)}`,[`1 : ${fmt(Math.max(a,b))}`],`Je kleiner die Zahl hinter dem Doppelpunkt, desto größer der Maßstab: <b>1 : ${fmt(big)}</b>.`);}
  if(r<.85){ const g=Math.random()<.5, G='Großer Maßstab (z. B. 1 : 10.000)', K='Kleiner Maßstab (z. B. 1 : 1.000.000)';
   return mc(g?'Die Karte zeigt einen kleinen Ausschnitt mit vielen Details. Gebäude und Wege sind sichtbar.':'Die Karte zeigt ganze Regionen mit wenigen Details.','Großer oder kleiner Maßstab?',g?G:K,[g?K:G],g?'Kleiner Ausschnitt, viele Details: <b>großer Maßstab</b>.':'Großer Ausschnitt, wenige Details: <b>kleiner Maßstab</b>.');}
  return mc('Wofür brauchen wir die Maßstabsangabe?','','Um aus Strecken auf der Karte die echte Entfernung zu berechnen',['Um die Himmelsrichtung zu bestimmen','Um den Kartentyp zu erkennen','Um Städte im Register zu finden'],'Mit dem Maßstab rechnest du Kartenstrecken in echte Entfernungen um.');}},
{id:'entf',title:'Entfernungen berechnen',kann:'… die reale Entfernung zwischen zwei Orten auf der Karte in drei Schritten berechnen: 1. Abstand messen (cm), 2. mit der Maßstabszahl multiplizieren, 3. in Meter/Kilometer umrechnen.',
 merk:['<div class="steps"><div><b>1 Messen</b>Strecke auf der Karte: 6 cm</div><div><b>2 Multiplizieren</b>6 cm · 25.000 = 150.000 cm</div><div><b>3 Umrechnen</b>150.000 cm = 1.500 m = 1,5 km</div></div>','<div class="formula">Kartenstrecke · Maßstabszahl = Wirklichkeit</div>','Beispiel „Vom Bahnhof zur Schule“: 6 cm bei 1 : 25.000 sind 1,5 km.','Umrechnen: 100 cm = 1 m, 1.000 m = 1 km (also 100.000 cm = 1 km).'],
 gen(){ const r=Math.random(), NS=[10000,25000,50000,100000];
  if(r<.15){ const k=rint(0,2); const S=['Die Strecke auf der Karte messen (cm)','Mit der Maßstabszahl multiplizieren','In Meter oder Kilometer umrechnen'];
   return mc(`Welcher Schritt kommt ${['zuerst','als zweites','als drittes'][k]}?`,'Entfernung berechnen in drei Schritten',S[k],S.filter((_,i)=>i!==k).concat(['Den Atlas aufschlagen']),`Schritt ${k+1}: <b>${S[k]}</b>.`);}
  const ct=rint(4,18)*5, N=rnd(NS), cm=ct/10, realCm=ct*N/10, realM=realCm/100, unit=realM>=1000?'km':'m', val=unit==='km'?realM/1000:realM;
  const calc=`${fmt(cm)} cm · ${fmt(N)} = ${fmt(realCm)} cm = ${fmt(realM)} m${unit==='km'?' = '+fmt(val)+' km':''}`;
  const head=`Zwei Orte sind auf der Karte <b>${fmt(cm)} cm</b> voneinander entfernt. Maßstab: <b>1 : ${fmt(N)}</b>.`;
  if(r<.5){ const right=`${fmt(val)} ${unit}`;
   const w=[`${fmt(val*10)} ${unit}`,`${fmt(val/10)} ${unit}`,`${fmt(realCm)} ${unit}`];
   return mc(head,'Wie weit sind sie in Wirklichkeit entfernt?',right,w,calc);}
  return {prompt:head,sub:`Wie weit sind sie in Wirklichkeit entfernt? Antwort in ${unit} (z. B. 1,5 ${unit})`,answer:`${fmt(val)} ${unit}`,explain:calc,
   check:v=>{const c=parseDist(v,unit); return !isNaN(c)&&Math.abs(c-realCm)<0.01;}};}},
{id:'karten',title:'Physische und thematische Karten',kann:'… den Unterschied zwischen physischen (topographischen) Karten (Gelände, Höhen, Flüsse) und thematischen Karten (spezifische Sach-Themen).',
 merk:['<b>Physische Karte:</b> zeigt die Beschaffenheit der Erdoberfläche – Gelände, Höhen, Flüsse. <i>Die Natur im Fokus.</i>','<b>Politische Karte:</b> zeigt die Einteilung der Welt in Länder. <i>Der Mensch zieht Grenzen.</i>','<b>Thematische Karte:</b> gibt Informationen zu einem ganz bestimmten Thema. <i>Ein Thema, eine Karte.</i>'],
 gen(){ const it=[['Gebirge, Flüsse und Höhen im Gelände',0],['Länder, Grenzen und Hauptstädte',1],['Industrie, Bevölkerung, Tierwelt oder Energie',2],['die Verbreitung einer Tierart',2],['die farbig getrennten Staaten Europas',1],['Höhenstufen von Tiefland bis Hochgebirge',0],['die Bevölkerungsdichte eines Landes',2],['die Grenzen der Länder eines Kontinents',1]];
  const [t,a]=rnd(it); return mc(`Welche Karte zeigt ${t}?`,'',SC[a],SC.filter((_,i)=>i!==a),`<b>${SC[a]}</b> – ${['Natur im Fokus','der Mensch zieht Grenzen','ein Thema, eine Karte'][a]}.`);}},
{id:'verz',title:'Kartenverzeichnis und Atlas-Detektiv',kann:'… im Atlas das Kartenverzeichnis gezielt nutzen, um für eine bestimmte Fragestellung die passende Karte zu finden.',
 merk:['<b>Der Atlas-Detektiv:</b> Was sucht die Frage? Berge, Höhen, Flüsse, Natur → <b>physische Karte</b>. Länder, Grenzen, Hauptstädte, Nachbarn → <b>politische Karte</b>. Industrie, Menschen, Tiere, Geschichte, Energie → <b>thematische Karte</b>.','<b>Tipp:</b> Nutze das Kartenverzeichnis in deinem Atlas, um die richtige Seite zu finden!','Eine bestimmte <b>Stadt</b> suchst du im <b>Register</b> des Atlas (Praxis-Guide). Je nach Atlas heißen die Verzeichnisse etwas anders.'],
 gen(){ const r=Math.random();
  if(r<.7){ const it=[['Wo liegen die höchsten Berge Europas?',0],['Welche Länder grenzen an Frankreich?',1],['Wo gibt es besonders viel Industrie?',2],['Wie heißt die Hauptstadt von Italien?',1],['Wie verlaufen die großen Flüsse Südamerikas?',0],['Wo leben besonders viele Menschen?',2],['Welche Tiere leben in der Arktis?',2]];
   const [t,a]=rnd(it); return mc(t,'Welche Karte wählst du?',SC[a],SC.filter((_,i)=>i!==a),`Der Atlas-Detektiv sagt: <b>${SC[a]}</b>.`);}
  if(r<.85) return mc('Du suchst eine bestimmte Stadt im Atlas. Wo schaust du zuerst nach?','','Im Register',['Im Kartenverzeichnis','In der Legende','Im Maßstab'],'Städte findest du im <b>Register</b> und schlägst dann die Karte auf.');
  return mc('Du suchst die passende Karte zu einer Frage (z. B. Energie in Europa). Wo schaust du nach?','','Im Kartenverzeichnis',['Im Register','In der Legende','Im Gradnetz'],'Die passende Karte zu einem Thema findest du im <b>Kartenverzeichnis</b>.');}},
{id:'hoeh',title:'Höhenlinien',kann:'… die Bedeutung und Funktion von Höhenlinien auf physischen Karten. Ich kann Geländeverläufe anhand von Höhenlinien ablesen.',std:true,
 merk:['<b>Höhenlinien</b> verbinden Punkte, die gleich hoch über dem Meeresspiegel (Bezugshöhe: <b>Normal-Null, NN</b>) liegen. Die Zahl an der Linie gibt die Höhe in Metern an.','Der gleichbleibende Höhenabstand zwischen zwei Linien heißt <b>Äquidistanz</b>.','<b>Dicht beieinander</b> = steiles Gelände. <b>Weit auseinander</b> = flaches Gelände.','Mehrere geschlossene Ringe ineinander mit steigenden Zahlen nach innen = Berg oder Hügel.','<b>So liest du Höhenlinien:</b> 1. Höhenangaben suchen. 2. Verlauf und Abstand der Linien prüfen. 3. Höhenunterschiede berechnen (Höhe B minus Höhe A).',()=>'<div class="fig">'+hillSvg([]).svg+'</div>'],
 gen(){ const r=Math.random();
  if(r<.25){ const it=[['Was verbinden Höhenlinien?','Punkte mit gleicher Höhe über dem Meeresspiegel',['Orte mit gleicher Entfernung zum Meer','Orte mit gleichem Namen','Gebiete mit gleicher Einwohnerzahl'],'Höhenlinien verbinden Punkte gleicher Höhe.'],['Höhenlinien liegen sehr dicht beieinander. Was bedeutet das?','Das Gelände ist steil',['Das Gelände ist flach','Dort fließt ein Fluss','Dort verläuft eine Grenze'],'Dichte Linien: steil.'],['Höhenlinien liegen weit auseinander. Was bedeutet das?','Das Gelände ist flach',['Das Gelände ist steil','Dort ist ein See','Dort ist ein Tal mit Fluss'],'Weite Abstände: flach.'],['Mehrere geschlossene Höhenlinien-Ringe liegen ineinander, innen steht die größte Zahl. Was ist dort?','Ein Berg oder Hügel',['Ein See','Eine Stadt','Eine Grenze'],'Innen die höchste Zahl: Gipfel eines Berges oder Hügels.'],['Wofür steht NN bei Höhenangaben?','Normal-Null (Bezugshöhe am Meeresspiegel)',['Nord-Nordost','Neue Nummer','Nur Niederung'],'Höhen werden in Metern über Normal-Null (NN) angegeben.'],['Wie heißt der gleichbleibende Höhenabstand zwischen zwei Höhenlinien?','Äquidistanz',['Maßstab','Legende','Gradnetz'],'Der feste Höhenabstand heißt Äquidistanz.'],['In welcher Einheit stehen die Zahlen an Höhenlinien meist?','Meter über Normal-Null',['Kilometer vom Meer','Zentimeter pro Hang','Grad'],'Die Zahlen geben die Höhe in Metern über NN an.']];
   const [p,a,w,e]=rnd(it); return mc(p,'',a,w,e);}
  const k=rnd([0,1,2,3]);
  if(k===0){ const h=hillSvg([]); const steepRight=!h.mirror;
   return mc('Auf welcher Seite des Berges ist der Hang steiler?','Dort liegen die Höhenlinien enger beieinander.',steepRight?'Rechts':'Links',[steepRight?'Links':'Rechts'],`Wo die Linien dichter liegen, ist es steiler: <b>${steepRight?'rechts':'links'}</b>.`,{fig:h.svg});}
  if(k===1){ const i=rint(0,3), h=hillSvg([['A',i,200]]);
   return mc('Wie hoch liegt Punkt A?','Lies die Höhe an der Linie ab.',`${h.H[i]} m`,h.H.filter((_,j)=>j!==i).map(x=>`${x} m`),`A liegt auf der <b>${h.H[i]}-m-Linie</b>.`,{fig:h.svg});}
  if(k===3){ const i=rint(0,3); let j=rint(0,3); if(j===i) j=(i+1+rint(0,2))%4; const h=hillSvg([['A',i,200],['B',j,155]]), dif=Math.abs(h.H[i]-h.H[j]), st=h.H[1]-h.H[0];
   const w=[dif+st,Math.abs(dif-st),h.H[i]+h.H[j],dif+2*st].filter(x=>x>0&&x!==dif);
   return mc('Wie groß ist der Höhenunterschied zwischen A und B?','Höhe des höheren Punktes minus Höhe des tieferen.',`${dif} m`,[...new Set(w)].map(x=>`${x} m`),`A liegt auf ${h.H[i]} m, B auf ${h.H[j]} m: Unterschied <b>${dif} m</b>.`,{fig:h.svg});}
  const i=rint(0,3); let j=rint(0,3); if(j===i) j=(i+1+rint(0,2))%4;
  const h=hillSvg([['A',i,200],['B',j,155]]), hi=i>j?'Punkt A':'Punkt B';
  return mc('Welcher Punkt liegt höher?','Vergleiche die Höhen der Linien.',hi,[hi==='Punkt A'?'Punkt B':'Punkt A'],`A liegt auf ${h.H[i]} m, B auf ${h.H[j]} m: <b>${hi}</b> liegt höher.`,{fig:h.svg});}},
{id:'himm',title:'Himmelsrichtungen',kann:'… die Himmelsrichtungen (Haupt- und Nebenhimmelsrichtungen) zur Orientierung auf Karten.',std:true,
 merk:['<b>Haupthimmelsrichtungen:</b> Norden (N), Osten (O), Süden (S), Westen (W). Im Deutschen wird Osten mit <b>O</b> abgekürzt.','<b>Nebenhimmelsrichtungen:</b> Nordosten (NO), Südosten (SO), Südwesten (SW), Nordwesten (NW). Sie liegen zwischen zwei Hauptrichtungen. Es wird immer zuerst Nord oder Süd genannt: NO, nicht ON.','Im Uhrzeigersinn ab Norden: <b>N – O – S – W</b> (Merksatz: „Nie Ohne Seife Waschen“).','Auf den meisten Karten zeigt <b>Norden nach oben</b>.','Gegenüber: Norden ↔ Süden, Osten ↔ Westen, Nordosten ↔ Südwesten, Südosten ↔ Nordwesten.'],
 gen(){ const r=Math.random();
  if(r<.35){ const i=rint(0,7), a=DIRS[i]; return mc('In welche Richtung zeigt der Pfeil?','Norden ist oben.',a,pickWrongs(a,DIRS),`Der Pfeil zeigt nach <b>${a}</b>.`,{svg:roseSvg(i)});}
  if(r<.6){ const d=rnd(DIRS); return mc(`Welche Richtung liegt gegenüber von ${d}?`,'',OPP[d],pickWrongs(OPP[d],DIRS.filter(x=>x!==d)),`Gegenüber von ${d} liegt <b>${OPP[d]}</b>.`);}
  if(r<.8){ const [a,b,c]=rnd([['Norden','Osten','Nordosten'],['Osten','Süden','Südosten'],['Süden','Westen','Südwesten'],['Westen','Norden','Nordwesten']]);
   return mc(`Welche Richtung liegt zwischen ${a} und ${b}?`,'',c,pickWrongs(c,['Nordosten','Südosten','Südwesten','Nordwesten']),`Zwischen ${a} und ${b}: <b>${c}</b>.`);}
  if(r<.88){ const [n,ab,w]=rnd([['Südwesten','SW',['WS','NW','SO']],['Nordosten','NO',['ON','SO','NW']],['Südosten','SO',['OS','SW','NO']],['Nordwesten','NW',['WN','SW','NO']]]); return mc(`Wie wird ${n} abgekürzt?`,'Zuerst Nord oder Süd, dann Ost oder West.',ab,w,`${n} = <b>${ab}</b>. Nord oder Süd steht zuerst.`);}
  if(r<.93) return mc('Wie wird Osten im Deutschen abgekürzt?','','O',['E','S','W'],'Im Deutschen: <b>O</b> (E ist englisch: East).');
  return mc('Wohin zeigt Norden auf den meisten Karten?','','Nach oben',['Nach unten','Nach links','Nach rechts'],'Auf den meisten Karten ist Norden oben.');}},
{id:'grad',title:'Zweck des Gradnetzes',kann:'… den Zweck des Gradnetzes als gedachtes Liniensystem zur weltweiten genauen Orts- und Positionssuche.',
 merk:['Das <b>Gradnetz</b> ist ein <b>gedachtes</b> Liniensystem auf der Erde.','Es dient der <b>weltweiten, genauen Orts- und Positionssuche</b>.','Es besteht aus <b>Breitenkreisen</b> (waagerecht) und <b>Längenhalbkreisen/Meridianen</b> (senkrecht).','Jeder Ort hat zwei Angaben: <b>Breitengrad</b> und <b>Längengrad</b>.'],
 gen(){ const it=[['Wozu dient das Gradnetz der Erde?','Um jeden Ort auf der Erde genau zu bestimmen',['Um Höhen zu messen','Um Länder voneinander zu trennen','Um den Maßstab festzulegen'],'Das Gradnetz dient der genauen Orts- und Positionssuche.'],['Das Gradnetz ist ein …','gedachtes Liniensystem',['echtes Straßennetz','Netz aus Staatsgrenzen','Netz aus Flüssen'],'Die Linien gibt es nur gedanklich.'],['Wie viele Angaben braucht man für einen Ort im Gradnetz?','Zwei: Breitengrad und Längengrad',['Eine: nur den Breitengrad','Eine: nur den Längengrad','Drei: Breite, Länge und Höhe'],'Breitengrad und Längengrad zusammen legen einen Ort fest.'],['Woraus besteht das Gradnetz?','Aus Breitenkreisen und Längenhalbkreisen',['Aus Höhenlinien und Flüssen','Aus Straßen und Wegen','Aus Ländern und Meeren'],'Breitenkreise und Längenhalbkreise (Meridiane) bilden das Netz.'],['Wofür sind Breiten- und Längengrad zusammen nützlich?','Für die genaue Position eines Ortes, z. B. 50° N, 8° O',['Für die Höhe eines Berges','Für den Maßstab einer Karte','Für die Farbe der Karte'],'Beide zusammen ergeben die Koordinaten eines Ortes.'],['Welche Linien gehören zum Gradnetz?','Breitenkreise und Meridiane',['Höhenlinien und Grenzlinien','Küstenlinien und Bahnlinien','Maßstabslinien und Legenden'],'Zum Gradnetz gehören Breitenkreise und Meridiane.'],['Warum nennt man das Gradnetz „gedacht“?','Die Linien sind auf der Erde nicht wirklich zu sehen',['Weil es nur auf alten Karten vorkommt','Weil es sich ständig verändert','Weil es nur für Schiffe gilt'],'Die Linien gibt es nur gedanklich, nicht in der Landschaft.'],['Was kann man mit dem Gradnetz finden?','Jeden Ort auf der Erde',['Nur Orte in Deutschland','Nur Orte am Meer','Nur Berge'],'Mit dem Gradnetz lässt sich jeder Ort weltweit festlegen.']];
  const [p,a,w,e]=rnd(it); return mc(p,'',a,w,e);}},
{id:'breit',title:'Breitenkreise',kann:'… die Eigenschaften der Breitenkreise (verlaufen waagerecht W–O; Äquator bei 0° teilt die Erde in Nord-/Südhalbkugel; je 90° nach N/S).',
 merk:['Breitenkreise verlaufen <b>waagerecht</b> von <b>West nach Ost</b>.','Der <b>Äquator (0°)</b> ist der größte Breitenkreis. Er teilt die Erde in <b>Nordhalbkugel</b> und <b>Südhalbkugel</b>.','Gezählt wird vom Äquator bis zu den Polen jeweils von <b>0° bis 90°</b> nach Norden und nach Süden.'],
 gen(){ const r=Math.random();
  if(r<.5){ const it=[['In welche Richtung verlaufen Breitenkreise?','Waagerecht, von West nach Ost',['Senkrecht, von Pol zu Pol','Schräg, von Nordwest nach Südost','Von Pol zu Pol, wie die Meridiane'],'Breitenkreise verlaufen waagerecht (W–O).'],['Welchen Wert hat der Äquator?','0°',['90°','180°','45°'],'Der Äquator liegt bei 0°.'],['Was teilt der Äquator?','Die Erde in Nord- und Südhalbkugel',['Die Erde in West- und Osthalbkugel','Europa von Afrika','Die Erde in vier gleich große Teile'],'Der Äquator trennt Nord- und Südhalbkugel.'],['Wie weit wird von Äquator zu den Polen gezählt?','Je 90° nach Norden und nach Süden',['Je 180° nach Norden und nach Süden','Je 360° im Kreis','Je 45° nach Norden und nach Süden'],'Vom Äquator bis zu den Polen: 0° bis 90°.'],['Welcher Breitenkreis ist der größte?','Der Äquator',['Der Nordpol','Der Nullmeridian','Der 90. Breitenkreis'],'Der Äquator ist der größte Breitenkreis.']];
   const [p,a,w,e]=rnd(it); return mc(p,'',a,w,e);}
  const v=rint(1,8)*10, n=Math.random()<.5, a=n?'Nordhalbkugel':'Südhalbkugel';
  return mc(`Ein Ort liegt bei ${v}° ${n?'N':'S'}. Auf welcher Halbkugel liegt er?`,'',a,[n?'Südhalbkugel':'Nordhalbkugel','Osthalbkugel','Westhalbkugel'],`${v}° ${n?'N':'S'} liegt auf der <b>${a}</b>.`);}},
{id:'laeng',title:'Längenhalbkreise (Meridiane)',kann:'… die Eigenschaften der Längenhalbkreise/Meridiane (verlaufen N–S von Pol zu Pol; Nullmeridian durch Greenwich; je 180° nach W/O).',
 merk:['Meridiane verlaufen <b>senkrecht</b> von <b>Nordpol zu Südpol</b>. Alle sind <b>exakt gleich lang</b>.','Der <b>Nullmeridian (0°)</b> verläuft durch die Sternwarte von <b>Greenwich</b> (bei London).','Gezählt wird von Greenwich aus jeweils von <b>0° bis 180°</b> nach <b>Westen</b> und nach <b>Osten</b>.','Der Nullmeridian und der 180. Meridian teilen die Erde in <b>Westhalbkugel</b> und <b>Osthalbkugel</b>.'],
 gen(){ const r=Math.random();
  if(r<.55){ const it=[['In welche Richtung verlaufen Meridiane?','Senkrecht, von Pol zu Pol',['Waagerecht, von West nach Ost','Schräg über die Kontinente','Nur um den Äquator herum'],'Meridiane verlaufen von Pol zu Pol (N–S).'],['Durch welchen Ort verläuft der Nullmeridian?','Greenwich (bei London)',['Berlin','New York','Kairo'],'Der Nullmeridian geht durch die Sternwarte in Greenwich.'],['Wie weit wird vom Nullmeridian aus gezählt?','Je 180° nach Westen und nach Osten',['Je 90° nach Westen und nach Osten','360° nur nach Osten','Je 45° nach Westen und nach Osten'],'Von Greenwich aus 0° bis 180° nach W und O.'],['Wie lang sind die Meridiane im Vergleich?','Alle gleich lang',['Am Äquator am längsten','An den Polen am längsten','Kein Meridian gleicht dem anderen'],'Alle Meridiane sind exakt gleich lang.'],['Was teilen der Nullmeridian und der 180. Meridian?','Die Erde in West- und Osthalbkugel',['Die Erde in Nord- und Südhalbkugel','Europa von Asien','Die Meere von den Kontinenten'],'Sie teilen die Erde in West- und Osthalbkugel.']];
   const [p,a,w,e]=rnd(it); return mc(p,'',a,w,e);}
  const v=rint(1,17)*10, o=Math.random()<.5, a=o?'Osthalbkugel':'Westhalbkugel';
  return mc(`Ein Ort liegt bei ${v}° ${o?'O':'W'}. Auf welcher Halbkugel liegt er?`,'',a,[o?'Westhalbkugel':'Osthalbkugel','Nordhalbkugel','Südhalbkugel'],`${v}° ${o?'O':'W'} liegt auf der <b>${a}</b>.`);}},
{id:'koor',title:'Koordinaten bestimmen',kann:'… geographische Koordinaten (Breitengrad und Längengrad) von Städten und Punkten auf einer Weltkarte oder im Atlas bestimmen und eintragen.',
 merk:['<b>Schritt 1 – Suchen:</b> Suche die Stadt (z. B. Mainz) im Register deines Atlas und schlage die Karte auf.','<b>Schritt 2 – Folgen:</b> Folge der waagerechten oder senkrechten Linie durch die Stadt bis zum Kartenrand. Dort steht eine kleine Zahl (z. B. 50°).','<b>Schritt 3 – Checken:</b> Steigen die Zahlen am Rand auf oder ab? Waagerecht steigend nach oben = Nordhalbkugel. Senkrecht steigend nach rechts = Osthalbkugel.','Angabe: <b>zuerst die Breite, dann die Länge</b>, z. B. Mainz ≈ 50° N, 8° O.','Die Werte sind auf ganze Grad gerundet; im Atlas kann es um 1° abweichen.'],
 gen(){ const r=Math.random();
  if(r<.28){ const [n,la,lo]=rnd(CITIES), right=cstr(la,lo); return mc(`Welche Koordinaten hat ${n}?`,'Erst die Breite, dann die Länge.',right,pickWrongs(right,coordWrongs(la,lo)),`${n}: <b>${right}</b> (gerundet).`);}
  if(r<.5){ const [n,la,lo]=rnd(CITIES), ans=cstr(la,lo);
   return {prompt:`Wo liegt <b>${esc(n)}</b>?`,sub:'Koordinaten auf ganze Grad gerundet, z. B. 50° N, 8° O (±1° ist ok).',answer:ans,explain:`${n}: <b>${ans}</b>.`,hint:'Im Deutschen schreibt man O für Osten.',hintIf:v=>/\be\b/i.test(v)&&!/\bo\b/i.test(v),
    check:v=>checkCoord(v,la,lo).ok};}
  if(r<.75) return gridQ();
  if(r<.88){ const [n,la,lo]=rnd(CITIES), others=shuffle(CITIES.filter(c=>c[0]!==n)).slice(0,3).map(c=>c[0]);
   return mc(`Welche Stadt liegt bei etwa ${cstr(la,lo)}?`,'',n,others,`${cstr(la,lo)} ist <b>${n}</b>.`);}
  const it=[['Die Zahlen am Kartenrand steigen waagerecht nach oben.','Nordhalbkugel','Nach Norden werden die Breitengrade größer: Zahlen steigen nach oben.'],['Die Zahlen am Kartenrand (Breite) steigen nach unten.','Südhalbkugel','Auf der Südhalbkugel werden die Breitengrade nach Süden größer, also nach unten.'],['Die Zahlen am Kartenrand steigen senkrecht nach rechts.','Osthalbkugel','Nach Osten werden die Längengrade größer: Zahlen steigen nach rechts.'],['Die Zahlen am Kartenrand (Länge) steigen nach links.','Westhalbkugel','Auf der Westhalbkugel werden die Längengrade nach Westen größer, also nach links.']];
  const [p,a,ex]=rnd(it); return mc(p+' Wo liegt die Karte?','Schritt 3: Checken',a,['Nordhalbkugel','Südhalbkugel','Osthalbkugel','Westhalbkugel'].filter(x=>x!==a),`<b>${a}</b>: ${ex}`);}}
];

lern('geographie',{probe:15,keys:['°','ü','ö'],std:STD,topics:TOPICS,css:`
svg .gl{stroke:var(--muted);stroke-width:1}
svg .gl.zero{stroke:var(--pri);stroke-width:2.5}
svg .gt{fill:var(--ink);font:12px system-ui,sans-serif}
svg .pt{fill:var(--bad);stroke:var(--card);stroke-width:2}
svg .pl{fill:var(--bad);font:bold 13px system-ui,sans-serif}
svg .hl{fill:none;stroke:var(--ink);stroke-width:1.6}
svg .pill{fill:var(--card)}
svg .ar{stroke:var(--bad);stroke-width:4;stroke-linecap:round}
svg .ah{fill:var(--bad)}
svg .sp{stroke:var(--line);stroke-width:1.5}
svg .cc{fill:none;stroke:var(--line);stroke-width:1.5}
svg .cl{fill:var(--ink);font:bold 15px system-ui,sans-serif}
`});
