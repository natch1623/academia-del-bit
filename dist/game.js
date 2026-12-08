
'use strict';
const names=['Tutorial','Fácil','Intermedio','Difícil','Muy difícil','Extremo','Demonio','Legendario'];
const gateTypes=['AND','OR','XOR','NAND','NOR','XNOR','NOT'];
const gates={AND:(a,b)=>a&b,OR:(a,b)=>a|b,XOR:(a,b)=>a^b,NAND:(a,b)=>1^(a&b),NOR:(a,b)=>1^(a|b),XNOR:(a,b)=>1^(a^b),NOT:a=>1^a};
const hints={AND:'En AND se necesitan dos unos.',OR:'En OR basta un uno.',XOR:'XOR se enciende cuando las entradas son distintas.',NAND:'NAND apaga la luz solo con dos unos.',NOR:'NOR se enciende solo con dos ceros.',XNOR:'XNOR se enciende cuando los bits coinciden.',NOT:'NOT invierte una sola entrada.'};
const bits=(i,n)=>Array.from({length:n},(_,j)=>(i>>(n-1-j))&1);
const all=n=>Array.from({length:2**n},(_,i)=>bits(i,n));
const same=(a,b)=>a.every((x,i)=>x===b[i]);
const dist=(a,b)=>a.reduce((d,x,i)=>d+ +(x!==b[i]),0);
const pop=a=>a.reduce((x,y)=>x+y,0);
const choose=(xs,r=Math.random)=>xs[Math.floor(r()*xs.length)];
const chains=[
 {g:'AND',h:'XOR'},{g:'NOR',h:'OR'},{g:'XOR',h:'NAND'},{g:'XNOR',h:'AND'},{g:'OR',h:'XOR'}
];
const evalChain=(c,a)=>gates[c.h](gates[c.g](a[0],a[1]),a[2]);
const both=(c,a)=>[evalChain(c,a),gates[c.g](a[0],a[1])];
function make(rank,r=Math.random){
 const c=choose(chains,r),g=choose(gateTypes,r),a=choose(all(3),r);
 if(rank===0)return {g:'XOR',start:[0,0],visited:new Set(['00'])};
 if(rank===1){const n=g==='NOT'?1:2, goal=choose([0,1],r);return {g,goal,start:choose(all(n).filter(x=>gates[g](...x)!==goal),r)}}
 if(rank===2)return {c,start:a,goal:evalChain(c,a)};
 if(rank===3){const goal=both(c,a);return {c,goal,start:choose(all(3).filter(x=>!same(both(c,x),goal)),r)}}
 if(rank===4){const goal=evalChain(c,a);return {c,goal,solutions:all(3).filter(x=>evalChain(c,x)===goal).map(x=>x.join('')),selected:new Set}}
 if(rank===5){const start=choose(all(3),r),goal=both(c,choose(all(3).filter(x=>!same(both(c,x),both(c,start))),r));return {c,goal,start,best:Math.min(...all(3).filter(x=>same(both(c,x),goal)).map(x=>dist(x,start))),moves:0}}
 if(rank===6)return {g:choose(gateTypes.filter(x=>x!=='NOT'),r),start:[0,0],probes:new Map};
 return {rows:Array.from({length:6},()=>({gate:'',a:'A',b:'B'})),out:'A'};
}
function verifyDesign(rows,out){
 for(const b of all(3)){
  const values={A:b[0],B:b[1],C:b[2]}; let failed=false;
  function evalRef(k){
   if(Object.hasOwn(values,k))return values[k];
   const i=Number(k.slice(1))-1, v=rows[i];
   if(!v||!gates[v.gate]){failed=true;return 0}
   return values[k]=gates[v.gate](evalRef(v.a),v.gate==='NOT'?0:evalRef(v.b));
  }
  const actual=evalRef(out), wanted=+(pop(b)===2);
  if(failed)return {missing:true};
  if(actual!==wanted)return {b,actual,wanted};
 }
 return {ok:true};
}
if(typeof module!=='undefined')module.exports={gates,all,bits,dist,make,verifyDesign,evalChain,both};

function svgDiagram(spec){
 const S='http://www.w3.org/2000/svg', svg=document.createElementNS(S,'svg');
 const width=spec.b?488:306;svg.setAttribute('viewBox','0 0 '+width+' 150');svg.setAttribute('role','img');svg.setAttribute('class','circuit-svg');
 const make=(n,attrs={},t)=>{const x=document.createElementNS(S,n);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);if(t!=null)x.textContent=t;svg.append(x);return x};
 make('title',{},spec.b?'Diagrama: '+spec.a+' da X; X y C entran a '+spec.b+' para dar F.':'Diagrama de compuerta '+spec.a+' con sus entradas y salida.');
 const wire=(d,live)=>make('path',{d,class:'signal'+(live?' on':'')});
 const text=(x,y,t,cls='diagram-label')=>make('text',{x,y,class:cls},t);
 const gate=(g,x,y)=>{
   const base=g==='NAND'?'AND':g==='NOR'?'OR':g==='XNOR'?'XOR':g;
   let d=base==='AND'?'M0 -27 H25 C59 -27 59 27 25 27 H0 Z':
     base==='NOT'?'M0 -27 L48 0 L0 27 Z':
     base==='?'?'M0 -27 H50 V27 H0 Z':
     'M0 -27 Q34 -29 52 0 Q34 29 0 27 Q20 0 0 -27 Z';
   make('path',{d,transform:'translate('+x+' '+y+')',class:'gate-symbol'});
   if(base==='XOR')make('path',{d:'M-8 -27 Q12 0 -8 27',transform:'translate('+x+' '+y+')',class:'gate-extra'});
   const invert=['NAND','NOR','XNOR','NOT'].includes(g);
   if(invert)make('circle',{cx:x+(base==='NOT'?53:57),cy:y,r:5,class:'gate-symbol'});
   text(x+21,y+5,base==='?'?'?':g,'gate-name');
   return x+(invert?(base==='NOT'?58:62):base==='AND'||base==='?'?50:52);
 };
 const a=spec.a,x=110,y=59, one=a==='NOT';
 const plug=g=>['OR','NOR'].includes(g)?6:['XOR','XNOR'].includes(g)?-2:0;
 text(10,one?y+5:y-13,spec.inA);wire('M48 '+(one?y:y-18)+' H'+(x+plug(a)),spec.values?.[0]===1);
 if(!one){text(10,y+24,spec.inB);wire('M48 '+(y+19)+' H'+(x+plug(a)),spec.values?.[1]===1)}
 const end=gate(a,x,y);
 if(spec.b){
  wire('M'+end+' 59 H226 V60 H'+(272+plug(spec.b)),spec.x===1);text(211,47,spec.x==null?'X':'X='+spec.x);
  text(180,112,spec.inC);wire('M226 106 H248 V96 H'+(272+plug(spec.b)),spec.values?.[2]===1);
  const end2=gate(spec.b,272,78);
  wire('M'+end2+' 78 H421',spec.f===1);text(432,83,spec.out);
 }else{
  wire('M'+end+' 59 H235',spec.f===1);text(245,64,spec.out);
 }
 return svg
}

if(typeof document!=='undefined'){
 const by=id=>document.getElementById(id), ranks=by('ranks'), board=by('board'),actions=by('actions'),feedback=by('feedback'),record=by('record');
 const k='academia-bit-gates-v1'; let history={};try{history=JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{}
 let n=0,p,a,begin,finished,msg='',kind='',speed=false;
 const labels=['A','B','C'];
 const ui=(tag,value,cls)=>{const x=document.createElement(tag);if(value!=null)x.textContent=value;if(cls)x.className=cls;return x};
 const btn=(where,label,cb,opts={})=>{const b=ui('button',label,opts.cls);b.type='button';b.disabled=!!opts.disabled;if(opts.pressed!==undefined)b.setAttribute('aria-pressed',opts.pressed);if(opts.current)b.setAttribute('aria-current','true');if(opts.label)b.setAttribute('aria-label',opts.label);b.addEventListener('click',cb);where.appendChild(b);return b};
 const problem=[
  ['La luz de XOR','Prueba las cuatro combinaciones. La fila iluminada sigue tus interruptores.'],
  ['Enciende la consola','Una compuerta, un objetivo. Mueve las entradas y comprueba.'],
  ['Predice la salida','La salida de la primera compuerta alimenta la segunda junto al bit C. Elige F antes de probar.'],
  ['Dos luces, una misión','Controla tres entradas para lograr las dos salidas a la vez. X sale de la primera compuerta.'],
  ['Atrapa todas las soluciones','Aquí no basta una combinación. Marca todas las filas que generan el valor pedido.'],
  ['Ruta mínima','Cada toque cuesta un movimiento. Llega al patrón de las dos luces usando el mínimo.'],
  ['La puerta invisible','Tienes hasta tres pruebas. Mira qué devuelve la caja y deduce cuál de las seis compuertas oculta.'],
  ['Alarma de exactamente dos','Diseña un circuito cuya salida sea 1 solo cuando exactamente dos de A, B y C valgan 1. Tienes seis puertas; cada una toma entradas o salidas anteriores.']
 ];
 const choiceBits=()=>a.join('');
 const secs=()=>Math.max(1,Math.round((performance.now()-begin)/1000));
 const say=(t,c='')=>{msg=t;kind=c;feedback.textContent=t;feedback.className='status '+c};
 function win(t){
  finished=true;const time=secs(),old=history[n]||{};history[n]={done:true,best:speed?Math.min(old.best??Infinity,time):old.best};try{localStorage.setItem(k,JSON.stringify(history))}catch{}
  msg=t+(speed?' Tiempo: '+time+' s.':'');kind='ok';render();
 }
 function go(x,mode=false,focus=true){n=x;speed=mode;p=make(n);a=p.start?.slice();begin=performance.now();finished=false;msg='';kind='';render();if(focus)by('mission').focus()}
 function toggles(){const x=ui('div',null,'controls');board.append(x);a.forEach((v,i)=>btn(x,labels[i]+' = '+v,(e)=>{a[i]^=1;if(n===0)p.visited.add(choiceBits());if(n===5)p.moves++;msg='';kind='';render();board.querySelectorAll('[aria-label^="Cambiar"]')[i]?.focus()},{pressed:!!v,disabled:finished,label:'Cambiar '+labels[i]+', ahora '+v}))}
 function flow(){
  const reveal=n===0||n===1||n===3||n===5, values=a||[];
  const first=p.c?.g??(n===6?'?':p.g), second=p.c?.h;
  const xv=second&&values.length===3&&reveal?gates[first](values[0],values[1]):null;
  const fv=reveal&&values.length?(second?evalChain(p.c,values):gates[first](...values)):null;
  const label=(k,i)=>values[i]===undefined?k:k+'='+values[i];
  const out=n===1?'F → '+p.goal:n===4?'F → '+p.goal:fv==null?'F':'F='+fv;
  board.append(svgDiagram({a:first,b:second,inA:label('A',0),inB:label('B',1),inC:label('C',2),values,x:xv,f:fv,out}));
 }
 function lamp(text,v){const el=ui('span',text+' '+(v==null?'?':v),'lamp'+(v===1?' on':''));return el}
 function switches(){const line=ui('div',null,'flow');line.append(lamp('X',both(p.c,a)[1]),lamp('F',both(p.c,a)[0]));board.append(line)}
 function table(head,content,live){
  const t=ui('table'),tt=ui('thead'),row=ui('tr'),body=ui('tbody');
  head.forEach(h=>{const th=ui('th',h);th.scope='col';row.append(th)});tt.append(row);t.append(tt,body);
  content.forEach((line,i)=>{const tr=ui('tr',null,i===live?'live':'');line.forEach(v=>{const td=ui('td');typeof v==='object'?td.append(v):td.textContent=v;tr.append(td)});body.append(tr)});
  board.append(t)
 }
 function sourceSelect(row,i,side){
  const x=ui('select');x.setAttribute('aria-label',side==='a'?'Primera entrada de G'+(i+1):'Segunda entrada de G'+(i+1));
  [...labels,...Array.from({length:i},(_,j)=>'G'+(j+1))].forEach(v=>{const o=ui('option',v);x.append(o)});
  x.value=row[side];x.disabled=finished||(side==='b'&&row.gate==='NOT');x.onchange=()=>{row[side]=x.value;say('')};return x
 }
 function build(){
  p.rows.forEach((g,i)=>{const el=ui('div',null,'gateRow');el.append(ui('b','G'+(i+1)));
   const sel=ui('select');sel.setAttribute('aria-label','Tipo de compuerta G'+(i+1));['',...gateTypes].forEach(v=>{const o=ui('option',v||'Sin usar');o.value=v;sel.append(o)});sel.value=g.gate;sel.disabled=finished;
   const y=sourceSelect(g,i,'b');sel.onchange=()=>{g.gate=sel.value;y.disabled=g.gate==='NOT';say('')};
   el.append(sel,sourceSelect(g,i,'a'),y);board.append(el);
   const preview=ui('div',null,'legend-preview');
   const refresh=()=>{preview.replaceChildren();if(g.gate)preview.append(svgDiagram({a:g.gate,inA:g.a,inB:g.b,out:'G'+(i+1)}))};
   refresh();board.append(preview);el.addEventListener('change',refresh)
  });
  const label=ui('label','Salida F: '),sel=ui('select');[...labels,...p.rows.map((_,i)=>'G'+(i+1))].forEach(v=>sel.append(ui('option',v)));sel.value=p.out;sel.onchange=()=>{p.out=sel.value;say('')};sel.disabled=finished;label.append(sel);board.append(label);
 }
 function action(label,cb,disabled=false){return btn(actions,label,cb,{cls:'primary',disabled})}
 function render(){
  ranks.replaceChildren();board.replaceChildren();actions.replaceChildren();names.forEach((t,i)=>btn(ranks,t+(history[i]?.done?' ✓':''),()=>go(i),{current:i===n}));
  by('phase').textContent=names[n]+(speed?' / Revancha con tiempo':' / Práctica libre');by('mission').textContent=problem[n][0];by('brief').textContent=problem[n][1];
  switch(n){
   case 0:flow(['A, B','XOR']);toggles();board.append(lamp('Luz',gates.XOR(...a)));table(['A','B','Salida'],all(2).map(x=>[...x,gates.XOR(...x)]),parseInt(choiceBits(),2));
    action('Completar tutorial',()=>win('XOR enciende la luz con 01 y con 10.'),finished||p.visited.size<4);record.textContent='Combinaciones probadas: '+p.visited.size+' de 4';break;
   case 1: flow([labels.slice(0,a.length).join(', '),p.g,'Meta F='+p.goal]);toggles();board.append(lamp('Salida',gates[p.g](...a)));
    action('Comprobar',()=>gates[p.g](...a)===p.goal?win('¡Misión cumplida! '+hints[p.g]):say(hints[p.g],'err'),finished);break;
   case 2:flow(['A='+a[0]+', B='+a[1],p.c.g+' → X','X y C='+a[2],p.c.h+' → F']);
    [0,1].forEach(v=>action('F = '+v,()=>v===p.goal?win('Correcto: primero X='+gates[p.c.g](a[0],a[1])+', luego F='+p.goal+'.'):say('Primero aplica '+p.c.g+' a A y B; lleva ese bit a '+p.c.h+' junto a C.','err'),finished));break;
   case 3:case 5:flow(['A, B',p.c.g+' → X','X, C',p.c.h+' → F']);toggles();switches();board.append(ui('p','Meta: X='+p.goal[1]+' y F='+p.goal[0]+(n===5?' · Toques: '+p.moves+(finished?' / mínimo '+p.best:''):'')));
    action('Comprobar',()=>{if(!same(both(p.c,a),p.goal))return say('Un LED no coincide. Revisa primero X; después, F.','err');if(n===5&&p.moves!==p.best)return say('Llegaste, pero existe una ruta de '+p.best+' toque(s). Reinicia la misma misión.','err');win('¡Las dos luces coinciden!'+(n===5?' Ruta mínima: '+p.best+' toque(s).':''))},finished);
    if(n===5)btn(actions,'Reiniciar misión',()=>{a=p.start.slice();p.moves=0;begin=performance.now();finished=false;msg='';kind='';render()});break;
   case 4:flow(['A, B',p.c.g+' → X','X, C',p.c.h+' → F='+p.goal]);table(['A','B','C','Cumple'],all(3).map(x=>{const key=x.join(''),b=ui('button',p.selected.has(key)?'Marcada':'Marcar');b.type='button';b.disabled=finished;b.setAttribute('aria-label','Marcar combinación '+key);b.setAttribute('aria-pressed',p.selected.has(key));b.onclick=()=>{p.selected.has(key)?p.selected.delete(key):p.selected.add(key);b.textContent=p.selected.has(key)?'Marcada':'Marcar';b.setAttribute('aria-pressed',p.selected.has(key));say('')};return [...x,b]}));
    action('Validar filas',()=>{const wrong=all(3).map(x=>x.join('')).find(x=>p.selected.has(x)!==p.solutions.includes(x));wrong===undefined?win('Encontraste todas las combinaciones.') : say('Revisa la fila '+wrong+': calcula X antes de F.','err')},finished);break;
   case 6:flow(['A, B','? → F']);toggles();
    board.append(ui('p','Pruebas: '+p.probes.size+'/3'+(p.probes.size?' · '+Array.from(p.probes,([key,v])=>key+' da '+v).join(' · '):'')));
    action('Probar entradas',()=>{p.probes.set(choiceBits(),gates[p.g](...a));msg='';kind='';render()},finished||p.probes.size>=3||p.probes.has(choiceBits()));
    gateTypes.filter(x=>x!=='NOT').forEach(g=>btn(actions,g,()=>{const possible=gateTypes.filter(x=>x!=='NOT'&&[...p.probes].every(([q,v])=>gates[x](...q.split('').map(Number))===v));if(possible.length>1&&p.probes.size<3)return say('Todavía hay '+possible.length+' puertas compatibles. Elige una entrada que permita distinguirlas.','err');if(possible.length>1)return say('Estas tres pruebas no bastaron para distinguir dos puertas. Juega otra ronda; prueba 00, 01 y 11.','err');g===p.g?win('Descubriste '+g+'. '+hints[g]):say('Esa puerta contradice al menos una de tus pruebas.','err')},{disabled:finished||p.probes.size===0}));break;
   case 7:build();action('Probar las ocho combinaciones',()=>{const r=verifyDesign(p.rows,p.out);if(r.ok)win('¡Legendario! Las ocho combinaciones pasaron.');else if(r.missing)say('La salida depende de una compuerta que está sin usar.','err');else say(r.b.join('')+': tu salida da '+r.actual+' y se esperaba '+r.wanted+'.','err')},finished);
    btn(actions,'Pista de diseño',()=>say('Si C es 0, necesitas A y B en 1. Si C es 1, necesitas que A y B sean distintos. Combina ambos casos.'),{disabled:finished});break
  }
  if(n!==0)record.textContent=history[n]?.best?'Récord personal: '+history[n].best+' s.':history[n]?.done?'Rango completado.':'';
  if(n!==0)btn(actions,speed?'Volver a práctica':history[n]?.done?'Revancha con tiempo':'Otra misión',()=>go(n,!speed&&!!history[n]?.done),{});
  if(finished&&n<7)action('Siguiente rango',()=>go(n+1));
  say(msg,kind)
 }
 go(0,false,false)
}
