'use strict';
const $=s=>document.querySelector(s), game=$('#game'),pos=['0 0','100% 0','0 100%','100% 100%'];
$('#dust').innerHTML=Array.from({length:44},(_,i)=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+i*.39+'s"></i>').join('');
let audio,sound=true,scene=0,page='',en=false,hint=false,msg='',s={},playing=false;
function tone(f,d=.25,delay=0,end=f){
 if(!audio||!sound)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)
}
const chime=()=>[392,494,587,784].forEach((f,i)=>tone(f,.9,i*.14));
function fresh(){
 s={food:0,bag:[0,0,0,0,0,0],pipes:[1,1,1,2,2,2,3,2,3,0,0,1,1,3,0,0],boat:false,dials:[0,0,0],radio:false,scan:{},found:false,leg:0,route:[20],orders:false,verse:0,notes:[],mix:[],stars:[],name:'',ending:''};
 scene=0;openPage('')
}
const B=(id,label,c='')=>`<button data-id="${id}" class="${c}">${label}</button>`,go=(id,label)=>B(id,label,'gold'),row=x=>'<div class="row">'+x+'</div>',slot=x=>'<div class="slot">'+x+'</div>',P=x=>'<p>'+x+'</p>',head=x=>'<h2>'+x+'</h2>';
const talk=(i,x)=>`<div class="talk"><div class="face" style="background-position:${pos[i]}"></div><div><b>${['Vera · farera','Nico · marinero','Lola · frutera',s.name||'La cría'][i]}</b>${P(x)}</div></div>`;
const grid=(n,w,x,c='')=>`<div class="grid ${c}" style="--n:${n};--w:${w}px">${x}</div>`;
const cells=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pin=(x,y,id,label,done=false)=>`<button class="pin" style="left:${x}%;top:calc(50% + (var(--sceneH,100vh) * ${(y-50)/100}))" data-id="${id}"><b>${done?'✓':'✧'}</b><span>${label}</span></button>`;
function openPage(p){page=p;hint=false;msg='';draw(true)}
function place(n){scene=n;openPage('')}
function win(p){chime();openPage(p)}
const supplies=['Pan','Queso','Agua','Naranja','Manzana','Zumo'], prices=[1,3,1,2,1,3];
const orders=[
 ['Nico y yo tenemos sed. Dos botellas de agua en total y una naranja para cada uno. Nada más.','Nico and I are thirsty. Two bottles of water in total, one orange each.','2 × Agua, 2 × Naranja',[0,0,2,2,0,0]],
 ['Para tres marineros, un pan por persona. Comparten un queso. El más joven quiere también una manzana.','Three sailors get one loaf each and share one cheese. The youngest wants an apple too.','3 × Pan, 1 × Queso, 1 × Manzana',[3,1,0,0,1,0]],
 ['Vera tiene seis euros. Quiere un zumo y dos frutas diferentes. Hay que gastar todo el dinero.','Vera has six euros. One juice and two different fruits. Spend it all.','1 × Zumo, 1 × Naranja, 1 × Manzana',[0,0,0,1,1,1]]
];
// Each tile uses N,E,S,W bit masks. Water propagates only across matching edges.
const base=[10,10,10,12,6,10,10,9,3,10,10,12,10,10,10,9];
function mask(i){let m=base[i],r=s.pipes[i];return ((m<<r)|(m>>(4-r)))&15}
function flow(){
 let wet=new Set(),queue=mask(0)&8?[0]:[];
 while(queue.length){let i=queue.pop();if(wet.has(i))continue;wet.add(i);
 [-4,1,4,-1].forEach((d,j)=>{let k=i+d;if(k<0||k>15||d===1&&i%4===3||d===-1&&i%4===0)return;
 if(mask(i)&1<<j && mask(k)&1<<((j+2)%4))queue.push(k)})
 }return wet
}
function pipeBoard(){
 const wet=flow();
 return grid(4,274,cells(16,i=>{
 let path=['M30 30V0','M30 30H60','M30 30V60','M30 30H0'].filter((_,j)=>mask(i)&1<<j).join('');
 return B('pipe'+i,`<svg viewBox="0 0 60 60" role="img" aria-label="Tramo ${i+1} ${['norte','este','sur','oeste'].filter((_,j)=>mask(i)&1<<j).join(' ')}"><path d="${path}" stroke="${wet.has(i)?'#76fff3':'#a1afc5'}" stroke-width="9" stroke-linecap="round"/><circle cx="30" cy="30" r="6" fill="#123049" stroke="#ffe1a3"/></svg>`)
 })) 
}
const legs=[
 {to:4,rocks:[5,8,12,16,19,23],ways:[['conchas',21],['cueva',11],['luna',3]],text:'Primero las conchas, después la cueva y al final la luna.',en:'Shells, cave, moon.',help:'→ ← ↑ ↑ → ↑ ↑ → → →'},
 {to:9,rocks:[6,8,11,18,21],ways:[['torre',0],['ancla',17],['sal',2]],text:'El ancla va antes que la torre. La sal va después de la torre.',en:'Anchor before tower. Salt after tower.',help:'↑ → → ← ← ↑ ↑ ↑ → → → → ↓'},
 {to:0,rocks:[1,3,7,16,19,22],ways:[['sol',4],['coral',24],['playa',6]],text:'Antes de ir a la playa, pasa por el sol. Empieza por el coral.',en:'Visit the sun before the beach. Start at the coral.',help:'↑ ↑ → → ↓ → ↓ → ← ↑ ↑ → ↑ ↑ ↓ ← ↓ ← ← ↑ ↓ ← ↑ ↑'}
];
const symbols=['☾','✧','≈','☀'],names=['Luna','Estrella','Ola','Sol'],freq=[262,330,392,494],songs=[[0,2,1],[3,1,0,2],[0,2,1,3,0,1]];
const notes=a=>a.map(i=>symbols[i]).join('　')||'·　·　·';
const keys=()=>row(names.map((n,i)=>B('note'+i,'<strong>'+symbols[i]+'</strong>'+n,'key')).join(''));
function play(seq){
 playing=true;let i=0;
 function beat(){
 if(i===seq.length){playing=false;draw();return}
 let k=seq[i++];tone(freq[k],.8,0,freq[k]*1.05);
 document.querySelectorAll('.key').forEach((b,j)=>b.classList.toggle('on',j===k));
 $('#beat').textContent=names[k]+'  '+symbols[k];setTimeout(()=>{if($('#beat'))$('#beat').textContent='·';document.querySelectorAll('.key').forEach(b=>b.classList.remove('on'))},480);
 setTimeout(beat,650)
 }beat()
}
function mission(){
 if(scene===1)return s.boat&&s.food===3?'¡Al faro! Ya tenéis las dos pistas.':'Buscad las dos pistas del puerto · '+(+s.boat+(s.food===3))+'/2';
 return !s.radio?'Sintonizad la radio':!s.found?'Buscad la señal en la ventana':s.leg<3?'Trazad la ruta en el mapa':'Encended la linterna'
}
let evKey=false;document.addEventListener('keydown',()=>evKey=true);document.addEventListener('pointerdown',()=>evKey=false);
function draw(enter=false){
 const prev=$('.shade')?.scrollTop||0,focus=document.activeElement?.dataset.id;
 $('#view').style.backgroundPosition=pos[scene];
 $('#stage').className='scene'+scene;
 let out=`<header><div class="brand"><b>✧</b> SPANISH BEYOND</div><div class="row">${scene&&scene!==3?B('log','Bitácora') : ''}${B('audio',sound?'♫ On':'♫ Off')}</div></header>`;
 if(!scene)out+=`<div class="hero"><small>Costa de Cádiz　·　23:47</small><h1>El canto<br><em>del faro</em></h1>${go('start','Empezar　 →')}<p>1–3 jugadores　 ·　 25 min</p></div>`;
 if(scene===1)out+=pin(21,62,'boat','El barco',s.boat)+pin(83,60,'food','El mercado',s.food===3)+pin(72,22,'tower','El faro')+pin(45,40,'sea','El mar',s.stars.includes(0));
 if(scene===2)out+=pin(17,52,'radio','Radio',s.radio)+pin(50,27,'window','Ventana',s.found)+pin(53,76,'map','Mapa',s.leg===3)+pin(83,34,'lamp','Linterna')+pin(36,56,'bottle','Botella',s.stars.includes(1));
 if(scene===1||scene===2)out+='<footer>'+ (scene===2?B('port','← Puerto'):'')+'<span>'+mission()+'</span></footer>';
 if(scene===3)out+=`<div class="final enter"><small>Amanecer · ${s.ending}</small>${head(s.name+' vuelve a casa')}${P(s.ending==='El secreto'?'Solo vosotros conocéis su canción. Cada miércoles, el mar os la devuelve.':'En el puerto todos cantan vuestra melodía. Dos voces contestan desde el mar.')}${row(B('replay','♫ Vuestro canto')+B('journal','Bitácora final')+B('again','Otra partida'))}</div>`;
 if(page){
 let [title,body,english,tip,actions='',locked=false]=panel();
 out=`<div class="shade"><article class="${enter?'enter':''}"><div class="tools"><small>${title}</small>${english?B('en','EN',en?'on':''):''}${tip?B('hint','Pista',hint?'on':''):''}${locked?'':B('close','✕')}</div>${body}${en&&english?'<div class="en" lang="en">'+english+'</div>':''}${hint&&tip?'<div class="hint">'+tip+'</div>':''}<div role="status" class="msg" ${msg?'':'hidden'}>${msg}</div>${actions?row(actions):''}</article></div>`
 }
 game.innerHTML=out;
 if($('.shade'))$('.shade').scrollTop=enter?0:prev;
 if(!enter&&evKey&&focus)document.querySelector('[data-id="'+focus+'"]')?.focus({preventScroll:true});
 if(enter&&evKey)game.querySelector('button')?.focus({preventScroll:true});
}
function panel(){
 const next=go('close','Seguir　→'),none='',back=B('close','Volver');
 switch(page){
 case 'start':return ['23:47 · La llamada',head('¿Habéis oído eso?')+talk(0,'¡Una ballena en el cielo! Es una madre que busca a su cría. La pequeña está sola en el mar. Si juntamos sus voces, la madre podrá bajar.')+P('Mi radio ha perdido la señal. Nico y Lola conocen la frecuencia. Buscadlos en el puerto.'),'A whale in the sky has lost her calf at sea. Reunite their voices to bring her down. Find Nico and Lola in the harbour for the radio frequency.',none,go('team','Vamos al puerto →')];
 case 'team':return ['Tripulación',head('Un iPad, dos voces')+P('Una persona lee las pistas y otra toca la pantalla. Cambiad de papel en cada lugar. Si sois tres, el tercero lleva la bitácora.')+P('¿Juegas a solas? Puedes volver a leer todas las pistas.'),'One reads clues aloud, one operates the controls. Swap each scene. A third player can keep track of clues. Solo? Reopen clues whenever you like. EN stays on until tapped again.',none,go('port','Desembarcar →')];
 case 'log':case 'journal':return ['Bitácora · '+s.stars.length+'/3 estrellas',head(scene===3?'Guardas del faro':mission())+
 P('Nico · '+(s.boat?'Primera cifra: siete. Última: la mitad de ocho.':'El barco rojo'))+P('Lola · '+(s.food===3?'La cifra del centro es dos menos que la primera.':'El mercado'))+
 (s.radio?P('Radio 754 · Al este del centro, en la mitad norte.'):none)+(s.name?P(s.name+' · '+s.leg+'/3 tramos'):none)+P('✧ '+(s.stars.map(i=>['La escama','La carta','La estrella fugaz'][i]).join(' · ')||'Hay recuerdos ocultos en el puerto, el taller y la ruta.'))+
 (scene===3?slot(notes(s.mix))+P('Contad a otro equipo cómo la salvasteis. «Primero… Después… Al final…»')+(s.stars.length===3?talk(0,'¡Tres estrellas! Mirad el cielo. Desde hoy hay una constelación con vuestro nombre: la Tripulación del Miércoles.'):none):none),'Boat and market give the frequency. Then radio, window, chart and lantern. Optional stars are hidden in the sea, a bottle and on the chart. At the end tell another crew your story.',none,back];
 case 'sea':return ['Una escama de luz',talk(1,'¿Una ballena con escamas? ¡Qué va! Es un trocito de estrella. Mi abuelo decía que las ballenas de aquí duermen en el cielo.')+slot('✧　La escama'),'A whale with scales? No way! It’s a tiny piece of a star. Grandpa said the whales here sleep in the sky.',none,next];
 case 'bottle':return ['Dentro de la botella',talk(0,'¡Mi letra! «Querida ballena, tengo ocho años y quiero saber si tú también tienes miedo a la oscuridad. Vera». Nunca me contestó. Hasta hoy.')+slot('✧　La carta'),'My handwriting! “Dear whale, I’m eight. Are you afraid of the dark too?” She never replied. Until today.',none,next];
 case 'tower':return ['Puerta del faro',talk(0,'Os espero arriba. Antes, necesito las pistas de Nico y Lola.'),'Get both clues first.',none,back];
 case 'food':{
 if(s.food===3)return ['Mercado · pedido listo',talk(2,'¡Me habéis salvado la noche! La cifra del centro es dos menos que la primera. Y decidle a Nico que me debe un zumo.'),'The middle digit is two less than the first.',none,next];
 const [text,eng,help]=orders[s.food];
 return ['Mercado · cesta '+(s.food+1)+'/3',talk(2,(s.food?'':'¡Cerramos ya! Ayudadme con las últimas cestas y os doy mi pista. ')+text)+
 '<div class="row goods">'+supplies.map((x,i)=>B('add'+i,'<strong>'+s.bag[i]+' ×</strong>'+x+' · '+prices[i]+' €',s.bag[i]?'on':'')).join('')+'</div>'+slot('Total　'+s.bag.reduce((v,n,i)=>v+n*prices[i],0)+' €'),
 'Pack the last orders for Lola. Tap to add. '+eng,help,B('empty','Vaciar')+go('give','Entregar')]}
 case 'boat':return s.boat?['El barco · motor en marcha',talk(1,'¡Funciona! Primera cifra: siete. Última cifra: la mitad de ocho. ¿Lola ha dicho algo de un zumo?'),'First digit seven. Last digit half of eight.',none,next]:
 ['Barco · bomba de agua',talk(1,'¡Nos hundimos! Girad los tubos para conectar la entrada de arriba a la izquierda con la salida de abajo a la izquierda. Usad los 16.')+pipeBoard()+P('Entrada →　'+flow().size+' / 16　← Salida'),'Tap pipes to rotate. Connect all 16 from the left edge of the top row to the left edge of the bottom row.', 'Una serpiente → ↓ ← ↓ → ↓ ←. Las curvas van al final de cada fila.',B('resetPipe','Deshacer todo')+go('pump','Bombear')];
 case 'radio':return s.radio?['Radio · 754',talk(0,'La señal viene del este del centro, en la mitad norte. Mirad por la ventana.'),'East of centre, northern half. Look out the window.',none,next]:
 ['Radio · onda corta',talk(0,'Nico dice que el primer número es siete y el último es la mitad de ocho. Lola dice que el del medio es dos menos que el primero.')+
 row(s.dials.map((n,i)=>'<div>'+B('up'+i,'＋')+'<div class="dial">'+n+'</div>'+B('down'+i,'−')+'</div>').join('')),'First seven, last half of eight. Middle two less than the first.','754',go('tune','Sintonizar')];
 case 'locked':return ['Taller',head(mission()),'Use the radio, then the window, the chart and finally the lantern.',none,back];
 case 'window':return s.found?['Ventana',talk(3,'♪　…　♪')+P('La cría os sigue. Abrid el mapa.'),'The calf follows you. Open the map.',none,next]:
 ['Ventana · hidrófono',P('Al este del centro, en la mitad norte. Tocad el mar para escuchar. Cada número indica cuántos pasos faltan, sin diagonales.')+
 grid(6,318,cells(36,i=>B('scan'+i,s.scan[i]??'·')), 'sonar')+P('Norte ↑　　Este →'),'East of centre in the northern half. Each reading is the number of horizontal and vertical steps to the calf.','Fila 2, columna 5.'];
 case 'name':return ['Contacto · 01:12',talk(3,'♪　…　♪')+P('¡Aquí está! Elegid un nombre. Luego guiadla hasta su madre con el mapa.'),'Choose her name, then guide her on the chart.',none,['Brisa','Chispa','Sal'].map(n=>B('name'+n,n)).join(''),true];
 case 'map':return chart();
 case 'land':return ['Mar abierto',talk(0,'¡Ya veo a '+s.name+' bajo el faro! Ahora toca hablar balleno. Sí, balleno. Usad la linterna para enviar música al cielo.'),'The calf is below us! Use the lantern to send music to the sky.',none,next];
 case 'lamp':return s.verse<3?['Linterna · eco '+(s.verse+1)+'/3',talk(0,'Una persona dice los símbolos en voz alta. La otra repite el canto con las luces. ¡Luego cambiad!')+
 row(B('listen','▷　Oír y ver')+'<b id="beat" class="sea">·</b>')+keys()+slot(notes(s.notes)),'Play the call. One player says the symbols in Spanish, the other repeats them on the keys. Then swap.',songs[s.verse].map(i=>names[i]).join(' → '),B('clear','Borrar')+go('send','Enviar eco')]:
 ['El último compás',talk(0,'Su madre ya la oye. Falta vuestra firma. Inventad juntos una melodía de ocho notas. Cuatro cada uno.')+keys()+slot(notes(s.mix)),'Make your own eight-note call. Four notes each. The whales will sing it back.',none,B('clear','Borrar')+B('preview','▷ Probar')+go('finish','Iluminar el cielo')];
 case 'choice':return ['05:58 · El último destello',head('La madre desciende')+P('El puerto todavía duerme. ¿Despertamos a todo el pueblo con nuestra canción o guardamos el secreto? Decidid juntos y explicad por qué.'),'Wake the village with your song or keep the secret? Agree and say why.',none,go('public','Que suene en el puerto')+B('private','Guardar el secreto'),true];
 case 'again':return ['Volver al inicio',P('¿Empezar una partida nueva? Se perderá este canto.'),'Start over and lose this song?',none,back+go('restart','Sí, empezar')];
 }
}
const icons={
 roca:'<path fill="#46546a" stroke="#9eafba" d="M3 32L13 14 19 20 30 5 45 29 50 22 57 32Z"/><path d="M19 20L30 5 27 19 36 27Z" fill="#cfd2cd"/>',
 ballena:'<path fill="#104367" d="M4 23Q3 10 18 10C37 10 26 31 48 19Q40 15 43 7Q49 8 51 14Q53 8 59 9Q59 17 53 20Q44 35 24 33Q4 35 4 23Z"/><circle cx="13" cy="21" r="2" fill="white"/><path d="M16 8Q16 3 12 3M17 8Q18 2 22 3" fill="none" stroke="#104367" stroke-width="2"/>',
 meta:'<path d="M19 33V4H46L38 12 46 20H21" fill="#ff8758" stroke="#ffdfa1" stroke-width="2"/>',
 conchas:'<path d="M25 34L9 16Q11 3 30 3T51 16L35 34ZM30 34V4M30 34L16 8M30 34L44 8" stroke="#ffd19d" stroke-width="2" fill="#8d5544"/>',
 cueva:'<path d="M4 33L14 12 32 4 48 14 56 33H41Q30 5 19 33Z" fill="#e1a961"/>',
 luna:'<path d="M36 3A16 16 0 1 0 46 26A17 17 0 0 1 36 3"/>',
 sol:'<circle cx="30" cy="19" r="12"/><circle cx="30" cy="19" r="17" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4" fill="none"/>',
 torre:'<path d="M18 34L22 12H38L42 34H33V24H27V34ZM19 10L30 2 41 10Z"/>',
 ancla:'<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="30" cy="7" r="5"/><path d="M30 12V34M21 18H39M13 21Q30 46 47 21M12 28L13 21 20 23M40 23L47 21 48 28"/></g>',
 sal:'<path d="M7 32L22 12 29 19 37 6 55 32Z" fill="#e8faf8"/>',
 playa:'<path d="M5 31Q25 23 55 32M29 27L34 11M18 10Q32 -5 46 17Z" stroke="currentColor" stroke-width="3"/>',
 coral:'<path d="M30 35V9M30 27Q17 25 17 9M30 21Q43 18 43 5M18 16L10 12M42 12L49 10" stroke="#ff9587" stroke-width="5" stroke-linecap="round" fill="none"/>'
};
function marker(key){
 return '<svg viewBox="0 0 60 38" fill="currentColor" aria-hidden="true">'+icons[key]+'</svg>'
}
const order=[[0,1,2],[1,0,2],[1,0,2]];
function passed(){
 let n=0;
 for(let k of s.route)if(n<3&&legs[s.leg].ways[order[s.leg][n]][1]===k)n++;
 return n
}
function chart(){
 if(s.leg===3)return ['Carta náutica',P('Ruta completa. '+s.name+' espera junto a la linterna.'),'Route complete. Use the lantern.','',B('close','Volver')];
 let l=legs[s.leg],title='Mapa · tramo '+(s.leg+1)+'/3';
 if(s.orders)return [title,talk(1,(s.leg?'¡Bien! Cambiad de papel. ':'')+l.text)+P('Da instrucciones sin enseñar la pantalla. «Sube, baja, a la derecha, a la izquierda». Después de los tres lugares, id a la bandera ⚑.'),l.en+' Give directions: up, down, right, left. After all three, reach the flag.',l.help,go('orders','Pasar el mando')];
 return [title,P('Tocad una casilla vecina. Evitad las rocas. '+passed()+'/3 lugares en orden.')+
 grid(5,335,cells(25,i=>{
 let way=l.ways.find(w=>w[1]===i);
 let label=i===l.to?'⚑':l.rocks.includes(i)?'▲':way?way[0]:i===22&&s.leg===0?'✧':s.route.includes(i)?'·':'';
 const here=i===s.route[s.route.length-1],kind=here?'ballena':way?way[0]:label==='▲'?'roca':label==='⚑'?'meta':'';
 const glyph=kind?marker(kind)+(way&&!here?way[0]:''):label;
 return B('step'+i,glyph,here?'on':way?'isle':s.route.includes(i)?'trail':'').replace('<button','<button aria-label="Fila '+(1+Math.floor(i/5))+', columna '+(1+i%5)+' '+(kind||label)+'"')
 }), 'chart')+P('Ballena · '+s.name+'　　 Bandera · Destino'),'Tap an adjacent square, no diagonals. Visit three places in the order Nico gives you, then the flag. Avoid rocks. Undo with ↶.',l.help,B('undo','↶ Atrás')+B('reset','Reiniciar tramo')+go('orders','Ver órdenes')];
}
function say(x){msg=x;tone(170,.35,0,120);draw();$('.msg')?.scrollIntoView({block:'nearest'})}
function sing(){
 s.mix.forEach((v,i)=>{tone(freq[v],.8,i*.38,freq[v]*1.05);if(scene===3){tone(freq[v]/2,1.3,3.3+i*.42,freq[v]*.56);if(s.ending==='La fiesta')tone(freq[v]*1.5,.7,3.3+i*.42)}})
}
function star(i){if(!s.stars.includes(i)){s.stars.push(i);chime()}}
game.addEventListener('click',ev=>{
 const id=ev.target.closest('button')?.dataset.id;if(!id||playing)return;
 if(!audio&&sound)try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{sound=false}
 if(audio?.state==='suspended'&&(sound||id==='audio'))audio.resume();
 const i=Number(id.match(/\d+$/)?.[0]);msg='';
 switch(id){
 case 'audio':sound=!sound;if(!sound&&audio)audio.suspend();if(sound)tone(440);break;
 case 'close':return openPage('');
 case 'restart':return fresh();
 case 'en':en=!en;break;
 case 'hint':hint=!hint;break;
 case 'port':return place(1);
 case 'sea':star(0);return openPage('sea');
 case 'bottle':star(1);return openPage('bottle');
 case 'tower':if(s.food===3&&s.boat)return place(2);return openPage('tower');
 case 'start':tone(174,2,0,330);return openPage(id);
 case 'empty':s.bag.fill(0);break;
 case 'give':{
 let goal=orders[s.food][3],j=s.bag.findIndex((v,k)=>v!==goal[k]);
 if(j!==-1)return say(s.bag[j]>goal[j]?'Hay demasiado de esto: '+supplies[j]+'. Vaciad la cesta.':'Falta algo: '+supplies[j]+'.');
 s.food++;s.bag.fill(0);return win('food')}
 case 'resetPipe':s.pipes=[1,1,1,2,2,2,3,2,3,0,0,1,1,3,0,0];break;
 case 'pump':if(flow().size!==16||!(mask(12)&8))return say('El agua no sale. Empezad con tres tubos horizontales arriba.');s.boat=true;return win('boat');
 case 'tune':if(s.dials.join('')!=='754')return say('Solo ruido… Revisad las tres cifras.');s.radio=true;return win('radio');
 case 'window':return openPage(s.radio?'window':'locked');
 case 'map':s.orders=true;return openPage(s.found?'map':'locked');
 case 'orders':s.orders=!s.orders;return openPage('map');
 case 'undo':if(s.route.length>1)s.route.pop();break;
 case 'reset':s.route=[20];break;
 case 'lamp':return openPage(s.leg===3?'lamp':'locked');
 case 'listen':s.notes=[];draw();return play(songs[s.verse]);
 case 'send':if(s.notes.join()!==songs[s.verse].join())return say('El eco suena diferente. Borrad las luces o volved a escuchar.');s.verse++;s.notes=[];return win('lamp');
 case 'clear':s.notes=[];s.mix=[];break;
 case 'preview':case 'replay':if(!s.mix.length)return say('Tocad una nota.');sing();return;
 case 'finish':if(s.mix.length!==8)return say('Faltan '+(8-s.mix.length)+' notas.');return openPage('choice');
 case 'public':case 'private':s.ending=id==='public'?'La fiesta':'El secreto';place(3);sing();return;
 default:
 if(id.startsWith('add')){if(s.bag[i]<5)s.bag[i]++;tone(320+i*40)}
 else if(id.startsWith('pipe')){s.pipes[i]=(s.pipes[i]+1)%4;tone(180,.13)}
 else if(id.startsWith('up')||id.startsWith('down')){s.dials[i]=(s.dials[i]+(id.startsWith('up')?1:9))%10;tone(220+s.dials[i]*20,.14)}
 else if(id.startsWith('scan')){
 let d=Math.abs(i%6-4)+Math.abs(Math.floor(i/6)-1);
 if(!d){s.found=true;return win('name')}
 s.scan[i]=d;tone(780-d*70,.6);msg=d===1?'¡Al lado!':d+' pasos hasta la señal.'
 }
 else if(id.startsWith('name')){s.name=id.slice(4);return openPage('')}
 else if(id.startsWith('step')){
 const l=legs[s.leg],a=s.route[s.route.length-1];
 if(Math.abs(a%5-i%5)+Math.abs(Math.floor(a/5)-Math.floor(i/5))!==1)return say('Solo un paso. Sin diagonales.');
 if(l.rocks.includes(i))return say('¡Rocas! Buscad otro camino.');
 if(i===l.to){
 if(passed()<3)return say('Faltan lugares en la ruta. Consultad las órdenes.');
 s.leg++;s.orders=true;s.route=[20];return win(s.leg===3?'land':'map')
 }
 const before=passed();s.route.push(i);tone(300,.18);
 if(passed()>before){msg='¡Por aquí! '+passed()+' / 3';chime()}
 else if(l.ways.some(w=>w[1]===i))msg='Podéis pasar, pero este lugar no es el siguiente.';
 if(i===22&&s.leg===0){star(2);msg='✧ Una estrella fugaz cae en el agua.'}
 }
 else if(id.startsWith('note')){
 let arr=s.verse===3?s.mix:s.notes;
 if(arr.length>=(s.verse===3?8:songs[s.verse].length))return say('Secuencia completa. Borrad para cambiarla.');
 arr.push(i);tone(freq[i],.7,0,freq[i]*1.05)
 }
 else return openPage(id)
 }draw()
});
function resize(){document.documentElement.style.setProperty('--sceneH',$('#view').offsetHeight+'px')}
window.addEventListener('resize',resize);resize();fresh();
