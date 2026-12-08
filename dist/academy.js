
'use strict';
const R=['Tutorial','Fácil','Intermedio','Difícil','Muy difícil','Extremo','Demonio','Legendario'];
const N={tabla:'Tablas de verdad',min:'Minitérminos',max:'Maxitérminos',flip:'Flip-flops'};
const bits=(i,n)=>Array.from({length:n},(_,j)=>(i>>(n-1-j))&1), all=n=>Array.from({length:2**n},(_,i)=>bits(i,n));
const lit=(b,max)=>b.map((v,i)=>'ABCD'[i]+((max?v:!v)?'′':'')).join(max?' + ':'');
const term=(i,n,max)=>max?'('+lit(bits(i,n),true)+')':lit(bits(i,n),false);
const rules=[
 ['(A XOR B) AND C',([a,b,c])=>(a^b)&c],['(A OR B) XOR C',([a,b,c])=>(a|b)^c],
 ['A OR (B AND C)',([a,b,c])=>a|(b&c)],['A XOR (B AND C)',([a,b,c])=>a^(b&c)],
 ['A si B=0; C si B=1',([a,b,c])=>b?c:a],['Exactamente dos unos',a=>+(a.reduce((s,b)=>s+b,0)===2)]
];
const one=[['AND',([a,b])=>a&b],['OR',([a,b])=>a|b],['XOR',([a,b])=>a^b],['NAND',([a,b])=>1^(a&b)],['NOR',([a,b])=>1^(a|b)],['XNOR',([a,b])=>1^(a^b)]];
const choice=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const unique=a=>[...new Set(a)];
const indices=(vec,at)=>vec.flatMap((v,i)=>v===at?[i]:[]);
function step(kind,q,a,b=0,edge=true){if(!edge)return q;if(kind==='D')return a;if(kind==='T')return a^q;if(kind==='SR')return a&&b?'X':a?1:b?0:q;return a&&b?1^q:a?1:b?0:q}
function trace(k,q,seq){return seq.map(([a,b,e])=>q=step(k,q,a,b,e))}
const ctr=[0,1,2,3].map(i=>bits(i<2?i+1:0,2));
const ctrOpts=[
 ['Q₀',(_,b)=>b],['NOT Q₀',(_,b)=>1^b],['NOT Q₁ AND Q₀',(a,b)=>(1^a)&b],
 ['NOT Q₁ AND NOT Q₀',(a,b)=>(1^a)&(1^b)],['Q₁ XOR Q₀',(a,b)=>a^b],['0',()=>0]
];
function gen(mode,n,r=Math.random){
 if(mode==='tabla'){
  if(n<2){const g=n===0?one[0]:choice(one,r), data=all(2), v=data.map(g[1]),i=1+Math.floor(r()*3);
   return {title:n===0?'Una fila, una luz':'El bit que falta',caption:'Completa F para la fila oculta. Regla: '+g[0]+'.',type:'grid',data,expected:v,missing:[i],vars:2,hint:n===0?'AND vale 1 solo si A y B valen 1.':'Respeta la regla de '+g[0]+'.'};}
  if(n===2||n===3){const g=choice(rules,r),data=all(3),f=data.map(g[1]),two=n===3;return {title:two?'Dos salidas sincronizadas':'Sigue el circuito',caption:'F = '+g[0]+(two?'; G = NOT F.':'.'),type:'grid',data,expected:two?f.flatMap(x=>[x,1^x]):f,missing:two?[4,5,12,13]:[1,4,6],vars:3,two,hint:two?'G invierte F en la misma fila.':'Resuelve el paréntesis antes de la última puerta.'}}
  if(n===4){const g=choice(rules,r),data=all(3);return {title:'Reconstruye la función',caption:'Encuentra la expresión que reproduce todas las salidas.',type:'choose',data,f:data.map(g[1]),answers:rules.map(x=>x[0]),expected:g[0],hint:'Busca primero una fila donde dos opciones den salidas diferentes.'}}
  if(n===5){const g=choice(rules,r),data=all(3),f=data.map(g[1]),bad=unique([Math.floor(r()*4),4+Math.floor(r()*4)]);return {title:'Repara dos fallos',caption:'La tabla de '+g[0]+' tiene dos bits dañados. Cambia solo las filas equivocadas.',type:'set',data,f:f.map((v,i)=>bad.includes(i)?1^v:v),expected:bad,hint:'Calcula F de nuevo para la primera fila que no coincida.'}}
  if(n===6){const g=choice(one,r);return {title:'Auditoría a ciegas',caption:'Identifica la compuerta con hasta tres pruebas de entradas. Después elige tu sospechosa.',type:'probe',data:all(2),f:all(2).map(g[1]),answers:one.map(x=>x[0]),expected:g[0],hint:'Probar 00, 01 y 11 distingue las seis candidatas.'}}
  return {title:'Arranque de seguridad',caption:'Diseña dos salidas para A, B y C: F se activa cuando exactamente dos estén en 1; G se activa cuando al menos una esté en 1. Marca las filas de cada salida.',type:'double',data:all(3),expected:[indices(all(3).map(rules[5][1]),1),[1,2,3,4,5,6,7]],hint:'F cuenta exactamente dos unos; G solo se apaga en 000.'}
 }
 if(mode!=='flip'){
  const max=mode==='max', flag=max?0:1, tag=max?'ΠM':'Σm', other=max?'Σm':'ΠM', target=max?'ceros':'unos', key=mode==='max'?'maxitérmino':'minitérmino';
  const nvar=n>=6?4:3,data=all(nvar),i=Math.floor(r()*data.length), output=x=>x.length===3?(x[0]^x[1])|x[2]:(x[0]^x[1])&(x[2]|x[3]),f=data.map(output),good=indices(f,flag);
  const hint=max?'En el maxitérmino cada literal debe valer 0 en esa fila: bit 1 → negado.':'En el minitérmino cada literal debe valer 1 en esa fila: bit 0 → negado.';
  if(n===0||n===2){const answers=unique([i,i^1,i^2,i^(data.length-1)]).sort((a,b)=>a-b).map(j=>term(j,nvar,max));return {title:n===0?'Identifica el '+key:'Caza el término por índice',caption:n===0?'Fila '+data[i].join('')+': ¿qué '+key+' corresponde?':'Índice '+i+' con orden A, B, C. Elige el término correcto.',type:'choose',answers,expected:term(i,nvar,max),hint}}
  if(n===1)return {title:'Desarma el índice',caption:'Marca las posiciones que valen 1 en el índice '+i+' escrito con los bits A, B, C en ese orden.',type:'set',data:[[0],[1],[2]],display:['A','B','C'],expected:indices(data[i],1),hint:'A pesa 4, B pesa 2 y C pesa 1.'};
  if(n===3||n===4)return {title:n===3?'Cazador de '+target:'Construye la lista '+tag,caption:n===3?'Marca todas las filas con F='+flag+'.':'F=(A XOR B) OR C. Marca cada índice que debe aparecer en '+tag+'.',type:'set',data,f:n===3?f:null,expected:good,hint};
  if(n===5)return {title:'El código dual',caption:'La función viene como '+other+'('+indices(f,1-flag).join(', ')+'). Marca los índices de '+tag+' de la misma función (tres variables).',type:'set',data,expected:good,hint:'Los índices del 0 al 7 se reparten entre unos y ceros. Toma el complemento del conjunto, no niegues cada número.'};
  if(n===6){const bad=good.slice(1).concat(indices(f,1-flag)[0]);return {title:'Sabotaje en la forma canónica',caption:'Para F=(A XOR B) AND (C OR D), el listado '+tag+' perdió un índice y ganó uno incorrecto. Repara el conjunto.',type:'set',data,initial:bad,expected:good,hint:'Comprueba la salida fila por fila antes de decidir qué índice sobra.'}}
  const parity=data.map(b=>b[0]^b[1]^b[2]^b[3]);
  return {title:'Consola de doble misión',caption:'Construye '+tag+' de dos salidas con cuatro bits: F=1 si hay exactamente dos unos; G=1 si hay una cantidad impar de unos. Marca las filas con salida '+flag+' en cada columna.',type:'double',data,expected:[indices(data.map(rules[5][1]),flag),indices(parity,flag)],hint};
 }
 if(n===0)return {title:'Pulsa para guardar',caption:'En un D de flanco ascendente, cambia D y pulsa el reloj. Consigue Q=1 y luego Q=0, en ese orden.',type:'lab'};
 if(n===7)return {title:'Contador que se recupera',caption:'Con dos flip-flops D, diseña D₁ y D₀ para 00 → 01 → 10 → 00. Si arranca en 11, debe volver a 00. Elige las expresiones y prueba las cuatro transiciones.',type:'counter'};
 const k=['D','D','T','JK','SR','D','JK'][n], q=+(n%2===0),seqs={1:[[1,0,true]],2:[[1,0,true],[1,0,true],[0,0,true]],3:[[0,1,true],[1,1,true],[1,0,true]],4:[[0,0,true],[0,1,true],[1,0,true],[1,1,true]],5:[[1,0,false],[1,0,true],[0,0,false],[0,0,false],[0,0,true],[1,0,false]],6:[[1,0,true],[1,1,true],[0,0,false],[1,1,true],[0,1,true],[1,1,false]]};
 const seq=seqs[n],exp=trace(k,q,seq), initial=n===6?exp.map((x,i)=>i===2||i===5?1^x:x):null;
 return {title:['','Un solo flanco','Palanca T','La consola JK','SR: caso prohibido','Sigue el reloj','Repara el cronograma'][n],
 caption:'Q inicial = '+q+'. Completa Q después de cada paso.'+(n===4?' Entradas activas en 1; X significa combinación prohibida.':n===6?' Dos valores están mal; los pasos sin flanco deben conservar Q.':' Los pasos sin flanco conservan Q.'),type:'trace',k,q,seq,expected:exp,initial,
 hint:k==='D'?'En ↑, Q copia D; sin ↑, mantiene.':k==='T'?'Con T=1, invierte Q; con T=0, mantiene.':k==='SR'?'S fija, R borra, 00 mantiene y 11 es prohibido.':'JK=00 mantiene, 01 borra, 10 fija y 11 invierte.'}
}
if(typeof module!=='undefined')module.exports={all,gen,lit,step,trace,ctr,ctrOpts};


if(typeof document!=='undefined'){
 const q=new URLSearchParams(location.search), mode=Object.hasOwn(N,q.get('modo'))?q.get('modo'):'tabla';
 const $=id=>document.getElementById(id), key='academia-bit-'+mode+'-v1';
 let marks={};try{marks=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 let rank=0, game, result, complete, selected, fields, observations, chosen, d, remembered, seen, picks, speed, start;
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
 const button=(where,label,fn,o={})=>{const b=el('button',label,o.cls);b.type='button';b.disabled=!!o.disabled;if(o.label)b.setAttribute('aria-label',o.label);if(o.pressed!=null)b.setAttribute('aria-pressed',String(o.pressed));if(o.current)b.setAttribute('aria-current','true');b.onclick=fn;where.append(b);return b};
 const describe=(message,cls='')=>{result=[message,cls];$('feedback').textContent=message;$('feedback').className='status '+cls};
 function done(text){
  complete=true;const sec=Math.max(1,Math.round((performance.now()-start)/1000)),old=marks[rank]||{};marks[rank]={done:true,best:speed?Math.min(old.best??Infinity,sec):old.best};try{localStorage.setItem(key,JSON.stringify(marks))}catch{}result=[text+(speed?' '+sec+' s.':''),'ok'];render();$('feedback').focus()
 }
 const rowLabel=i=>game.display?.[i]??(game.data?.[i]?.join('')??String(i+1));
 function cycle(where,v,choices,cb,label,disabled=false){
  const bt=button(where,v==null?'?':String(v),()=>{v=choices[(choices.indexOf(v)+1)%choices.length];cb(v);bt.textContent=v;bt.setAttribute('aria-label',label+': '+v);describe('')},{label:label+': '+(v??'sin marcar'),disabled});return bt
 }
 const listHead=()=>['#',...'ABCD'.slice(0,game.data[0].length)];
 const row=(head,cells)=>{const x=el('tr');cells.forEach((c,i)=>{const isBit=!head&&i>0&&(c===0||c===1),y=el(head?'th':'td',typeof c==='object'||isBit?null:c);if(head)y.scope='col';if(typeof c==='object')y.append(c);if(isBit)y.append(el('span',c,'matrix-bit '+(c?'hot':'cold')));x.append(y)});return x};

 function svgNode(n,attributes,text){
  const x=document.createElementNS('http://www.w3.org/2000/svg',n);
  for(const [k,v] of Object.entries(attributes))x.setAttribute(k,v);
  if(text!=null)x.textContent=text;return x;
 }
 function waveView(kind,seq,guesses,q0){
  const names=kind==='D'||kind==='T'?[kind]:kind==='JK'?['J','K']:['S','R'], tracks=['CLK',...names,'Q'];
  const W=50+seq.length*70,H=32+tracks.length*34,P=45,DX=70;
  const out=svgNode('svg',{viewBox:'0 0 '+W+' '+H,class:'wave',role:'img','aria-label':'Diagrama temporal. Las líneas doradas marcan el flanco activo. Q dibuja tus respuestas.'});
  const put=(tag,attrs,t)=>out.append(svgNode(tag,attrs,t));
  for(let i=0;i<seq.length;i++){
   const x=P+i*DX;put('line',{x1:x,y1:20,x2:x,y2:H-10,class:'wavegrid'});
   if(seq[i][2])put('line',{x1:x+19,y1:18,x2:x+19,y2:H-9,class:'waveedge'});
   put('text',{x:x+34,y:16,'text-anchor':'middle'},i+1)
  }
  tracks.forEach((t,k)=>{
   const y=39+34*k,L=y+9,hi=y-9;
   put('text',{x:9,y:y+4},t);
   put('line',{x1:P,y1:L,x2:W-5,y2:L,class:'wavegrid'});
   let prev=t==='Q'?q0:undefined;
   seq.forEach(([a,b,edge],i)=>{
    const x=P+i*DX;
    if(t==='CLK'){
     const d=edge?'M'+x+' '+L+' H'+(x+19)+' V'+hi+' H'+(x+43)+' V'+L+' H'+(x+DX):'M'+x+' '+L+' H'+(x+DX);
     put('path',{d,class:'wavesig'});return
    }
    const v=t==='Q'?guesses[i]:k===1?a:b;
    const c=t==='Q'?'waveguess':'wavesig';
    if(v!==0&&v!==1){put('line',{x1:x,y1:y,x2:x+DX,y2:y,class:'waveunknown'});put('text',{x:x+35,y:y+4,'text-anchor':'middle'},v??'?');prev=undefined;return}
    const yy=v?hi:L, pp=prev===1?hi:L, at=t==='Q'&&edge?x+19:x;
    const d=prev===0||prev===1?'M'+x+' '+pp+' H'+at+' V'+yy+' H'+(x+DX):'M'+x+' '+yy+' H'+(x+DX);
    put('path',{d,class:c});prev=v
   });
  });
  return out
 }

 function table(head,rows){const t=el('table'),h=el('thead'),b=el('tbody');h.append(row(true,head));for(const [i,rr] of rows.entries()){const tr=row(false,rr);if((game.type==='set'||game.type==='double')&&selected.some(x=>x.has(i)))tr.classList.add('row-selected');b.append(tr)}t.append(h,b);$('board').append(t)}
 function mark(i,col=0){
  const set=selected[col],div=el('div');const b=button(div,set.has(i)?'✓':'○',()=>{set.has(i)?set.delete(i):set.add(i);b.textContent=set.has(i)?'✓':'○';b.setAttribute('aria-pressed',String(set.has(i)));b.closest('tr')?.classList.toggle('row-selected',selected.some(y=>y.has(i)));describe('')},{label:(col===1?'G':'F')+', fila '+rowLabel(i)+', índice '+i,pressed:set.has(i),disabled:complete});return b
 }
 const actu=(s,f)=>button($('actions'),s,f,{cls:'primary',disabled:complete});
 function verifySets(){
  const sets=game.type==='double'?game.expected:[game.expected];
  for(let col=0;col<sets.length;col++){const expected=new Set(sets[col]);for(let i=0;i<game.data.length;i++)if(expected.has(i)!==selected[col].has(i))return describe('Revisa '+(sets.length>1?(col===0?'F, ':'G, '):'')+'la fila '+rowLabel(i)+'. '+game.hint,'err')}
  done('¡Pista superada! Todas las filas coinciden.')
 }
 function open(r,timed=false,focus=true){rank=r;game=gen(mode,r);selected=[new Set(game.initial&&game.type==='set'?game.initial:[]),new Set];fields=game.type==='trace'?(game.initial?.slice()||Array(game.seq.length).fill(null)):{};observations=new Map;d=0;remembered=0;seen=false;picks=['',''];chosen=null;speed=timed;start=performance.now();result=['',''];complete=false;render();if(focus)$('mission').focus()}
 function render(){
  $('ranks').replaceChildren();$('actions').replaceChildren();$('board').replaceChildren();
  $('modeTitle').textContent=N[mode];$('phase').textContent=R[rank]+(speed?' / Revancha con tiempo':' / Práctica libre');$('mission').textContent=game.title;$('brief').textContent=game.caption;
  $('marks').textContent=marks[rank]?.best?'Récord personal: '+marks[rank].best+' s.':marks[rank]?.done?'Rango completado.':'';
  R.forEach((x,i)=>button($('ranks'),x+(marks[i]?.done?' ✓':''),()=>open(i),{current:i===rank}));
  let t=game.type;
  if(t==='grid'){
   const cols=game.two?2:1;table([...listHead(),'F',...(game.two?['G']:[])],game.data.map((b,i)=>[i,...b,...Array.from({length:cols},(_,j)=>{const k=i*cols+j;return game.missing.includes(k)?cycle(el('div'),fields[k],[0,1],v=>fields[k]=v,(j?'G':'F')+', fila '+b.join(''),complete):game.expected[k]})]));
   actu('Comprobar tabla',()=>{const fail=game.missing.find(i=>fields[i]!==game.expected[i]);if(fail!=null)return describe('Revisa '+(fail%cols?'G':'F')+' en la fila '+rowLabel(Math.floor(fail/cols))+'. '+game.hint,'err');done('Tabla restaurada. Todas las salidas coinciden.')});
  }
  if(t==='set'||t==='double'){
   table(game.display?['Posición','Marca']:[...listHead(),...(game.f?['F dada']:[]),t==='double'?'Marca F':'Marca',...(t==='double'?['Marca G']:[])],game.data.map((b,i)=>game.display?[game.display[i],mark(i)]:[i,...b,...(game.f?[game.f[i]]:[]),mark(i),...(t==='double'?[mark(i,1)]:[])]));actu('Comprobar filas',verifySets);
  }
  if(t==='probe'||t==='choose'){
   if(game.data){const probe=t==='probe';table([...listHead(),'F'],game.data.map((b,i)=>[i,...b,probe?(observations.has(i)?observations.get(i):button(el('div'),'Probar',()=>{observations.set(i,game.f[i]);render()},{label:'Probar fila '+b.join(''),disabled:complete||observations.size===3})):game.f[i]]))}
   game.answers.forEach(x=>button($('actions'),x,()=>{chosen=x;if(chosen===game.expected)done('¡Correcto! '+x+'.');else describe('No coincide. '+game.hint,'err')},{disabled:complete||(t==='probe'&&observations.size<1)}));
  }
  if(t==='lab'){
   const line=el('div',null,'flip-chip');$('board').append(line);
   button(line,'D = '+d,()=>{d^=1;result=['Cambió D; Q todavía no se mueve.',''];render()},{pressed:!!d,disabled:complete});
   line.append(el('span','→','arrow'),el('span','D • ↑ CLK','chip'),el('span','→','arrow'),el('span','Q = '+remembered,'lamp'+(remembered?' on':'')));
   actu('Pulso ↑',()=>{remembered=step('D',remembered,d);if(remembered){seen=true;result=['Q guardó un 1. Ahora consigue que guarde un 0.',''];render()}else if(seen)done('¡Memoria lista! El pulso copió D en Q.');else{result=['Q sigue en 0. Cambia D antes de pulsar.',''];render()}});
  }
  if(t==='trace'){
   const [a,b]=game.k==='JK'?['J','K']:game.k==='SR'?['S','R']:[game.k,null];
   const wave=el('div');wave.append(waveView(game.k,game.seq,fields,game.q));$('board').append(wave);
   const sync=(i,v)=>{fields[i]=v;wave.replaceChildren(waveView(game.k,game.seq,fields,game.q))};
   table(['Paso',a,...(b?[b]:[]),'Reloj','Q'],game.seq.map(([x,y,e],i)=>[i+1,x,...(b?[y]:[]),e?'↑':'Sin ↑',cycle(el('div'),fields[i],game.k==='SR'?[0,1,'X']:[0,1],v=>sync(i,v),'Q después del paso '+(i+1),complete)]));
   actu('Comprobar cronograma',()=>{const i=game.expected.findIndex((x,j)=>x!==fields[j]);i<0?done('¡Cronograma correcto!'):describe('Revisa el paso '+(i+1)+'. '+game.hint,'err')});
  }
  if(t==='counter'){
   table(['Q₁Q₀ actual','Q₁Q₀ pedido'],all(2).map((b,i)=>[b.join(''),ctr[i].join('')]));
   ['D₁','D₀'].forEach((label,i)=>{const div=el('label',label+': '),s=el('select');s.setAttribute('aria-label',label);s.disabled=complete;const empty=el('option','Elige una expresión');empty.value='';s.append(empty);ctrOpts.forEach(([v],j)=>{const o=el('option',v);o.value=j;s.append(o)});s.value=picks[i];s.onchange=()=>{picks[i]=s.value;describe('')};div.append(s);$('board').append(div)});
   actu('Probar transiciones',()=>{if(picks.includes(''))return describe('Elige una expresión para cada entrada D.','err');for(let i=0;i<4;i++){const cur=all(2)[i],got=picks.map(v=>ctrOpts[v][1](...cur)).join(''),want=ctr[i].join('');if(got!==want)return describe('Con estado '+cur.join('')+', tu circuito va a '+got+'; se esperaba '+want+'.','err')}done('¡Legendario! Cuenta tres estados y se recupera desde 11.')});
  }
  if(game.hint&&!complete)button($('actions'),'Pista',()=>describe(game.hint));
  button($('actions'),speed?'Volver a práctica':marks[rank]?.done?'Revancha con tiempo':'Reiniciar reto',()=>open(rank,!speed&&!!marks[rank]?.done));
  if(complete&&rank<7)actuNext();
  describe(...result)
 }
 function actuNext(){button($('actions'),'Siguiente rango',()=>open(rank+1),{cls:'primary'})}
 document.querySelectorAll('.worlds a').forEach(a=>{if(new URL(a.href).searchParams.get('modo')===mode)a.setAttribute('aria-current','page')});
 open(0,false,false)
}
