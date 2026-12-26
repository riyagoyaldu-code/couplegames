const $=id=>document.getElementById(id)
const points=[[50,52],[200,52],[350,52],[50,200],[125,200],[275,200],[350,200],[50,348],[350,348]]
const edges=[[0,3],[3,7],[7,4],[4,1],[1,5],[5,8],[8,6],[6,2],[3,4],[4,5],[5,6]]
const start='R.YR..YRY',goal='Y.RY..RYR'
function swap(s,a,b){
 const t=[...s];[t[a],t[b]]=[t[b],t[a]];return t.join('')
}
// Search backwards so each hint leads to a shortest solution.
const routes=new Map([[goal,{distance:0}]])
for(const [s,r] of routes){
 for(let [a,b] of edges){
  if(s[b]==='.')[a,b]=[b,a]
  if(s[a]!=='.'||s[b]==='.')continue
  const t=swap(s,a,b)
  if(!routes.has(t))routes.set(t,{a,b,distance:r.distance+1})
 }
}
function jar(red){
 const color=red?'#d62c47':'#ffc22e',dark=red?'#941733':'#c17b14'
 return `<svg viewBox="0 0 80 80" stroke="#41221c" stroke-width="3" stroke-linejoin="round">
 <rect x="13" y="14" width="54" height="60" rx="13" fill="#fff9e7"/>
 <rect x="17" y="19" width="46" height="51" rx="9" fill="${dark}" stroke="none"/>
 <rect x="17" y="21" width="46" height="44" rx="9" fill="${color}" stroke="none"/>
 <path d="M14 33Q40 37 66 33V59Q40 63 14 59Z" fill="#fff8df" stroke-width="1.5"/>
 <rect x="10" y="6" width="60" height="16" rx="6" fill="${color}"/>
 <path d="M18 11H61M22 26V30" stroke="white" stroke-opacity=".65" stroke-linecap="round"/>
 <path d="M19 16v4m7-4v4m7-4v4m7-4v4m7-4v4m7-4v4m7-4v4" stroke="${dark}" stroke-width="2"/>
 <g stroke-width="2" stroke="#633422">${red?'<path d="M40 59Q19 39 40 40Q61 39 40 59" fill="#ed3549"/><path d="M36 47h2m5 0h2m-6 5h2" stroke="#ffdf86"/>':'<ellipse cx="40" cy="49" rx="12" ry="8" transform="rotate(-25 40 49)" fill="#ffcf24"/>'}
 <path d="M41 42Q30 44 30 35Q39 34 41 42Q41 34 50 35Q49 42 41 42" fill="#60a450"/></g></svg>`
}
let state=start,historyStack=[],selected=-1,tip=-1,record
try{record=localStorage.jamBest}catch{}
const nodes=points.map(([x,y],i)=>{
 $('dots').innerHTML+=`<circle cx="${x}" cy="${y}" r="10" fill="#fff6d6" stroke="#70462e" stroke-width="4"/>`
 const btn=document.createElement('button')
 btn.style.left=x/4+'%';btn.style.top=y/4+'%'
 btn.onclick=()=>play(i)
 $('board').append(btn);return btn
})
function legal(i){return selected>=0&&state[i]==='.'&&edges.some(e=>e.includes(i)&&e.includes(selected))}
function render(){
 nodes.forEach((btn,i)=>{
 const c=state[i]
 btn.innerHTML=c==='.'?'':jar(c==='R')
 btn.className='spot '+(selected===i?'selected':legal(i)?'target':'')
 btn.ariaLabel=(c==='.'?'Empty':c==='R'?'Strawberry':'Lemon')+' position '+(i+1)
 btn.setAttribute('aria-pressed',selected===i)
 btn.dataset.tip=tip===i?'★':''
 })
 $('moves').textContent=historyStack.length
 $('minimum').textContent=routes.get(start).distance
 $('best').textContent=record||'—'
 $('undo').disabled=!historyStack.length
 $('hint').disabled=state===goal
 $('status').textContent=state===goal?'Perfectly sorted!':tip>=0?'Move the lifted jar to the star.':selected<0?'Tap a jar to see where it can move.':nodes.some((_,i)=>legal(i))?'Tap a green circle to move.':'That jar is blocked. Choose another.'
}
function play(i){
 if(state===goal)return
 tip=-1
 if(legal(i)){
 historyStack.push(state);state=swap(state,selected,i);selected=-1
 if(state===goal){
 const n=historyStack.length
 record=Math.min(record||Infinity,n)
 try{localStorage.jamBest=record}catch{}
 show('Sweet success!',`You swapped all six jars in ${n} moves. `+(n===routes.get(start).distance?'That’s the shortest possible solution!':'Your best is '+record+' moves.'))
 }
 }else selected=state[i]==='.'||selected===i?-1:i
 render()
}
function show(title,msg){
 const d=$('modal')
 d.querySelector('h2').textContent=title;d.querySelector('p').textContent=msg;d.showModal()
}
$('modal').querySelector('button').onclick=()=>$('modal').close()
$('help').onclick=()=>show('How to play','Move all three lemon jars to the left column and all three strawberry jars to the right. Tap any jar, then an empty spot one step away along a line. No jumping. Play solo or take turns sharing the phone to solve it together.')
$('hint').onclick=()=>{const r=routes.get(state);selected=r.a;tip=r.b;render()}
$('undo').onclick=()=>{state=historyStack.pop();selected=tip=-1;render()}
$('reset').onclick=$('again').onclick=()=>{state=start;historyStack=[];selected=tip=-1;render()}
render()
