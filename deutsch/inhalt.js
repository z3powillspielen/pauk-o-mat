// Inhalt: Deutsch 7 (Groß- und Kleinschreibung). Engine und Design: ../shared/lern.js, ../shared/lern.css
// Regeln nach dem Amtlichen Regelwerk (2024) §§ 37, 55–58. Nur eindeutige Fälle: keine Schreibungen, bei denen beides erlaubt ist.

// ---------- Sätze für Fehlersuche und "groß oder klein?" ----------
// *Wort = hier kann der Fehler eingebaut werden. Nie das erste Wort eines Satzes markieren.
const SAETZE=[
 'Beim *Lesen vergesse ich oft die *Zeit.',
 'Auf dem *Markt gibt es viel *Frisches zu *kaufen.',
 'Mein *Bruder kann am *schnellsten *laufen.',
 'Heute *Abend möchte ich etwas *Warmes trinken.',
 'Das *Schwimmen im *See macht im *Sommer *Spaß.',
 'Wir *wünschen dir alles *Gute zum *Geburtstag.',
 'Am *Montag haben wir nichts *Neues *gelernt.',
 'Die *kleine *Katze schläft *morgens besonders *lange.',
 'Zum *Spielen bleibt uns heute wenig *Zeit.',
 'Das *Beste an den *Ferien ist das lange *Ausschlafen.',
 'Im *Garten blühen die Rosen am *schönsten.',
 'Meine *Schwester übt *dienstags das *Tanzen.',
 'Beim *Kochen ist die *Sauberkeit sehr *wichtig.',
 'Er hat etwas *Spannendes über das *Weltall *erzählt.',
 'Nach dem *Essen gehen wir *gemeinsam *spazieren.',
 'Das laute *Klingeln des *Weckers *stört mich am *Morgen.',
 'Unsere *Lehrerin erklärt die *Aufgabe sehr *geduldig.',
 'Ich freue mich auf das *Wiedersehen mit meiner alten *Freundin.',
];
const LANGE=[
 'Am *Samstag haben wir einen *Ausflug gemacht. Schon beim *Frühstücken waren alle *aufgeregt. Das *Wandern durch den *Wald war am *schönsten.',
 'Gestern *Nachmittag half ich beim *Backen. Meine *Oma kann das am *besten. Zum *Schluss gab es etwas *Süßes für alle.',
 'Jeden *Freitag treffen wir uns zum *Fußballspielen. Das *Gewinnen ist nicht das *Wichtigste. Wir *lachen *abends noch lange darüber.',
 'In der *Dunkelheit hörte ich ein leises *Kratzen. Zuerst dachte ich an nichts *Gutes. Dann sah ich die *kleine *Maus unter dem *Schrank.',
 'Morgen *Abend beginnt das *Schulfest. Das *Aufbauen dauert am *längsten. Hoffentlich passiert dabei nichts *Dummes.',
 'Am *Sonntag besuchten wir den *Zoo. Beim *Füttern der *Affen mussten alle *lachen. Die *Elefanten gefielen mir am *besten.',
 'Seit *September lerne ich *Gitarre. Das *Üben fällt mir manchmal *schwer. Trotzdem macht mir das *Spielen viel *Freude.',
 'In den *Ferien fuhren wir an die *Nordsee. Zum *Baden war das *Wasser zu *kalt. Wir fanden aber viel *Schönes am *Strand.',
 'Heute *Morgen klingelte mein *Wecker nicht. Beim *Anziehen musste ich mich sehr *beeilen. Zum *Glück ist nichts *Schlimmes passiert.',
 'Unsere *Klasse plant einen *Basar. Das *Basteln beginnt am *Dienstag. Jeder soll etwas *Selbstgemachtes *mitbringen.',
 'Mein *Onkel arbeitet *nachts in einer *Bäckerei. Das frühe *Aufstehen stört ihn nicht. Er sagt, das *Brot schmecke frisch am *besten.',
 'Am *Nachmittag zog ein *Gewitter auf. Das laute *Donnern erschreckte unseren *Hund. Er verkroch sich *schnell unter dem *Bett.',
];
const fehlerFrage=(bank,k,prompt)=>{
  const w=rnd(bank).split(' '), marked=w.map((x,i)=>x[0]==='*'?i:-1).filter(i=>i>=0);
  const wrong=new Set(shuffle(marked).slice(0,k()));
  const right=w.map(x=>x.replace('*',''));
  const tap=right.map((x,i)=>[wrong.has(i)?L.flip(x):x,x]);
  const list=[...wrong].sort((a,b)=>a-b).map(i=>'<b>'+esc(right[i].replace(/[.,!?]/g,''))+'</b>').join(', ');
  return {prompt,sub:'Tippe jedes falsch geschriebene Wort an. Beim Antippen wechselt groß und klein.',
    tap,answer:tap.map(x=>x.join('|')).join(' '),explain:`Richtig: „${esc(right.join(' '))}“<br>Verbessert: ${list}`};
};

// ---------- Nomen ----------
const NOMEN=['Freude','Hund','Mut','Wald','Idee','Glück','Fahrrad','Traum','Wolke','Frieden','Zukunft'];
const KEINE=['schnell','oft','weil','unter','freundlich','läuft','spielst','sehr','mutig','darum'];
const ENDUNG=[['frei','Freiheit'],['gesund','Gesundheit'],['dunkel','Dunkelheit'],['heiter','Heiterkeit'],['sauber','Sauberkeit'],['einsam','Einsamkeit'],['erleben','Erlebnis'],['ereignen','Ereignis'],['finster','Finsternis'],['bereit','Bereitschaft'],['bekannt','Bekanntschaft'],['wohnen','Wohnung'],['zeichnen','Zeichnung'],['reich','Reichtum'],['irren','Irrtum']];
const PROBEN=[
 ['der Hund, eine Idee, das Glück','Artikelprobe','Du setzt einen Artikel (der, die, das, ein, eine) davor.'],
 ['großer Wald, neue Idee','Adjektivprobe','Du setzt ein Adjektiv davor. Es beschreibt das Nomen genauer.'],
 ['zwei Hunde, viele Wolken','Zahlprobe','Du setzt ein Zahlwort davor (zwei, drei, viele).']];
const nomenQ=()=>{
  const r=Math.random();
  if(r<.35){const n=rnd(NOMEN).toLowerCase(); const right=n;
    return mc('Welches Wort ist ein Nomen?','Alle Wörter sind hier absichtlich kleingeschrieben.',right,pickWrongs(right,KEINE),`<b>${n[0].toUpperCase()+n.slice(1)}</b> ist ein Nomen: Du kannst einen Artikel davorsetzen. Nomen schreibt man groß.`);}
  if(r<.75){const [von,zu]=rnd(ENDUNG);
    return {prompt:`Bilde aus „${von}“ ein Nomen.`,sub:'Nutze eine typische Endung und achte auf groß und klein.',answer:zu,check:v=>v.trim()===zu,explain:`<b>${zu}</b>: Wörter mit dieser Endung sind Nomen und werden großgeschrieben.`};}
  const [bsp,name,ex]=rnd(PROBEN);
  return mc(`Welche Probe ist das: „${bsp}“?`,'',name,PROBEN.map(p=>p[1]).filter(x=>x!==name),`<b>${name}</b>: ${ex}`);
};

// ---------- Nominalisierungen: [Satz, Signalwort, Nomen, 'Verb'|'Adjektiv', Grundform] ----------
const NOMI=[
 ['Beim Schwimmen friere ich nie.','Beim','Schwimmen','Verb','schwimmen'],
 ['Ich habe etwas Neues entdeckt.','etwas','Neues','Adjektiv','neu'],
 ['Das Lachen der Kinder war laut.','Das','Lachen','Verb','lachen'],
 ['Heute gibt es nichts Besonderes.','nichts','Besonderes','Adjektiv','besondere'],
 ['Zum Lernen brauche ich Ruhe.','Zum','Lernen','Verb','lernen'],
 ['Wir wünschen dir alles Gute.','alles','Gute','Adjektiv','gut'],
 ['Das Beste kommt zum Schluss.','Das','Beste','Adjektiv','gut'],
 ['Vom Rennen wurde ich müde.','Vom','Rennen','Verb','rennen'],
 ['Er erzählt viel Lustiges.','viel','Lustiges','Adjektiv','lustig'],
 ['Mich nervt dieses Warten.','dieses','Warten','Verb','warten'],
 ['Im Dunkeln sehe ich schlecht.','Im','Dunkeln','Adjektiv','dunkel'],
 ['Wir hörten ein Klopfen.','ein','Klopfen','Verb','klopfen'],
];
const SIGNAL=['das','beim','zum','vom','im','ein','dieses','etwas','nichts','alles','viel'];
const nomiQ=()=>{
  const [satz,sig,wort,art,grund]=rnd(NOMI), r=Math.random();
  const why=`„<b>${sig}</b>“ ist das Signalwort, darum wird <b>${wort}</b> großgeschrieben (von „${grund}“).`;
  if(r<.35){const rest=satz.replace(/[.!?]/g,'').split(' ').filter(w=>w!==sig&&w!==wort);
    return mc('Welches Wort ist hier das Signalwort für die Nominalisierung?',`„${satz}“`,sig,shuffle(rest).slice(0,3),why);}
  if(r<.65) return mc(`Von welcher Wortart kommt „${wort}“?`,`„${satz}“`,art==='Verb'?'vom Verb':'vom Adjektiv',['vom Verb','vom Adjektiv'],why);
  return {prompt:'Schreibe das fehlende Wort richtig.',sub:`„${satz.replace(wort,'___')}“<br>Wort: <b>${wort.toUpperCase()}</b>`,answer:wort,check:v=>v.trim()===wort,explain:why};
};

// ---------- Adjektive: [Satz mit ___, richtige Form, Begründung] ----------
const KLEIN='Ein gewöhnliches Adjektiv beschreibt etwas und wird kleingeschrieben.';
const SUPER='Superlativ mit „am“: Du fragst „Wie?“. Er wird kleingeschrieben.';
const GROSS='Hier ist das Adjektiv ein Nomen geworden (Signalwort davor): großschreiben.';
const BEZUG='Das Adjektiv gehört zu einem Nomen im Satz: kleinschreiben.';
const ADJ=[
 ['Der ___ Hund bellt.','kleine',KLEIN],['Das Wetter ist heute ___.','herrlich',KLEIN],['Sie trägt eine ___ Jacke.','rote',KLEIN],
 ['Im Frühling ist unser Garten am ___.','schönsten',SUPER],['Meine Schwester rennt am ___.','schnellsten',SUPER],['Diese Aufgabe fand ich am ___.','schwersten',SUPER],['Abends bin ich am ___.','müdesten',SUPER],
 ['Das ___ an dem Tag war das Eis.','Beste',GROSS],['Er hat etwas ___ erlebt.','Tolles',GROSS],['Auf dem Fest gab es viel ___.','Leckeres',GROSS],['Sie hat nichts ___ getan.','Böses',GROSS],['Ich wünsche dir alles ___.','Liebe',GROSS],['Das ___ daran ist der Preis.','Schlimme',GROSS],
 ['Ich habe zwei Stifte. Der ___ ist leer.','rote',BEZUG],['Von allen Kuchen schmeckt mir der ___ Kuchen am besten.','kleine',BEZUG],
];
const adjQ=()=>{
  const [satz,form,why]=rnd(ADJ), other=L.flip(form);
  if(Math.random()<.5) return mc('Welche Schreibung ist richtig?',`„${satz}“`,form,[other],`<b>${form}</b>: ${why}`);
  return {prompt:'Schreibe das fehlende Wort richtig.',sub:`„${satz}“<br>Wort: <b>${form.toUpperCase()}</b>`,answer:form,check:v=>v.trim()===form,explain:`<b>${form}</b>: ${why}`};
};

// ---------- Zeitangaben: [Satz mit ___, richtig, Regel] ----------
const R={
 nomen:'Nach „am“, „eines“ oder einem Artikel ist die Zeitangabe ein Nomen: großschreiben.',
 s:'Zeitadverbien mit -s am Ende (morgens, freitags) schreibt man klein.',
 nach:'Tageszeiten nach vorgestern, gestern, heute, morgen, übermorgen schreibt man groß, das Wort davor klein.',
 zus:'Wochentag + Tageszeit: als Nomen ein Wort und groß (der Sonntagabend), mit -s klein: sonntagabends (auch: sonntags abends).'};
const ZEIT=[
 ['Wir treffen uns ___ vor der Schule.','am Morgen','nomen'],['Sie kommt erst ___ zurück.','am Abend','nomen'],['Wir trafen uns ___ zufällig im Park.','eines Abends','nomen'],['Er schläft gern ___ eine Runde.','am Nachmittag','nomen'],['Wir fahren ___ los.','am Freitag','nomen'],
 ['Ich bin ___ oft müde.','morgens','s'],['Er hat ___ Training.','freitags','s'],['Wir lesen ___ im Bett.','abends','s'],['Die Bücherei ist ___ geschlossen.','montags','s'],['Der Bus ist ___ sehr voll.','mittags','s'],
 ['Wir sehen uns ___ im Park.','morgen Abend','nach'],['Ich habe ___ verschlafen.','heute Morgen','nach'],['Er rief ___ an.','gestern Mittag','nach'],['Die Arbeit liegt seit ___ bereit.','gestern Nachmittag','nach'],['Wir backen ___ Kekse.','übermorgen Nachmittag','nach'],
 ['Wir frühstücken ___ immer lange.','sonntagmorgens','zus'],['Sie hat ___ Chorprobe.','dienstagabends','zus'],['Am ___ gehen wir ins Kino.','Samstagabend','zus'],['Der ___ war sehr ruhig.','Sonntagmorgen','zus'],
];
const zeitQ=()=>{
  const [satz,a,k]=rnd(ZEIT);
  return {prompt:'Schreibe die Zeitangabe richtig.',sub:`„${satz}“<br>Zeitangabe: <b>${a.toUpperCase()}</b>`,answer:a,check:v=>v.trim().replace(/\s+/g,' ')===a,explain:`<b>${a}</b>: ${R[k]}`};
};
const regelQ=()=>{
  const k=rnd(Object.keys(R)), bsp={nomen:'am Morgen',s:'freitags',nach:'heute Abend',zus:'sonntagmorgens'};
  // „sonntagmorgens“ passt auch zur -s-Regel, „(am) Samstagabend“ auch zur Nomen-Regel: solche Doppeltreffer nie anbieten
  if(Math.random()<.5) return mc('Welches Beispiel passt zu dieser Regel?',R[k],bsp[k],Object.keys(R).filter(x=>x!==k&&!(k==='s'&&x==='zus')).map(x=>bsp[x]),`<b>${bsp[k]}</b>: ${R[k]}`);
  const [,a,kk]=rnd(ZEIT);
  return mc(`Welche Regel erklärt die Schreibung „${a}“?`,'',R[kk],Object.keys(R).filter(x=>x!==kk&&!(kk==='zus'&&(x==='nomen'||x==='s'))).map(x=>R[x]),`<b>${a}</b>: ${R[kk]}`);
};

// ---------- Themen ----------
const CHECKS=[
 'Jeder Satz beginnt mit einem großen Buchstaben und endet mit einem Satzzeichen.',
 'Alle Nomen sind großgeschrieben (Artikel-, Adjektiv- oder Zahlprobe).',
 'Ich habe nach Signalwörtern gesucht (das, beim, zum, etwas, nichts, alles) und die Nominalisierungen großgeschrieben.',
 'Gewöhnliche Adjektive und Superlative mit „am“ sind kleingeschrieben.',
 'Ich habe jede Zeitangabe geprüft (am Morgen, morgens, morgen Abend).'];
const TOPICS=[
{id:'nomen',title:'Nomen erkennen',icon:'🔤',kann:'… Nomen mit Proben und typischen Endungen finden.',gen:nomenQ,
 merk:['Nomen schreibt man <b>groß</b>. Drei Proben helfen:','<b>Artikelprobe:</b> der Hund, eine Idee.','<b>Adjektivprobe:</b> ein großer Wald.','<b>Zahlprobe:</b> zwei Wolken, viele Ideen. (Was man nicht zählen kann, wie „Glück“, prüfst du mit dem Artikel.)','<b>Typische Endungen:</b> -ung, -heit, -keit, -nis, -schaft, -tum.']},
{id:'nomi',title:'Nominalisierungen',icon:'🔁',kann:'… an Signalwörtern merken, wenn ein Verb oder Adjektiv zum Nomen wird.',gen:nomiQ,
 merk:['Wird ein Verb oder Adjektiv wie ein Nomen gebraucht, schreibt man es <b>groß</b>.','<b>Signalwörter:</b> '+SIGNAL.join(', ')+'.','<b>Verb:</b> beim <b>S</b>chwimmen, das <b>L</b>achen.','<b>Adjektiv:</b> etwas <b>N</b>eues, alles <b>G</b>ute (oft mit -es oder -e am Ende).','Aufpassen: „das kleine Haus“ – hier gehört „das“ zu „Haus“, „kleine“ bleibt klein.']},
{id:'adj',title:'Adjektive richtig schreiben',icon:'🎨',kann:'… entscheiden, ob ein Adjektiv klein- oder großgeschrieben wird.',gen:adjQ,
 merk:['<b>Gewöhnliche Adjektive</b> klein: der kleine Hund.','<b>Superlativ mit „am“</b> klein: am schönsten, am besten. Du fragst „Wie?“.','<b>Nominalisiert</b> groß: das Beste, etwas Tolles, nichts Böses.','Gehört das Adjektiv zu einem Nomen im Satz davor oder danach, bleibt es klein: Der rote ist leer (der rote Stift).']},
{id:'zeit',title:'Zeitangaben',icon:'🕗',kann:'… Zeitangaben wie „am Morgen“, „morgens“ und „morgen Abend“ richtig schreiben.',gen:zeitQ,
 merk:Object.values(R)},
{id:'fehler',title:'Fehler finden',icon:'🔎',kann:'… Fehler bei groß und klein finden und verbessern.',gen:()=>fehlerFrage(SAETZE,()=>2,'Finde die Fehler.'),
 merk:['Prüfe Wort für Wort: Satzanfang? Nomen? Signalwort davor? Adjektiv? Zeitangabe?','Ein Wort kann auch <b>fälschlich großgeschrieben</b> sein.']},
{id:'text',title:'Eigener Text',icon:'📝',kann:'… einen kurzen Text schreiben und ihn selbst kontrollieren (Schreiben – Untersuchen – Verbessern).',
 merk:['<b>Schreiben:</b> erst einmal in Ruhe deinen Text schreiben.','<b>Untersuchen:</b> Wort für Wort mit der Checkliste prüfen.','<b>Verbessern:</b> Fehler korrigieren und noch einmal lesen.'],
 write:{min:5,max:7,checks:CHECKS,task:'Schreibe 5–7 Sätze über dein Wochenende. Benutze mindestens eine Nominalisierung, ein Adjektiv und eine Zeitangabe.'}},
{id:'ffehler',fokus:true,title:'Fehler in langen Texten',icon:'🕵️',kann:'… auch in längeren Texten selbstständig verschiedene Fehler finden und verbessern.',gen:()=>fehlerFrage(LANGE,()=>rint(3,5),'Finde alle Fehler im Text.'),
 merk:['Lies den Text zweimal: einmal auf den Sinn, einmal Wort für Wort.','Du weißt nicht, wie viele Fehler es sind. Prüfe deshalb bis zum Ende.']},
{id:'fregel',fokus:true,title:'Regeln zu Zeitangaben erklären',icon:'💬',kann:'… Regeln für Zeitangaben mit passenden Beispielen erklären.',gen:regelQ,
 merk:Object.values(R).concat('<b>Übe laut:</b> Erkläre jemandem zwei Regeln und nenne zu jeder ein eigenes Beispiel.')},
{id:'ftext',fokus:true,title:'Langer eigener Text',icon:'📜',kann:'… einen zusammenhängenden Text von 10–12 Sätzen mit Nominalisierungen, Superlativen und Zeitangaben schreiben.',
 merk:['Plane zuerst: Was passiert am Anfang, in der Mitte, am Ende?','Wechsle die Begleitwörter: <b>beim</b> Lesen, <b>das</b> Warten, <b>etwas</b> Neues, <b>nichts</b> Gutes.'],
 write:{min:10,max:12,task:'Erzähle in 10–12 Sätzen von einem besonderen Tag. Verwende mehrere nominalisierte Verben und Adjektive mit <b>verschiedenen</b> Begleitwörtern, mindestens zwei Superlative mit „am“ und mehrere Zeitangaben.',
  checks:CHECKS.concat('Ich habe verschiedene Begleitwörter benutzt (nicht nur „das“).','Mein Text hat 10–12 Sätze, die zusammenpassen, und mindestens zwei Superlative.')}},
];

lern('deutsch',{probe:15,topics:TOPICS});
