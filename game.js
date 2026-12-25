
const get = id => document.getElementById(id)
const touchDevice = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
const tapPrompt = touchDevice ? 'Tap anywhere!' : 'Press any key!'
get('action').textContent = tapPrompt
const friends = [
  ['Olaf','assets/olaf.png'], ['Anna','assets/anna.png'],
  ['Sven','assets/sven.png'], ['Kristoff','assets/kristoff.png']
]
let level = 1
let duration = 4000
let state = 'ready'
let score = 0
let remaining = duration
let lastTick = 0
let isThreat = true
let isHans = false
let threatCount = 0
let nextFriend = 0
let streak = 0

let lives = 3
const portraits = get('lives')
for (let i=0; i<8; i++) {
  const head = new Image()
  head.src = 'assets/lia.png'
  head.alt = ''
  portraits.append(head)
}
function showLives() {
  portraits.classList.toggle('many',lives>4)
  get('lifeLabel').textContent = lives === 1 ? '1 Life' : lives + ' Lives'
  Array.from(portraits.children).forEach((head,i) => head.classList.toggle('spent',i>=lives))
}

const fire = get('fire')
const magic = get('magic')
const flame = fire.getContext('2d')
const frost = magic.getContext('2d')
function fit(canvas) {
  const ratio = Math.min(devicePixelRatio,2)
  const w = Math.round(canvas.clientWidth*ratio)
  const h = Math.round(canvas.clientHeight*ratio)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
}

function glow(ctx,x,y,r,color) {
  const light = ctx.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color)
  light.addColorStop(1,'transparent')
  ctx.fillStyle = light
  ctx.fillRect(x-r,y-r,2*r,2*r)
}

function drawFire(now) {
  fit(fire)
  const w = fire.width, h = fire.height
  if (!w || !h) return
  const size = Math.min(w,h)
  const t = now/1000
  flame.clearRect(0,0,w,h)
  flame.save()
  flame.translate(w/2,h-size*.04)
  flame.scale(size/300,size/300)
  glow(flame,0,-100,165,'#a139ffdd')
  const colors = ['#5c0afb','#9223ff','#df54ff','#ffb8ff']
  for (let layer=0; layer<4; layer++) {
    const scale = 1-layer*.19
    const fill = flame.createLinearGradient(0,0,0,-240*scale)
    fill.addColorStop(0,layer>1?'#fff8ff':'#ff86ff')
    fill.addColorStop(.42,colors[layer])
    fill.addColorStop(1,layer>1?'#f282ff':'#7223ff')
    flame.fillStyle = fill
    flame.shadowColor = colors[layer]
    flame.shadowBlur = 10
    for (let i=-3; i<=3; i++) {
      const x = i*31*scale
      const phase = t*6+i*2+layer
      const height = (245-46*Math.abs(i)+22*Math.sin(phase))*scale
      const tip = x+scale*(24*Math.sin(phase*.8)+i*6)
      const width = 49*scale
      flame.beginPath()
      flame.moveTo(x,0)
      flame.bezierCurveTo(x-width,0,x-width*1.3,-height*.32,x-width*.45,-height*.55)
      flame.quadraticCurveTo(tip+24*scale,-height*.78,tip,-height)
      flame.bezierCurveTo(tip+width,-height*.74,x+width*.3,-height*.52,x+width,-height*.32)
      flame.quadraticCurveTo(x+width*1.2,0,x,0)
      flame.fill()
    }
  }
  flame.shadowBlur = 6
  flame.shadowColor = '#ff8bff'
  for (let i=0;i<54;i++) {
    const p = (t*(.5+i%5*.08)+i*.618)%1
    const x = 110*Math.sin(i*43)+20*Math.sin(t*3+i)
    flame.globalAlpha = 1-p
    flame.fillStyle = i%3 ? '#ffc7ff' : 'white'
    flame.beginPath()
    flame.arc(x,-65-p*245,1+i%4,0,Math.PI*2)
    flame.fill()
  }
  flame.restore()
}

function clearIce() {
  frost.clearRect(0,0,magic.width,magic.height)
}
let origin, destination
function updateIceOrigin() {
  const box = get('cast').getBoundingClientRect()
  const height = Math.min(box.height,box.width*280/230)
  const width = height*230/280
  origin = [box.left+box.width/2-width*.34,box.bottom-height*.71]
}
function startIce() {
  fit(magic)
  updateIceOrigin()
  const target = get('target').getBoundingClientRect()
  const size = Math.min(fire.offsetWidth,fire.offsetHeight)
  destination = [target.left+target.width/2, target.bottom-size*.4]
  if (isHans) destination[1] = target.top + target.height*.48
}

function drawIce(elapsed) {
  clearIce()
  const t = elapsed/1000
  const width = magic.clientWidth, height = magic.clientHeight
  if (!width || !height) return
  const unit = Math.min(width,height)/600
  frost.save()
  frost.scale(magic.width/width,magic.height/height)
  frost.shadowColor = '#26c5ff'
  frost.shadowBlur = 10
  const [x,y] = origin
  const [endX,endY] = destination
  for (let i=0;i<170;i++) {
    const age = t-i*.003
    if (age<0 || age>.48) continue
    const p = age/.48
    const px = x+(endX-x)*p
    const py = y+(endY-y)*p+unit*(Math.sin(i*2.3+p*12)*36-65*Math.sin(p*Math.PI))
    frost.globalAlpha = 1-p*.4
    frost.fillStyle = i%3?'#e6ffff':'#88eaff'
    frost.font = (i%6===0?28:8+i%8)*unit+'px sans-serif'
    frost.fillText(i%6===0?'❄':'✦',px,py)
  }
  if (t>.3) {
    const p = Math.min(1,(t-.3)/.85)
    frost.globalAlpha = 1-p
    glow(frost,endX,endY,(100+p*160)*unit,'#9cfaff')
    for (let i=0;i<90;i++) {
      const radius = (35+160*p)*(1+i%7/10)*unit
      const angle = i*2.4
      frost.save()
      frost.translate(endX+Math.cos(angle)*radius,endY+Math.sin(angle)*radius)
      frost.rotate(angle+p*3)
      frost.fillStyle = i%2?'#fff':'#8deaff'
      frost.font = (i%4===0?42:14+i%12)*unit+'px sans-serif'
      frost.fillText(i%4===0?'❄':'✧',0,0)
      frost.restore()
    }
  }
  frost.restore()
}

function appear() {
  clearIce()
  state = 'active'
  remaining = duration
  get('elsa').classList.remove('magic')
  get('points').hidden = true
  get('target').hidden = false
  isHans = level === 1 && isThreat && ++threatCount % 2 === 0
  get('hans').classList.remove('frozen')
  get('hans').hidden = !isHans
  get('fire').hidden = !isThreat || isHans
  get('friend').hidden = isThreat
  if (!isThreat) {
    const [name,src] = friends[nextFriend]
    get('friend').alt = name
    get('friend').src = src
    nextFriend = (nextFriend+1)%friends.length
  }
  get('cue').hidden = false
  get('cue').className = isThreat ? 'fire' : 'friend'
  const hint = isHans ? 'Freeze Hans! ' + tapPrompt : tapPrompt
  get('hint').textContent = isThreat ? hint : '✋ Wait!'
  get('time').style.transform = 'scaleX(1)'
}

// Unlock short effects during Play so timed rewards can sound on iOS.
let soundContext
const buffers = new Map()
const playing = new Map()
function prepareSound() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (!touchDevice || !AudioEngine) return
  if (!soundContext) {
    try {
      soundContext = new AudioEngine()
      for (const id of ['ice','point','oops','over','wind']) {
        fetch(get(id).src)
          .then(response => response.arrayBuffer())
          .then(bytes => soundContext.decodeAudioData(bytes))
          .then(buffer => buffers.set(id,buffer))
          .catch(() => {})
      }
    } catch {
      return
    }
  }
  soundContext.resume().catch(() => {})
}
function stopEffect(id) {
  get(id).pause()
  playing.get(id)?.stop()
  playing.delete(id)
}
function effect(id, volume) {
  if (buffers.has(id) && soundContext.state === 'running') {
    stopEffect(id)
    const source = soundContext.createBufferSource()
    const gain = soundContext.createGain()
    gain.gain.value = volume
    source.buffer = buffers.get(id)
    source.connect(gain)
    gain.connect(soundContext.destination)
    source.start()
    playing.set(id,source)
    source.onended = () => {
      if (playing.get(id) === source) playing.delete(id)
    }
    return
  }
  const clip = get(id)
  clip.volume = volume
  clip.currentTime = 0
  clip.play().catch(() => {})
}

const scoreKey = 'lia-forest-adventure-best'
let best = 0
try {
  best = Number(localStorage.getItem(scoreKey)) || 0
} catch {
  // Scores still work in memory when browser storage is unavailable.
}
get('best').textContent = best

function totalScore() {
  return (level-1)*10 + score
}
function saveBest() {
  if (totalScore() <= best) return
  best = totalScore()
  get('best').textContent = best
  try {
    localStorage.setItem(scoreKey, String(best))
  } catch {
    // Keep the in-memory score.
  }
}

function showMenu(title, action) {
  get('heading').textContent = title
  get('rules').hidden = true
  get('current').hidden = false
  get('total').textContent = totalScore()
  get('play').textContent = action
  get('menu').hidden = false
  get('pause').hidden = true
}

function finish(pressed) {
  const won = pressed === isThreat
  if (pressed && isThreat) effect("ice", 0.54)
  if (won && score < 9) effect("point", 0.67)
  score += won ? 1 : -1
  if (won) saveBest()
  get('score').textContent = score
  get('points').className = won ? '' : 'lost'
  get('points').textContent = won ? '+1' : '−1'
  get('points').hidden = false
  get('cue').hidden = true
  if (pressed) {
    get('elsa').classList.add('magic')
    startIce()
  }
  if (isHans && won) get('hans').classList.add('frozen')
  else get('target').hidden = true
  if (!won) {
    lives--
    showLives()
    effect('oops', 0.65)
  }
  state = 'feedback'
  remaining = 1200
  if (streak === 1 || Math.random() < .65) {
    isThreat = !isThreat
    streak = 0
  } else {
    streak++
  }
}

function tick(now) {
  if (state === 'story' || state === 'storyMove') advanceStory(now-lastTick)
  if (state === 'active' || state === 'feedback') {
    remaining -= now-lastTick
    if (remaining <= 0) {
      if (state === 'active') finish(false)
      else if (lives === 0) gameOver()
      else if (score === 10) completeLevel()
      else appear()
    } else if (state === 'active') {
      get('time').style.transform = 'scaleX('+remaining/duration+')'
    }
  }
  lastTick = now
}
function frame() {
  tick(performance.now())
  if (state === 'active' && isThreat && !isHans) drawFire(lastTick)
  if (state === 'feedback' && get('elsa').classList.contains('magic')) drawIce(1200-remaining)
  if (state === 'story' || state === 'storyMove') drawStory()
  requestAnimationFrame(frame)
}
function play() {
  if (!turn.hidden || !get('studio').hidden || !get('wardrobe').hidden) return
  requestLandscape()
  if (state === 'ready' || state === 'over' || state === 'complete') {
    if (state === 'complete' && level < 5) {
      level++
      stopEffect('point')
    } else {
      level = 1
      nextFriend = 0
      lives = 3
    }
    duration = 4000
    get('level').textContent = 'Level ' + level
    get('complete').hidden = true
    stopEffect('over')
    score = 0
    get('score').textContent = score
    showLives()
    isThreat = true
    threatCount = 0
    streak = 0
    beginScene()
  }
  else if (state === 'paused') state = previousState
  else return
  prepareSound()
  get('music').volume = 0.28
  get('music').play().catch(() => {})
  lastTick = performance.now()
  get('menu').hidden = true
  get('pause').hidden = false
  document.querySelector('main').classList.remove('paused')
  get('menu').classList.remove('home')
  document.activeElement.blur()
}
function completeLevel() {
  state = 'complete'
  get('cue').hidden = true
  get('music').pause()
  lives++
  showLives()
  get('celebrate').textContent = level === 5 ? 'Adventure Complete!' : 'Level ' + level + ' Complete!'
  get('bonus').textContent = '+1 Life · ' + lives + ' Lives'
  get('next').textContent = level === 5 ? 'Play Again' : titles[level+1] + ' ▶'
  get('complete').hidden = false
  effect('point', 0.67)
}
get('next').onclick = play

function gameOver() {
  state = 'over'
  clearIce()
  get('elsa').classList.remove('magic')
  get('points').hidden = true
  get('target').hidden = true
  get('music').pause()
  get('music').currentTime = 0
  effect('over', 0.95)
  showMenu('Game Over', 'Play Again')
}
let previousState
function pause() {
  if (!['active','feedback','story','storyMove'].includes(state)) return
  get('music').pause()
  stopEffect('ice')
  stopEffect('point')
  stopEffect('oops')
  stopEffect('wind')
  previousState = state
  state = 'paused'
  document.querySelector('main').classList.add('paused')
  showMenu('Paused', 'Resume')
}
get('play').onclick = play
get('pause').onclick = pause
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const stage = document.querySelector('main')
const turn = get('turn')
const viewport = window.visualViewport

function updateViewport() {
  if (!appleMobile) return
  const width = Math.round(viewport?.width || innerWidth)
  const height = Math.round(viewport?.height || innerHeight)
  if (!width || !height) return
  stage.style.width = width + 'px'
  stage.style.height = height + 'px'
  stage.style.left = (viewport?.offsetLeft || 0) + 'px'
  stage.style.top = (viewport?.offsetTop || 0) + 'px'
  const portrait = height > width
  if (portrait) pause()
  turn.hidden = !portrait
  stage.inert = portrait
  if (state === 'feedback' && get('elsa').classList.contains('magic')) {
    fit(magic)
    updateIceOrigin()
    destination = [width*.27,height*.61]
  }
}

function requestLandscape() {
  if (appleMobile && (navigator.standalone || matchMedia('(display-mode: standalone)').matches)) {
    screen.orientation?.lock?.('landscape').catch(() => {})
  }
}

if (appleMobile) {
  document.documentElement.classList.add('apple-mobile')
  const refresh = () => {
    updateViewport()
    requestAnimationFrame(updateViewport)
    // WebKit sometimes reports the previous viewport until after the transition.
    setTimeout(updateViewport, 300)
  }
  window.addEventListener('pageshow',refresh)
  window.addEventListener('pagehide',pause)
  window.addEventListener('orientationchange',refresh)
  window.addEventListener('focus',refresh)
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden) refresh()
  })
  viewport?.addEventListener('resize',updateViewport)
  viewport?.addEventListener('scroll',updateViewport)
  for (const gesture of ['gesturestart','gesturechange']) {
    document.addEventListener(gesture,event => event.preventDefault(),{passive:false})
  }
  refresh()
  requestLandscape()
}

window.addEventListener('blur',pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('resize', () => {
  if (appleMobile) return updateViewport()
  if (state === 'feedback' && get('elsa').classList.contains('magic')) {
    fit(magic)
    updateIceOrigin()
    destination = [innerWidth*.27,innerHeight*.61]
  }
})
window.addEventListener('keydown',event => {
  if (!turn.hidden || !get('studio').hidden || !get('wardrobe').hidden) return
  if (event.key === 'Tab' && !get('menu').hidden) return
  if (event.target.tagName === 'BUTTON' && ['Enter',' '].includes(event.key)) return
  event.preventDefault()
  if (event.repeat) return
  if (state === 'ready' || state === 'paused' || state === 'over' || state === 'complete') play()
  else act()
})
const inputEvent = window.PointerEvent ? 'pointerdown' : 'touchstart'
document.querySelector('main').addEventListener(inputEvent,event => {
  if (!turn.hidden) return
  if (soundContext?.state === 'suspended') soundContext.resume().catch(() => {})
  if (event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return
  if (event.target.closest('button,#menu,#complete')) return
  if (event.cancelable) event.preventDefault()
  act()
}, {passive:false})
function act() {
  if (state !== 'active' && state !== 'story' && state !== 'storyMove') return
  tick(performance.now())
  if (state === 'active') finish(true)
  else if (state === 'story' || state === 'storyMove') storyAction()
}
