'use strict';
const app = document.querySelector('#club');
const sessions = [
  {
    place:'Sevilla · España', title:'El cartel perdido', focus:'hay / está / están',
    goal:'say what there is and where it is.',
    hook:'¡La fiesta empieza pronto! El cartel no está en la plaza. ¿Dónde está?',
    intro:'Recover the poster and festival supplies. Which stop would you visit first?',
    examples:['Hay un cartel.','El cartel está en el mercado.','Las luces están en la torre.'],
    rule:'Use hay for “there is / are”. For a location, use está for one known thing and están for more than one.',
    culture:'Before the present Triana bridge, a bridge made of boats linked the two banks of the Guadalquivir. How would a boat bridge change a route?',
    source:'https://visitasevilla.es/puente-de-triana/', credit:'Visita Sevilla',
    exit:'At school, introduce two books, then say where they are. Dos libros · la mesa.',
    answer:'Hay dos libros. Los libros están en la mesa.',
    help:'cartel = poster · luces = lights · llaves = keys · puente = bridge · torre = tower · plaza = square · mercado = market · fuente = fountain · flores = flowers',
    extra:'Give another team directions without pointing. Can they find a shorter route?'
  },
  {
    place:'Córdoba · España',title:'Patios de colores',focus:'Colour agreement',
    goal:'match a colour ending to the thing I describe.',
    hook:'¡Es mayo! Un patio, seis macetas y tres colores. ¿Qué color te gusta?',
    intro:'Design a courtyard for the neighbours. Can two very different designs both work?',
    examples:['Un geranio rojo.','Una rosa roja.','Dos rosas rojas.'],
    rule:'For these colours, match the noun. Start with rojo or roja and add s for more than one. The colour follows the noun.',
    culture:'In early May, families in Córdoba open shared courtyards for the Fiesta de los Patios. What would visitors see in your school courtyard?',
    source:'https://ich.unesco.org/en/RL/fiesta-of-the-patios-in-cordova-00846',credit:'UNESCO',
    exit:'A new flower arrives. Describe two yellow daisies. Dos margaritas … (amarillo).',
    answer:'Dos margaritas amarillas.',
    help:'patio = courtyard · maceta = flowerpot · flores = flowers · geranio = geranium · rosa = rose · rojo = red · blanco = white · amarillo = yellow · arriba = top · abajo = bottom · juntos = together',
    extra:'One designer turns away. Describe your layout so they can rebuild it from memory.'
  },
  {
    place:'Xochimilco · México',title:'Todos a bordo',focus:'me gusta / me gustan',
    goal:'say what I like using a singular or plural noun.',
    hook:'Cuatro amigos, un barco. ¿Música, fotos o flores? ¿Qué te gusta?',
    intro:'Choose stops on a canal outing. Spend carefully so every passenger has a favourite.',
    examples:['Me gusta la música.','Me gustan las fotos.','Me gustan los tacos.'],
    rule:'Use me gusta with one thing and me gustan with plural things. Look at the noun after the verb.',
    culture:'Xochimilco in Mexico City has a network of canals and artificial islands. What changes if a journey is by boat instead of by bus?',
    source:'https://whc.unesco.org/en/list/412/',credit:'UNESCO',
    exit:'A new passenger likes boats. Speak as that passenger. Los barcos …',
    answer:'Me gustan los barcos.',
    help:'trajinera = canal boat · música = music · flores = flowers · baile = dance · fotos = photos · helado = ice cream · fichas = tokens · por persona = per person',
    extra:'Swap one stop. Who misses out? Invent a new passenger and speak as them.'
  }
];
const join = a => a.join('');
const photos=[
 ['sevilla','Silhouettes on Triana Bridge at sunset','Puente_de_Triana_anochecer.jpg','Gzzz','3.0'],
 ['cordoba','Flowerpots cascading from a balcony in Córdoba','Cordoba_patio_1.jpg','John Martin PERRY','3.0'],
 ['mexico','Colourful trajineras moored on a canal in Xochimilco','Trajineras_en_Xochimilco.jpg','Ralibreros112','4.0'],
 ['patio2','Rows of flowerpots hanging on a white courtyard wall in Córdoba','Cordoba_patio_2.jpg','John Martin PERRY','3.0']
];
const warmups=[
 ['el puente|bridge;el cartel|poster;las luces|lights;las llaves|keys;el mercado|market;la plaza|square','¿Qué hay en el puente?','Hay …','Point and say what you see. Personas = people. Farolas = street lamps.'],
 ['el patio|courtyard;la maceta|flowerpot;las flores|flowers;rojo|red;amarillo|yellow;blanco|white','¿De qué color son las flores?','Veo flores …','Point to a flower. Try “Veo flores rojas” (I see red flowers).'],
 ['la trajinera|canal boat;la música|music;las fotos|photos;las flores|flowers;el baile|dance;el helado|ice cream','¿Qué te gusta más?','Me gusta … / Me gustan …','Choose a boat. Tell your partner what you would like on board.']
];
function art(i){
 const [file,alt]=photos[i];
 return '<img class="placePhoto" src="'+file+'.webp" alt="'+alt+'">';
}
function credit(i){
 const [file,alt,name,by,v]=photos[i];
 return '<small class="credit"><a target="_blank" rel="noreferrer" href="https://commons.wikimedia.org/wiki/File:'+name+'">'+by+'</a> · <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by-sa/'+v+'/">CC BY-SA '+v+'</a> · resized</small>';
}
function warmup(i){
 const [words,question,frame,prompt]=warmups[i];
 return '<div class="split warm"><div><figure>'+art(i)+'<figcaption>'+credit(i)+'</figcaption></figure><h2 lang="es">'+question+'</h2><p>'+prompt+'</p><b lang="es">'+frame+'</b></div><section class="panel"><div class="row"><h2>Palabras clave</h2><button data-do="english" aria-pressed="false">Hide English</button></div><p>Read together. Hide the English and test a partner.</p><div class="words">'+join(words.split(';').map(pair=>{const [es,en]=pair.split('|');return '<div><b lang="es">'+es+'</b><span>'+en+'</span></div>'}))+'</div></section></div>';
}
let id=-1, step=0, teams=0, turn=0, level=0, route=[], pots=[], stops=[], msg='';
const session=()=>sessions[id];
const btn=(action,label,cls='',attrs='')=>'<button data-do="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
const help=(title,body)=>'<details><summary>'+title+'</summary><p>'+body+'</p></details>';
function home(){
  app.className='';
  app.innerHTML='<span class="tag">Wednesday lunch · 25 minutes · 2nd Year</span><h1 lang="es">¿Qué aventura te apetece?</h1><div class="row"><span>Choose any mission. No previous visits needed.</span><label>Mode <select id="mode">'+join([0,3,4,5].map(n=>'<option value="'+n+'" '+(n===teams?'selected':'')+'>'+(n?'Teacher Mode – Projector · '+n+' teams':'Student Mode · 2–3 players')+'</option>'))+'</select></label></div><div class="cards">'+join(sessions.map((s,i)=>'<article>'+art(i)+credit(i)+'<section><span class="tag">'+s.place+'</span><h2 lang="es">'+s.title+'</h2><p>'+s.intro+'</p><p><b>'+s.focus+'</b></p>'+btn('start'+i,'Play ↗','primary')+'</section></article>'))+'</div>'+help('Teacher guide · 15–20 students','Set the mode above. Use one iPad per pair or trio, or project a single board. With a projector, give every team 15 seconds to agree before the named team speaks and you tap. Rotate speakers. No individual scores.<br><br>0–3 min · Form groups and model a line. 3–18 · Play three rounds, about five minutes each. 18–23 · Compare strategies, explore the place and notice the grammar. 23–25 · Everyone says a new sentence before the reveal. Use the phase buttons to move on at any point.');
}
const places=['el parque','el mercado','la estación','el teatro','el museo','el puente','la torre','la plaza','la oficina','la fuente','el hotel','el café'];
const targets=[[1,6],[0,11,2],[3,0,9]];
const limits=[7,9,8];
const items=['El cartel está','Las luces están','Las llaves están'];
function mapGame(){
  const goals=targets[level], here=route[route.length-1], left=limits[level]+1-route.length;
  const won=here===7 && goals.every(n=>route.includes(n));
  const board=join(places.map((p,n)=>{
    const adjacent=Math.abs(n%4-here%4)+Math.abs(Math.floor(n/4)-Math.floor(here/4))===1;
    const token=n===here?'📍':n===7?'🏁':route.includes(n)?'✓':'·';
    return btn('move'+n,'<span>'+token+'</span>'+p,n===here?'here':'',adjacent&&left&&!won?'':'disabled');
  }));
  return [won,'<h2>¿Dónde está el cartel?</h2>Start at la oficina. Collect everything by visiting its location. Finish at la plaza. Move one square at a time, never diagonally. The map is fictional.<p class="note" lang="es">Hay un cartel. '+join(goals.map((n,k)=>'<br>'+(route.includes(n)?'✓ ':'')+items[k]+' en '+places[n]+'.'))+'</p>Say the destination before tapping. “La torre está aquí.”',
  '<b>'+left+(left===1?' paso · ':' pasos · ')+(route.length-1)+' used</b><div class="grid map" lang="es">'+board+'</div>'+btn('undo','↶ Undo')+(left||won?'':' Out of steps. Undo a move or reset.')];
}
const colours=['rose','gold','white'], stems=['roj','amarill','blanc'];
const label=(n,c)=>['Un geranio ','Una rosa ','Dos geranios ','Dos rosas ','Una rosa ','Un geranio '][n]+(c<0?'…':stems[c]+['o','a','os','as','a','o'][n]);
let masked=false;
function patioGame(){
  const counts=colours.map((_,c)=>pots.filter(x=>x===c).length);
  const balanced=counts.every(x=>x===2);
  const different=(a,b)=>pots[a]!==pots[b];
  const vertical=[0,1,2].every(n=>different(n,n+3));
  const won=balanced && (!level || vertical && (level===1 ?
    new Set(pots.slice(0,3)).size===3 :
    pots[0]===2 && pots[5]===2 && [0,1,3,4].every(n=>different(n,n+1))));
  const cards=join(pots.map((c,n)=>{
    const x=(c+1)*100/3,y=[0,1,2,3,1,0][n]*100/3;
    const phrase=c<0?label(n,c):label(n,c).replace(/(\S+)$/, '<strong>$1</strong>');
    return btn('pot'+n,'<i aria-hidden="true" style="background-position:'+x+'% '+y+'%"></i><span>'+phrase+'</span>','planter '+(c<0?'empty':'planted'));
  }));
  const rule=['Make any pattern you like.','Every row needs all three colours. Different colours in each column.','White in the top left and bottom right. Matching colours can only touch diagonally.'][level];
  const feedback=balanced&&!won?'Check the positions. Your colour totals are right.':counts.some(v=>v>2)?'One colour appears too often. Try changing a pot.':'';
  return [won,'<h2>El patio de los vecinos</h2><div class="realPatio">'+art(3)+credit(3)+'</div>Tap a pot to change its flowers. Say the phrase aloud. Two flowers in one pot count as one choice.<p class="note">Use each colour twice. '+rule+'</p><p>Hide the colours in the phrases. Can your partner describe each pot?</p>'+btn('mask',masked?'Show colour words':'Hide colour words','','aria-pressed="'+masked+'"'),
    '<div class="tally">'+join(counts.map((v,k)=>'<b class="'+(v>2?'excess':'')+'">'+['Red','Yellow','White'][k]+' '+v+'/2</b>'))+'</div><div class="courtyard '+(masked?'masked':'')+'" lang="es">'+cards+'</div><div role="status">'+feedback+'</div>'];

}
const likes=[[[0,1],[2,3],[0,4],[2,5]],[[1,3],[0,5],[2,4],[1,4]],[[5,3],[2,1],[4,0],[3,0]]];
const events=['la música','las fotos','las flores','el baile','el helado','los tacos'], costs=[3,2,3,2,1,2];
const budget=()=>[7,6,5][level]-stops.reduce((sum,n)=>sum+costs[n],0);
const preference=n=>'Me gusta'+(events[n].startsWith('las ')||events[n].startsWith('los ')?'n ':' ')+events[n]+'.';
function boatGame(){
  const happy=likes[level].map(pair=>pair.some(n=>stops.includes(n)));
  const guests=join(likes[level].map((pair,k)=>'<div class="guest '+(happy[k]?'happy':'')+'"><i class="face" style="background-position:'+['0 0','100% 0','0 100%','100% 100%'][k]+'"></i><div><b>'+['Vera','Nico','Lola','Sol'][k]+(happy[k]?' ✓':'')+'</b> '+pair.map(preference).join(' ')+'</div></div>'));
  const choices=join(events.map((e,n)=>btn('stop'+n,e+' · '+costs[n],'','aria-pressed="'+stops.includes(n)+'"')));
  return [happy.every(Boolean),'<h2>¿Qué te gusta?</h2>Read a passenger’s lines aloud. Each needs at least one favourite. Agree a plan before choosing stops.<div lang="es">'+guests+'</div>',
    '<h2>'+budget()+(budget()===1?' ficha':' fichas')+' left</h2>Each stop costs tokens for the whole boat. Tap again to remove and refund.<div class="grid" lang="es">'+choices+'</div><p class="note">'+(stops.map(n=>events[n]).join(' → ')||'No stops yet')+'</p>★ Can you satisfy everyone with fewer stops?'];
}
function reset(){
  masked=false;
  route=[8]; pots=Array(6).fill(-1); stops=[]; msg='';
}
function play(){
  const [won,brief,board]=[mapGame,patioGame,boatGame][id]();
  return '<div class="row"><b>Round '+(level+1)+' / 3 · '+(teams?'Team '+(turn%teams+1):'Swap speaker and driver')+'</b>'+(id===1&&teams?btn('pass','Pass turn'):'')+btn('reset','Reset round')+'</div><div class="split '+(id===1?'garden':'')+'"><section class="panel">'+brief+'</section><section class="panel">'+board+'<div role="status">'+msg+'</div></section></div>'+
    (won?'<div class="row note"><b>'+(id===1?'¡Qué bonito! Describe two pots to your partner.':'¡Lo conseguimos! Explain one choice in Spanish.')+'</b>'+btn('next',level===2?'Discover →':'Next round →','primary')+'</div>':'')+help('English word bank',session().help)+help('Extra challenge',session().extra);
}
function render(){
  if(id<0) return home();
  const s=session();
  const examples='<div class="note" lang="es">'+s.examples.join('<br>')+'</div>';
  const content=[
    ()=>warmup(id)+'<div class="split panel"><div><h2 lang="es">'+s.hook+'</h2><p>'+s.intro+'</p></div><div>Try saying these together.'+examples+btn('step1','Play →','primary')+'</div></div>'+help('English word bank',s.help),
    play,
    ()=>'<div class="split"><section class="panel"><h2>What changes?</h2>'+examples+help('Reveal the pattern',s.rule)+'<p>In pairs, change one noun. What else has to change?</p></section><section class="panel"><h2>'+s.place+'</h2>'+art(id===1?3:id)+credit(id===1?3:id)+'<p>'+s.culture+'</p><a href="'+s.source+'" target="_blank" rel="noreferrer">Source · '+s.credit+' ↗</a></section></div>'+btn('step3','Final question →','primary'),
    ()=>'<section class="panel"><h2>'+s.exit+'</h2><p>Everyone speaks to a partner. Then check together.</p>'+help('Check a possible answer',s.answer+'<br>'+s.rule)+btn('home','Back to the club','primary')+'</section>'
  ][step]();
  app.className=teams?'project':'';
  app.innerHTML='<div class="row"><span class="tag">'+s.place+' · '+s.focus+'</span>'+btn('leave','Exit mission')+'</div><h1 lang="es">'+s.title+'</h1><b>By the end, I can '+s.goal+'</b><nav class="phase">'+join(['Words · 3 min','Play · 15 min','Discover · 5 min','Exit · 2 min'].map((name,n)=>btn('step'+n,name,'','aria-pressed="'+(step===n)+'"')))+'</nav>'+content;
}
app.addEventListener('change',e=>{if(e.target.id==='mode') teams=Number(e.target.value)});
app.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button) return;
  const action=button.dataset.do;
  if(action==='english'){
    const hidden=app.querySelector('.words').classList.toggle('covered');
    button.textContent=hidden?'Show English':'Hide English';
    button.setAttribute('aria-pressed',String(hidden));return;
  }
  const n=Number(action.replace(/^\D+/,''));
  const opened=[...app.querySelectorAll('details')].map(d=>d.open);
  let move=false;
  msg='';
  switch(action.replace(/\d+$/,'')){
    case 'start': id=n; step=turn=level=0; reset(); break;
    case 'leave': if(!confirm('Leave and clear this game?')) return;
    case 'home': id=-1; break;
    case 'step': step=n; break;
    case 'reset': reset(); break;
    case 'move': route.push(n); turn++; move=true; break;
    case 'undo': if(route.length>1){route.pop();turn=Math.max(0,turn-1)} move=true; break;
    case 'pass': turn++;move=true;break;
    case 'mask': masked=!masked;move=true;break;
    case 'pot': pots[n]=(pots[n]+1)%3; turn+=Number(!teams); move=true; break;
    case 'stop':
      if(stops.includes(n)){stops=stops.filter(x=>x!==n);turn++}
      else if(costs[n]<=budget()){stops.push(n);turn++}
      else msg='Too expensive. Remove a stop first.';
      move=true; break;
    case 'next': if(level<2){level++;reset()} else step=2; break;
  }
  render();
  if(move){
    app.querySelectorAll('details').forEach((d,i)=>d.open=opened[i]);
    const focus=app.querySelector('[data-do="'+action+'"]:enabled')||app.querySelector('.map button:enabled');
    if(focus) focus.focus({preventScroll:true});
  }else window.scrollTo(0,0);
});
render();
