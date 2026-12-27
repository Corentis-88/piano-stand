import songs from './songs.js?v=7'

const $ = id => document.getElementById(id)
const desk = $('desk'), music = $('music'), seek = $('seek')
const short = matchMedia('(orientation:landscape) and (max-height:570px)')
const narrow = matchMedia('(orientation:portrait) and (max-width:660px)')
const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v,a,b) => Math.min(b,Math.max(a,v))
const cue = document.createElement('div')
cue.className = 'measure'
const speeds = new Map()
let song, rows=[], barRows=[], suffix, time=0, total=0, speed=100, bar=-1
let playing=false, repeat=false, count=0, last=0, frame, lock, messageTimer, manual=false
let localScore, touch, lastDrag=0

// At full phone width, a two-bar system uses 660/1120 of the single-bar staff size.
const pairedSize=60
const scoreSize={book:pairedSize,local:100}
const previousSize={book:pairedSize,local:pairedSize}
for(const kind of Object.keys(scoreSize)){
  try{
    const saved=Number(localStorage.getItem('piano-size-'+kind))
    if(saved>=40&&saved<=100)scoreSize[kind]=saved
  }catch{}
}
const sizeKind=()=>song.local?'local':'book'
const zoom=()=>scoreSize[sizeKind()]
const layout=()=>narrow.matches&&zoom()>pairedSize?'s':''
function zoomPanel(open) {
  $('zoomPanel').hidden=!open
  $('scale').setAttribute('aria-expanded',String(open))
}
function syncZoom() {
  const value=zoom()
  const full=value===100
  const factor=!song.local&&value<=pairedSize ? value/pairedSize : value/100
  music.style.setProperty('--score-width',factor*100+'%')
  document.body.classList.toggle('compact',value<=pairedSize)
  $('scale').textContent=value+'%'
  $('scale').setAttribute('aria-label','Music size '+value+'%')
  $('zoomRange').value=value
  $('zoomRange').setAttribute('aria-valuetext',value+'%')
  $('smaller').disabled=value<=40
  $('larger').disabled=full
  $('magnify').setAttribute('aria-label',full?'Restore smaller music':'Enlarge music')
  $('magnify').title=$('magnify').getAttribute('aria-label')
  $('plusStroke').style.display=full?'none':''
}
function setZoom(value) {
  const kind=sizeKind()
  const next=clamp(Number(value),40,100)
  if(next===zoom())return
  if(next===100)previousSize[kind]=zoom()
  scoreSize[kind]=next
  try{localStorage.setItem('piano-size-'+kind,next)}catch{}
  manual=false
  syncZoom()
  resize()
}
$('smaller').onclick=()=>setZoom(zoom()-10)
$('larger').onclick=()=>setZoom(zoom()+10)
$('scale').onclick=()=>zoomPanel($('zoomPanel').hidden)
$('closeZoom').onclick=()=>zoomPanel(false)
$('zoomRange').oninput=e=>setZoom(e.target.value)
$('more').onclick=()=>{setZoom(40);zoomPanel(false)}
$('fit').onclick=()=>{setZoom(pairedSize);zoomPanel(false)}
$('large').onclick=()=>{setZoom(100);zoomPanel(false)}
$('magnify').onclick=()=>setZoom(zoom()===100?previousSize[sizeKind()]:100)
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#zoomPanel,.zoom'))zoomPanel(false)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')zoomPanel(false)})

function notice(text,ms=2400) {
  clearTimeout(messageTimer)
  $('notice').textContent=text
  messageTimer=setTimeout(()=>$('notice').textContent='',ms)
}
function setSpeed(v) {
  speed=clamp(Number(v),25,175)
  speeds.set(song,speed)
  $('rate').value=speed
  $('tempo').textContent=speed+'%'
  $('pace').setAttribute('aria-label','Auto-scroll speed '+speed+'%')
  $('pace').classList.toggle('custom',speed!==100)
  $('reading').textContent=speed+'%'
  $('explain').textContent=song.local ? 'At 100%, each page moves past in about 45 seconds.' :
    'About '+Math.round(song.tempo*speed/100)+' beats per minute. At 100%, turns follow the recording’s timing.'
}
$('rate').min=25
$('rate').max=175
$('rate').step=1
$('rate').oninput=e=>setSpeed(e.target.value)
$('down').onclick=()=>setSpeed(speed-5)
$('up').onclick=()=>setSpeed(speed+5)
$('tempo').onclick=$('pace').onclick=()=>$('settings').showModal()
$('reset').onclick=()=>setSpeed(100)
$('loop').onclick=()=>{
  repeat=!repeat
  $('loop').setAttribute('aria-pressed',repeat)
  notice(repeat?'Repeat on':'Repeat off',1200)
}
function scoreImage(layoutSuffix,index) {
  const version=song.version?'?v='+song.version:''
  return 'scores/'+song.id+layoutSuffix+'-'+index+'.svg'+version
}
function drawRows() {
  suffix=layout()
  music.replaceChildren()
  barRows=[]
  rows=song['bars'+suffix].map((bounds,i)=>{
    const first=barRows.length
    const line=document.createElement('div')
    line.className='line'
    const box=document.createElement('div')
    box.style.position='relative'
    const ratio=song['size'+suffix][i]
    box.style.aspectRatio='1 / '+ratio
    const image=new Image()
    image.alt=song.title+' · '+(bounds.length===2?'Bar '+(first+1):'Bars '+(first+1)+'–'+(first+bounds.length-1))
    image.src=scoreImage(suffix,i)
    box.append(image)
    line.append(box)
    music.append(line)
    const row={line,box,first,bounds,i,ratio}
    for(let j=1;j<bounds.length;j++) barRows.push(row)
    box.onclick=e=>{
      if(Date.now()-lastDrag<400)return
      const rect=box.getBoundingClientRect()
      const frac=(e.clientX-rect.left)/rect.width
      let j=bounds.slice(1).findIndex(x=>frac<=x)
      if(j<0)j=bounds.length-2
      jump(song.seconds[first+j],false)
    }
    return row
  })
}
// A pair of independently engraved bars lets the pianist read ahead at a line break.
const strip=document.createElement('div')
strip.id='strip'
const rail=document.createElement('div')
strip.append(rail)
desk.append(strip)
let cards=[], shown=-1
function prepareStrip() {
  cards=[]
  rail.replaceChildren()
  shown=-1
  if(song.local)return
  cards=song.sizes.map((ratio,i)=>{
    const card=document.createElement('div')
    const img=new Image()
    img.alt='Bar '+(i+1)
    img.style.aspectRatio='1 / '+ratio
    img.src=scoreImage('s',i)
    img.onload=()=>{if(playing&&short.matches&&cards[i]===card)readAhead()}
    card.append(img)
    card.onclick=()=>{if(Date.now()-lastDrag>=400)jump(song.seconds[i])}
    rail.append(card)
    return card
  })
}
function closeStrip(){
  desk.classList.remove('reading')
  shown=-1
}
function readAhead(){
  if(!short.matches||!playing||song.local||bar<0){closeStrip();return}
  if(!cards.length)prepareStrip()
  const start=Math.min(bar,cards.length-2)
  if(!cards[start]?.firstChild.naturalWidth||!cards[start+1]?.firstChild.naturalWidth) {
    closeStrip()
    return
  }
  if(shown===bar)return
  desk.classList.add('reading')
  rail.style.transition=smooth&&Math.abs(shown-bar)===1&&shown>=0?'transform .18s ease-out':'none'
  rail.style.transform='translateX('+(-start*50)+'%)'
  for(const [i,card] of cards.entries())card.classList.toggle('now',i===bar)
  shown=bar
}
function resize() {
  if(!song)return
  if(!narrow.matches)zoomPanel(false)
  if(!short.matches)closeStrip()
  if(!song.local) {
    if(suffix!==layout())drawRows()
    music.style.setProperty('--view',desk.clientHeight+'px')
    for(const r of rows)r.box.style.maxWidth=short.matches?(desk.clientHeight-6)/r.ratio+'px':''
  }
  bar=-1
  update(true,false)
}
new ResizeObserver(resize).observe(desk)
function openSong(s) {
  stop()
  song=s
  syncZoom()
  cards=[]
  rail.replaceChildren()
  time=0
  bar=-1
  manual=false
  document.body.classList.toggle('local',!!s.local)
  $('library').close()
  $('mini').textContent=s.title+' · '+s.artist
  document.querySelector('h1').textContent=s.title
  document.querySelector('.eyebrow').textContent=s.artist
  $('key').textContent=[s.key,s.meter,s.part||'Piano reduction'].join('  ·  ')
  document.title=s.title+' · Piano Stand'
  total=s.local?s.pages.length*45:s.seconds.at(-1)
  if(s.local)music.replaceChildren(...s.pages)
  else {
    history.replaceState(null,'','#'+s.id)
    drawRows()
  }
  if(short.matches)prepareStrip()
  button()
  setSpeed(speeds.get(song)??100)
  resize()
}
function rowTop(row) {
  return row.line.getBoundingClientRect().top-desk.getBoundingClientRect().top+desk.scrollTop
}
function showRow(row,animate) {
  const y=short.matches?rowTop(row):time===0&&!playing?0:rowTop(row)-Math.max(0,(desk.clientHeight-row.line.offsetHeight)*.24)
  desk.scrollTo({top:y,behavior:animate&&smooth?'smooth':'instant'})
}
function maxY(){return Math.max(0,desk.scrollHeight-desk.clientHeight)}
function update(follow=false,animate=true) {
  const progress=time/total
  seek.value=Math.round(progress*10000)
  seek.style.setProperty('--p',progress*100+'%')
  if(song.local) {
    if(follow||playing)desk.scrollTop=progress*maxY()
    $('position').textContent='Page '+Math.min(song.pages.length,Math.floor(time/45)+1)+' / '+song.pages.length
    return
  }
  const idx=clamp(song.seconds.findIndex(t=>t>time)-1,0,barRows.length-1)
  const current=time>=total?barRows.length-1:idx
  const row=barRows[current]
  if(bar!==current) {
    const prev=barRows[bar]
    bar=current
    readAhead()
    const i=current-row.first
    cue.style.left=row.bounds[i]*100+'%'
    cue.style.width=(row.bounds[i+1]-row.bounds[i])*100+'%'
    if(playing||time>0)row.box.append(cue)
    else cue.remove()
    $('position').textContent='Bar '+(bar+1)+' / '+barRows.length
    if(playing&&prev!==row)follow=true
  }
  if(follow)showRow(row,animate&&shown<0)
}
function jump(t,follow=true,animate=true) {
  manual=false
  time=clamp(t,0,total)
  update(follow,animate)
  if(!playing)button()
}
function move(delta) {
  if(song.local) {
    jump(time+delta*total*.82*desk.clientHeight/Math.max(1,maxY()))
    return
  }
  if(playing&&short.matches){jump(song.seconds[clamp(bar+delta,0,barRows.length-1)]);return}
  const row=rows[clamp(barRows[bar].i+delta,0,rows.length-1)]
  jump(song.seconds[row.first])
}
async function awake() {
  if(!('wakeLock' in navigator)||lock||!playing)return
  try {
    lock=await navigator.wakeLock.request('screen')
    lock.onrelease=()=>{lock=null}
    if(!playing)await lock.release()
  }catch{}
}
function button() {
  $('go').querySelector('use').setAttribute('href',playing?'#pause':'#play')
  $('go').querySelector('span').textContent=playing?'Pause':time>=total?'Replay':time>0?'Resume':'Auto-scroll'
}
function stop() {
  playing=false
  closeStrip()
  count=0
  cancelAnimationFrame(frame)
  if(lock)lock.release().catch(()=>{})
  button()
}
function tick(now) {
  if(!playing)return
  const dt=Math.max(0,(now-last)/1000)
  last=now
  if(count>0) {
    count-=dt
    $('go').querySelector('span').textContent=count>0?'Pause · '+Math.ceil(count):'Pause'
    if(count>0){frame=requestAnimationFrame(tick);return}
  }
  time=Math.min(total,time+dt*speed/100)
  update()
  if(time>=total) {
    if(repeat)jump(0,true,false)
    else {stop();return}
  }
  frame=requestAnimationFrame(tick)
}
function toggle() {
  if(playing){stop();return}
  if(time>=total)time=0
  playing=true
  manual=false
  count=time===0?3:0
  last=performance.now()
  bar=-1
  update(true,false)
  button()
  awake()
  frame=requestAnimationFrame(tick)
}
$('go').onclick=toggle
$('home').onclick=()=>{stop();jump(0,true,false);button()}
$('prev').onclick=()=>move(-1)
$('nextLine').onclick=()=>move(1)
seek.oninput=()=>jump(seek.value/10000*total,true,false)
desk.addEventListener('touchstart',e=>{
  const p=e.touches[0]
  touch={x:p.clientX,y:p.clientY}
},{passive:true})
desk.addEventListener('touchmove',e=>{
  if(!touch)return
  const p=e.touches[0]
  if(Math.abs(p.clientY-touch.y)>12&&Math.abs(p.clientY-touch.y)>Math.abs(p.clientX-touch.x)) {
    manual=true
    if(playing)stop()
  }
},{passive:true})
desk.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.x
  const dy=e.changedTouches[0].clientY-touch.y
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2){
    lastDrag=Date.now()
    move(dx<0?1:-1)
  }
  touch=null
})
desk.addEventListener('wheel',()=>{manual=true;if(playing)stop()},{passive:true})
desk.addEventListener('scroll',()=>{
  if(!manual||playing)return
  if(song.local)time=desk.scrollTop/Math.max(1,maxY())*total
  else {
    const y=desk.scrollTop+(short.matches ? .5 : .27)*desk.clientHeight
    const row=rows.find(r=>rowTop(r)+r.line.offsetHeight>y)??rows.at(-1)
    time=song.seconds[row.first]
  }
  update()
  button()
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()})
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.matches('input'))return
  if(['ArrowRight','PageDown','ArrowLeft','PageUp',' '].includes(e.key)) {
    e.preventDefault()
    if(e.key===' ')toggle()
    else move(['ArrowRight','PageDown'].includes(e.key)?1:-1)
  }
})
function filterSongs(){
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
  const query=normalize($('query').value)
  for(const b of $('list').children)b.hidden=!normalize(b.textContent).includes(query)
  $('empty').hidden=!!$('list').querySelector('button:not([hidden])')
}
$('query').oninput=filterSongs
$('findSong').onsubmit=e=>{
  e.preventDefault()
  if(!$('query').value.trim())return $('query').focus()
  $('list').querySelector('button:not([hidden])')?.click()
}
$('songs').onclick=()=>{
  stop()
  $('query').value=''
  $('empty').hidden=true
  $('list').replaceChildren()
  for(const s of [...songs,...(localScore?[localScore]:[])]) {
    const b=document.createElement('button')
    const label=document.createElement('span')
    const artist=document.createElement('small')
    artist.textContent=s.artist+(s.key?'  ·  '+s.key:'')
    label.textContent=s.title
    label.append(artist)
    b.append(label)
    b.setAttribute('aria-current',song===s)
    b.onclick=()=>song===s?$('library').close():openSong(s)
    $('list').append(b)
  }
  $('library').showModal()
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function focusMode(active){
  document.body.classList.toggle('focused',active)
  $('focus').querySelector('use').setAttribute('href',active?'#collapse':'#expand')
  $('focus').setAttribute('aria-label',active?'Exit full screen':'Toggle full screen')
}
$('focus').onclick=async()=>{
  if(document.body.classList.contains('focused')&&!document.fullscreenElement){
    focusMode(false)
    return
  }
  try {
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{focusMode(true)}
}
document.onfullscreenchange=()=>focusMode(!!document.fullscreenElement)
$('upload').onclick=$('import').onclick=()=>{stop();$('file').click()}
$('file').onchange=async e=>{
  const files=Array.from(e.target.files)
  e.target.value=''
  if(!files.length)return
  $('library').close()
  notice('Opening score…',60000)
  const pages=[]
  try {
    for(const f of files) {
      if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
        const pdf=await import('./assets/pdf.min.mjs')
        pdf.GlobalWorkerOptions.workerSrc='./assets/pdf.worker.min.mjs'
        const doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
        try {
          for(let i=1;i<=doc.numPages;i++){
            const page=await doc.getPage(i)
            const canvas=document.createElement('canvas')
            const viewport=page.getViewport({scale:1400/page.getViewport({scale:1}).width})
            canvas.width=viewport.width
            canvas.height=viewport.height
            await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
            pages.push(canvas)
          }
        }finally{await doc.destroy()}
      }else{
        const img=new Image()
        img.src=URL.createObjectURL(f)
        try{await img.decode();pages.push(img)}finally{URL.revokeObjectURL(img.src)}
      }
    }
    localScore={title:files[0].name,artist:'On this device',local:true,pages}
    openSong(localScore)
    notice('')
  }catch{notice('Could not open this file. Try a PDF, JPEG or PNG.')}
}
openSong(songs.find(s=>s.id===location.hash.slice(1))??songs[0])


