const story = get('story')
const paint = story.getContext('2d')
const spirits = new Image()
spirits.src = 'assets/spirits.png'
const actors = friends.map(([name,src]) => {
  const image = new Image()
  image.src = src
  return {name,image}
})
actors.push({name:'Elsa',image:get('standing')})
const travelers = [actors[1],actors[0],actors[3],actors[4],actors[2]]
const titles = ['','Forest Rescue','Feed Bruni','Olaf’s Snow Cloud','Gale’s Wind','Ride the Nokk']
let snacks = 0
let storyTime = 0
let storyStep = 0

function beginScene() {
  snacks = 0
  storyTime = 0
  storyStep = 0
  const scene = level >= 3
  document.querySelector('main').dataset.level = level
  get('elsa').hidden = scene
  get('target').hidden = scene
  get('time').hidden = scene
  story.hidden = level === 1
  if (scene) promptStory()
  else appear()
}

function promptStory() {
  state = 'story'
  get('points').hidden = true
  get('cue').hidden = false
  get('cue').className = 'story'
  get('time').hidden = true
  const verb = touchDevice ? 'Tap' : 'Press a key'
  let prompt = 'freeze a wave!'
  if (level === 2) prompt = 'feed Bruni a snowflake!'
  if (level === 3) prompt = score % 2 ? 'make Olaf dance!' : 'bring back the snow cloud!'
  if (level === 4) {
    const friend = travelers[Math.floor(score/2)]
    prompt = (score % 2 ? 'land ' : 'spin ') + friend.name + '!'
  }
  get('hint').textContent = verb + ' to ' + prompt
}

function storyAction() {
  if (level === 2) {
    snacks++
    effect('ice',0.48)
  } else {
    score++
    get('score').textContent = score
    saveBest()
    effect(level === 4 ? 'wind' : 'ice',0.48)
    effect('point',0.5)
  }
  storyStep = 0
  state = 'storyMove'
  get('cue').hidden = true
  remaining = level === 5 && score === 10 ? 3400 : level === 2 && snacks === 3 ? 1800 : 950
}

function advanceStory(delta) {
  storyTime += delta
  if (state !== 'storyMove') return
  storyStep += delta
  remaining -= delta
  if (remaining > 0) return
  if (level === 2 ? snacks === 3 : score === 10) completeLevel()
  else promptStory()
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

function bruni(w,h,s,t,p) {
  if (!spirits.naturalWidth) return
  const feeding = score === 10
  if (score < 3) return
  const size = s*(feeding ? .43 : .24)
  const hand = get('standing').getBoundingClientRect()
  const handX = hand.left + hand.width*.25
  const handY = hand.bottom - Math.min(hand.height,hand.width*.87)*.64
  const hop = snacks === 3 ? Math.min(1,Math.max(0,(storyStep-700)/800)) : 0
  const x = (feeding ? w*.25 + snacks*s*.045 : w*.12)*(1-hop) + handX*hop
  const y = (feeding ? h*.85 : h*.55)*(1-hop) + handY*hop - Math.sin(hop*Math.PI)*s*.28
  const width = size*(1-hop*.62)
  paint.save()
  paint.translate(x,y+Math.sin(t*5)*s*.008)
  paint.rotate(Math.sin(t*7)*.045)
  if (feeding) {
    paint.drawImage(spirits,95,225,600,535,-width/2,-width*.9,width,width*.9)
  } else if (score < 6) {
    paint.drawImage(spirits,100,425,195,236,-width*.4,-width*.6,width*.48,width*.58)
  } else {
    paint.drawImage(spirits,385,230,300,281,-width*.4,-width*.72,width*.8,width*.72)
  }
  paint.restore()
  if (!feeding) return
  if (state === 'storyMove' && p < .75) {
    const flight = p/.75
    snowflake(handX+(x+width*.37-handX)*flight,handY+(y-width*.55-handY)*flight-Math.sin(flight*Math.PI)*s*.17,s*.11)
  }
  for (let i=0;i<3;i++) {
    if (i >= snacks) snowflake(w*.25+(i-1)*s*.11,h*.24,s*.075)
  }
}

function olaf(w,h,s,t,p) {
  const cloud = score % 2 === 1 || score === 10
  const dance = score > 0 && score % 2 === 0 && state === 'storyMove'
  const x = w*.5 + (dance ? Math.sin(t*12)*s*.12 : 0)
  const y = h*.81 - (dance ? Math.abs(Math.sin(t*12))*s*.07 : 0)
  const size = Math.min(h*.46,w*.85)
  const shrink = cloud || dance ? 1 : .78 + .04*Math.sin(t*3)
  drawActor(actors[0].image,x,y,size*shrink,dance ? Math.sin(t*12)*.2 : 0)
  if (!cloud && !dance) {
    glow(paint,x,y,s*.23,'#61c7ff88')
    return
  }
  const cy = y-size-s*.075
  paint.save()
  paint.fillStyle = '#f8fdff'
  paint.shadowColor = '#99d9ff'
  paint.shadowBlur = 12
  for (let i=0;i<5;i++) {
    paint.beginPath()
    paint.arc(x+(i-2)*s*.058,cy+Math.abs(i-2)*s*.016,s*(.07-Math.abs(i-2)*.012),0,Math.PI*2)
    paint.fill()
  }
  paint.restore()
  for (let i=0;i<25;i++) {
    const fall = (t*.7+i*.37)%1
    snowflake(x+Math.sin(i*5+t)*s*.14,cy+s*.06+fall*size,s*(.015+i%3*.007))
  }
}

function gale(w,h,s,t,p) {
  const airborne = score % 2 === 1
  const moving = state === 'storyMove'
  const index = Math.min(4,Math.floor((score-(moving?1:0))/2))
  const height = Math.min(s*.42,h*.42)
  const lift = airborne ? p : moving ? 1-p : 0
  const x = w*.5+Math.cos(t*5)*s*.15*lift
  const y = h*.8-lift*h*.19
  const angle = lift*Math.sin(t*6)*.27
  drawActor(travelers[index].image,x,y,height,angle)
  for (let i=0;i<48;i++) {
    const a = i*2.4+t*4
    const radius = s*(.2+(i%5)*.05)
    const dy = (i%11)/11
    paint.save()
    paint.translate(x+Math.cos(a)*radius,y-height*dy+Math.sin(a)*s*.08)
    paint.rotate(a)
    paint.fillStyle = ['#ffc55a','#ef7640','#bf422d','#ffe4a2'][i%4]
    paint.beginPath()
    paint.ellipse(0,0,s*.017,s*.007,0,0,Math.PI*2)
    paint.fill()
    paint.restore()
  }
  if (index === 4 && score === 10) {
    for (let i=0;i<6;i++) {
      paint.fillStyle = '#ffae38'
      paint.beginPath()
      paint.ellipse(x+(i-3)*height*.09,y-height*.84,height*.05,height*.023,i,0,Math.PI*2)
      paint.fill()
    }
  }
}

function sea(w,h,s,t,p) {
  const step = score - (state === 'storyMove' ? 1-p : 0)
  const height = s*.29
  const base = h*.78
  const x = w*(.1+step*.063)
  const ride = score === 10 ? Math.min(1,Math.max(0,(storyStep-950)/2200)) : 0
  const horseWidth = s*.54
  const horseX = w*.75 + ride*w*.48
  const horseY = base + Math.sin(t*10)*s*(ride ? .035 : .009)
  for (let i=1;i<=score;i++) {
    const stoneX = w*(.1+i*.063)
    const radius = w*.036
    paint.fillStyle = '#89cbff'
    paint.beginPath()
    paint.ellipse(stoneX,base+s*.012,radius,s*.025,0,0,Math.PI*2)
    paint.fill()
    paint.fillStyle = '#e8ffff'
    paint.beginPath()
    paint.ellipse(stoneX,base,radius,s*.022,0,0,Math.PI*2)
    paint.fill()
    snowflake(stoneX,base,s*.034)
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
  const p = state === 'storyMove' ? Math.min(1,storyStep/950) : 1
  if (level === 2) bruni(w,h,s,t,p)
  if (level === 3) olaf(w,h,s,t,p)
  if (level === 4) gale(w,h,s,t,p)
  if (level === 5) sea(w,h,s,t,p)
  paint.restore()
}

requestAnimationFrame(frame)
