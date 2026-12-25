const story = get('story')
const paint = story.getContext('2d')
const spirits = new Image()
spirits.src = 'assets/spirits.png'
const castle = new Image()
castle.src = 'assets/castle.png'
const actors = friends.map(([name,src]) => {
  const image = new Image()
  image.src = src
  return {name,image}
})
actors.push({name:'Elsa',image:get('standing')})
const travelers = [actors[1],actors[0],actors[3],actors[4],actors[2]]
const titles = ['','Forest Rescue','Find Bruni','Olaf’s Ice Palace','Gale’s Rescue','Ride the Nokk']
const fireCount = 7
let storyTime = 0
let storyStep = 0
let waiting = 0
let queuedTaps = 0
let hint = ''

function beginScene() {
  storyTime = 0
  storyStep = 0
  waiting = 0
  queuedTaps = 0
  const scene = level > 1
  stage.dataset.level = level
  get('elsa').hidden = scene
  get('target').hidden = scene
  get('time').hidden = scene
  story.hidden = !scene
  clearIce()
  if (scene) promptStory()
  else appear()
}

function promptStory() {
  state = 'story'
  waiting = 0
  get('points').hidden = true
  get('cue').hidden = false
  get('cue').className = 'story'
  updateHint()
}

function crossingFriend() {
  if (state !== 'story' || waiting >= 1900) return null
  if (score === 2) return actors[1]
  if (score === 5) return actors[0]
  return null
}

// The cloud travels across Olaf. Gale carries a friend around the landing area.
function cloudAboveOlaf() {
  return score === 0 || storyTime % 4000 < 2600
}
function inLandingZone() {
  return waiting % 3600 >= 1150 && waiting % 3600 < 2900
}
function updateHint() {
  const verb = touchDevice ? 'Tap' : 'Press a key'
  let text
  if (level === 2) {
    const friend = crossingFriend()
    if (friend) text = 'Wait for ' + friend.name + '!'
    else text = score < fireCount ? verb + ' to clear the way to Bruni!' : verb + ' to feed Bruni!'
  } else if (level === 3) {
    text = cloudAboveOlaf() ? verb + ' to hop to the palace!' : 'Wait for the snow cloud!'
  } else if (level === 4) {
    const name = travelers[Math.floor(score/2)].name
    if (score % 2 === 0) text = verb + ' to lift ' + name + '!'
    else text = inLandingZone() ? verb + ' to land ' + name + '!' : 'Wait for the golden circle!'
  } else {
    text = verb + ' to freeze a wave!'
  }
  if (hint !== text) {
    hint = text
    get('hint').textContent = text
  }
}

function storyAction() {
  if (state === 'storyMove') {
    // Let a child tap all three snacks quickly, but play each animation in full.
    if (level === 2 || level === 5) {
      const limit = level === 2 && score >= fireCount ? 2 : 1
      queuedTaps = Math.min(limit,10-score,queuedTaps+1)
    }
    return
  }
  if (level === 2 && crossingFriend()) return
  if (level === 3 && !cloudAboveOlaf()) return
  if (level === 4 && score % 2 && !inLandingZone()) return
  score++
  get('score').textContent = score
  saveBest()
  effect(level === 4 ? 'wind' : 'ice',0.48)
  effect('point',0.5)
  storyStep = 0
  state = 'storyMove'
  get('cue').hidden = true
  remaining = 650
  if (level === 4) remaining = 900
  if (score === 10) remaining = level === 5 ? 3400 : 1900
}

function advanceStory(delta) {
  storyTime += delta
  if (state === 'story') {
    waiting += delta
    updateHint()
    return
  }
  storyStep += delta
  remaining -= delta
  if (remaining > 0) return
  if (score === 10) {
    completeLevel()
    return
  }
  promptStory()
  if (queuedTaps) {
    queuedTaps--
    storyAction()
  }
}

function drawActor(image,x,y,height,angle=0) {
  if (!image.naturalWidth) return
  const width = height * image.naturalWidth/image.naturalHeight
  paint.save()
  paint.translate(x,y)
  paint.rotate(angle)
  paint.drawImage(image,-width/2,-height,width,height)
  paint.restore()
}

function snowflake(x,y,size) {
  paint.save()
  paint.translate(x,y)
  paint.strokeStyle = '#faffff'
  paint.shadowColor = '#28c3ff'
  paint.shadowBlur = size*.35
  paint.lineWidth = size*.06
  paint.lineCap = 'round'
  for (let arm=0; arm<6; arm++) {
    paint.rotate(Math.PI/3)
    paint.beginPath()
    paint.moveTo(0,0)
    paint.lineTo(0,-size*.5)
    paint.moveTo(-size*.14,-size*.38)
    paint.lineTo(0,-size*.24)
    paint.lineTo(size*.14,-size*.38)
    paint.stroke()
  }
  paint.restore()
}

function iceStep(x,y,radius) {
  paint.save()
  paint.translate(x,y)
  paint.fillStyle = '#86ccff'
  paint.beginPath()
  paint.ellipse(0,radius*.3,radius,radius*.4,0,0,Math.PI*2)
  paint.fill()
  paint.fillStyle = '#ebffff'
  paint.beginPath()
  paint.ellipse(0,0,radius,radius*.4,0,0,Math.PI*2)
  paint.fill()
  paint.restore()
}

function fireSprite(x,y,size,t) {
  paint.save()
  paint.translate(x,y)
  glow(paint,0,-size*.48,size*.95,'#b936ffcc')
  for (let i=-2;i<=2;i++) {
    const left = i*size*.18
    const height = size*(1-Math.abs(i)*.18+.1*Math.sin(t*7+i))
    const tip = left+size*.13*Math.sin(t*5+i)
    const color = paint.createLinearGradient(0,-height,0,0)
    color.addColorStop(0,'#6f1bff')
    color.addColorStop(.55,'#bd28ff')
    color.addColorStop(1,'#ffbaff')
    paint.fillStyle = color
    paint.beginPath()
    paint.moveTo(left,0)
    paint.bezierCurveTo(left-size*.4,0,left-size*.08,-height*.6,tip,-height)
    paint.bezierCurveTo(tip+size*.02,-height*.5,left+size*.43,0,left,0)
    paint.fill()
  }
  paint.restore()
}

function bruni(w,h,s,t,p) {
  const feeding = score >= fireCount
  const snacks = Math.max(0,score-fireCount)
  const base = h*.8
  const step = Math.min(fireCount,score) - (score <= fireCount ? 1-p : 0)
  const path = i => w*(.12+i*.077)
  const elsaX = path(step)
  const height = s*.44
  const handX = elsaX + height*.14
  const handY = base-height*.72
  const hop = snacks === 3 ? Math.min(1,Math.max(0,(storyStep-700)/850)) : 0
  const x = (w*.85-snacks*s*.022)*(1-hop)+handX*hop
  const y = base*(1-hop)+handY*hop-Math.sin(Math.PI*hop)*s*.24
  const width = s*(.28+.04*snacks)*(1-hop*.6)
  for (let i=1;i<=fireCount;i++) {
    if (i <= score) iceStep(path(i),base,w*.037)
    else fireSprite(path(i),base,i === score+1 ? s*.16 : s*.085,t+i)
  }
  paint.save()
  paint.translate(elsaX,base-Math.sin(step*Math.PI)**2*s*.035)
  paint.scale(-1,1)
  drawActor(get('standing'),height*.29,0,height)
  paint.restore()
  const friend = crossingFriend()
  if (friend) {
    const progress = waiting/1900
    const crossX = path(score+1) + s*.16*(1-progress)
    const crossY = base - s*.18*Math.abs(2*progress-1)
    paint.save()
    paint.globalAlpha = Math.min(1,progress*8,(1-progress)*8)
    drawActor(friend.image,crossX,crossY,s*.34)
    paint.restore()
  }
  if (spirits.naturalWidth) {
    paint.save()
    paint.translate(x,y+Math.sin(t*5)*s*.007)
    paint.scale(-1,1)
    paint.rotate(Math.sin(t*7)*.05)
    paint.drawImage(spirits,95,225,600,535,-width/2,-width*.9,width,width*.9)
    paint.restore()
  }
  if (feeding) {
    for (let i=snacks;i<3;i++) snowflake(w*.84+(i-1)*s*.09,h*.32,s*.065)
  }
  if (state !== 'storyMove' || p >= .9) return
  const targetX = snacks ? x-width*.32 : path(score)
  const targetY = snacks ? y-width*.55 : base-s*.05
  const flight = Math.min(1,p*1.5)
  for (let i=0;i<8;i++) {
    const a = Math.max(0,flight-i*.05)
    snowflake(handX+(targetX-handX)*a,handY+(targetY-handY)*a-Math.sin(a*Math.PI)*s*.12,s*(.1-i*.009))
  }
}

function olaf(w,h,s,t,p) {
  const base = h*.8
  const path = i => w*(.1+i*.071)
  const x = path(score-1+p)
  const size = s*.32
  const moving = state === 'storyMove'
  const snowing = moving || cloudAboveOlaf()
  const y = base-Math.sin(p*Math.PI)*s*.09
  drawActor(castle,w*.84,base,s*.54)
  for (let i=0;i<=10;i++) {
    if (i <= score) iceStep(path(i),base,w*.032)
    else snowflake(path(i),base-s*.035,s*.055)
  }
  if (!snowing) {
    glow(paint,x,base-size*.9,s*.24,'#ffe37bcc')
    paint.fillStyle = '#ffdb58'
    paint.beginPath()
    paint.arc(x,base-size-s*.1,s*.055,0,Math.PI*2)
    paint.fill()
  }
  drawActor(actors[0].image,x,y,size,Math.sin(p*Math.PI)*.15)
  const drift = snowing ? 0 : Math.sin((storyTime%4000-2600)/1400*Math.PI)
  const cx = x+s*.24*drift
  const cy = base-size-s*.14
  paint.save()
  paint.fillStyle = '#f8fdff'
  paint.shadowColor = '#99d9ff'
  paint.shadowBlur = 10
  for (let i=-2;i<=2;i++) {
    paint.beginPath()
    paint.arc(cx+i*s*.05,cy+Math.abs(i)*s*.015,s*(.065-Math.abs(i)*.012),0,Math.PI*2)
    paint.fill()
  }
  paint.restore()
  for (let i=0;i<18;i++) {
    const fall = (t*.7+i*.37)%1
    snowflake(cx+Math.sin(i*5+t)*s*.12,cy+s*.06+fall*size,s*(.015+i%3*.007))
  }
  if (score === 10) {
    for (let i=0;i<30;i++) snowflake(w*.84+Math.cos(i*9)*s*.3,h*.24+(i*.37+t*.45)%1*h*.5,s*.034)
  }
}

function gale(w,h,s,t,p) {
  const moving = state === 'storyMove'
  const index = Math.floor((score-(moving?1:0))/2)
  const airborne = score % 2 === 1
  const base = h*.79
  const target = w*.72
  const height = s*.36
  const start = w*.22
  const phase = waiting%3600/3600
  const ready = !moving && airborne && inLandingZone()
  let x = start
  let y = base
  if (airborne) {
    x += (target-start)*Math.sin(phase*Math.PI)**2
    y -= h*.23*(moving ? p : 1)
  } else if (moving) {
    x = target
    y -= h*.23*(1-p)
  }
  const radius = Math.min(w*.21,s*.34)
  paint.save()
  paint.translate(target,base)
  paint.strokeStyle = ready ? '#ffdb55' : '#c4edff'
  paint.fillStyle = ready ? '#ffdb5577' : '#457b9a66'
  paint.lineWidth = s*.009
  paint.shadowColor = paint.strokeStyle
  paint.shadowBlur = 15
  paint.beginPath()
  paint.ellipse(0,0,radius,s*.052,0,0,Math.PI*2)
  paint.fill()
  paint.stroke()
  paint.restore()
  for (let i=0;i<index;i++) {
    drawActor(travelers[i].image,w*(.53+i*.083),base,s*.19)
  }
  for (let i=0;i<44;i++) {
    const a = i*2.4+t*4
    const radius = s*(.14+(i%5)*.035)
    const dy = (i%11)/11
    paint.save()
    paint.translate(x+Math.cos(a)*radius,y-height*dy+Math.sin(a)*s*.07)
    paint.rotate(a)
    paint.fillStyle = ['#ffc55a','#ef7640','#bf422d','#ffe4a2'][i%4]
    paint.beginPath()
    paint.ellipse(0,0,s*.017,s*.007,0,0,Math.PI*2)
    paint.fill()
    paint.restore()
  }
  if (moving && !airborne) {
    x += (w*(.53+index*.083)-x)*p
  }
  const actorHeight = moving && !airborne ? height+(s*.19-height)*p : height
  drawActor(travelers[index].image,x,y,actorHeight,airborne ? Math.sin(t*6)*.23 : 0)
  if (score === 10) {
    for (let i=0;i<6;i++) {
      paint.fillStyle = '#ffae38'
      paint.beginPath()
      paint.ellipse(x+(i-3)*actorHeight*.09,y-actorHeight*.84,actorHeight*.05,actorHeight*.023,i,0,Math.PI*2)
      paint.fill()
    }
  }
}

function sea(w,h,s,t,p) {
  const step = score - (state === 'storyMove' ? 1-p : 0)
  const height = s*.34
  const base = h*.78
  const x = w*(.1+step*.063)
  const ride = score === 10 ? Math.min(1,Math.max(0,(storyStep-950)/2200)) : 0
  const horseWidth = s*.54
  const horseX = w*.75 + ride*w*.48
  const horseY = base + Math.sin(t*10)*s*(ride ? .035 : .009)
  for (let i=1;i<=score;i++) {
    const stoneX = w*(.1+i*.063)
    const radius = w*.036
    iceStep(stoneX,base,radius)
    snowflake(stoneX,base,s*.034)
  }
  if (score < 10) {
    const next = w*(.1+(score+1)*.063)
    const wave = base-s*(.06+.022*Math.sin(t*5))
    glow(paint,next,wave,s*.1,'#59e7ffbb')
    snowflake(next,wave,s*.065)
  }
  if (spirits.naturalWidth) {
    paint.drawImage(spirits,790,70,984,690,horseX-horseWidth/2,horseY-horseWidth*.7,horseWidth,horseWidth*.7)
  }
  if (ride) {
    drawActor(get('standing'),horseX+horseWidth*.06,horseY-horseWidth*.27,height*.74)
  } else {
    drawActor(get('standing'),x+s*.04,base-Math.sin(step*Math.PI)**2*s*.045,height)
  }
}

function drawStory() {
  fit(story)
  const w = story.clientWidth, h = story.clientHeight
  if (!w || !h) return
  paint.clearRect(0,0,story.width,story.height)
  paint.save()
  paint.scale(story.width/w,story.height/h)
  const s = Math.min(w,h)
  const t = storyTime/1000
  const p = state === 'storyMove' ? Math.min(1,storyStep/(level === 4 ? 900 : 650)) : 1
  if (level === 2) bruni(w,h,s,t,p)
  if (level === 3) olaf(w,h,s,t,p)
  if (level === 4) gale(w,h,s,t,p)
  if (level === 5) sea(w,h,s,t,p)
  paint.restore()
}

requestAnimationFrame(frame)
