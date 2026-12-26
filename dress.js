const mirror = get('mirror')
const mirrorContext = mirror.getContext('2d')
const dolls = [
  {
    id:'elsaDoll', image:get('standing'), face:[128,188], scale:1,
    dress:'M103 301 Q124 314 146 302 Q166 374 218 553 Q189 572 165 577 Q147 589 108 574 L94 429 L82 532 Q84 369 103 301Z',
    waist:[125,308], hem:[144,560], cape:'M154 249 Q210 489 464 544 Q318 552 205 570 L139 298Z'
  },
  {
    id:'annaDoll', image:actors[1].image, face:[249,61], scale:1.44,
    dress:'M217 262 L260 298 L278 272 Q315 326 365 586 Q331 600 283 603 Q239 616 139 594 Q174 365 217 262Z',
    waist:[250,289], hem:[250,586], cape:'M204 126 Q173 123 151 224 L127 507 L177 539 L212 160 L289 160 L310 378 Q346 319 306 221 Q290 137 272 131Z'
  }
]
const categories = {
  outfits:[
    ['Ice blue','#63c9fc'],['Rose','#fa689d'],['Lilac','#a176f1'],
    ['Mint','#47d7b9'],['Gold','#f6bb4b'],['Original','']
  ],
  makeup:[
    ['Pink','#ef578a'],['Berry','#ad286e'],['Peach','#ee7544'],
    ['Glitter','#caa8ff'],['Blue','#4d7cdc'],['None','']
  ],
  extras:[
    ['Crown','♛'],['Bow','🎀'],['Glasses','◉'],['Necklace','♦'],['Stars','✦'],['None','']
  ]
}
let doll = dolls[0]
let category = 'outfits'
for (const item of dolls) item.look = {outfits:5,makeup:5,extras:5}

function changeDoll(item) {
  doll = item
  dolls.forEach(other=>get(other.id).setAttribute('aria-pressed',other===item))
  showChoices()
}
function showChoices() {
  const panel = get('choices')
  panel.replaceChildren()
  for (const id of Object.keys(categories)) get(id).setAttribute('aria-pressed',category===id)
  categories[category].forEach(([label,icon],index)=>{
    const button = document.createElement('button')
    const sample = document.createElement('span')
    if (icon.startsWith('#')) {
      sample.className = 'swatch'
      sample.style.setProperty('--sample',icon)
    } else sample.textContent = icon || '↶'
    button.append(sample,label)
    button.setAttribute('aria-pressed',doll.look[category]===index)
    button.onclick = () => {
      doll.look[category] = index
      showChoices()
    }
    panel.append(button)
  })
  dressPreview()
}
function jewel(ctx,x,y,r,color) {
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
  ctx.strokeStyle='#fff1ac'
  ctx.lineWidth=.8
  ctx.stroke()
}
function outfit(ctx,color) {
  if (!color) return
  const [x,y] = doll.waist
  const [hx,hy] = doll.hem
  const skirt = new Path2D(doll.dress)
  ctx.save()
  ctx.globalAlpha = .42
  ctx.fillStyle = color
  ctx.fill(new Path2D(doll.cape))
  ctx.globalAlpha = .9
  const fabric = ctx.createLinearGradient(x,y,hx,hy)
  fabric.addColorStop(0,color)
  fabric.addColorStop(.65,color)
  fabric.addColorStop(1,'#1c2258')
  ctx.fillStyle = fabric
  ctx.fill(skirt)
  ctx.clip(skirt)
  ctx.globalAlpha = .6
  for (let i=-3;i<=3;i++) {
    ctx.strokeStyle = '#ffffff88'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(x+i*5,y)
    ctx.quadraticCurveTo(x+i*10,(y+hy)/2,hx+i*29,hy+10)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = '#fff5c6'
  ctx.font = '19px Georgia'
  for (let i=0;i<18;i++) {
    const px = hx+Math.sin(i*2.4)*doll.scale*65
    const py = hy-12-(i%6)*33
    ctx.fillText(i%2?'✧':'❄',px,py)
  }
  ctx.restore()
  jewel(ctx,x,y+10,6,'#e5faff')
}

function makeup(ctx,color) {
  if (!color) return
  const anna = doll === dolls[1]
  ctx.save()
  ctx.globalAlpha = .43
  for (const side of [-1,1]) {
    const x = anna ? side*11+2 : side*10-5
    const shadow = ctx.createRadialGradient(x,8,0,x,8,8)
    shadow.addColorStop(0,color)
    shadow.addColorStop(1,'transparent')
    ctx.fillStyle = shadow
    ctx.fillRect(x-8,0,16,16)
    ctx.fillStyle = color
    ctx.beginPath()
    const eyeY = anna ? (side<0 ? -.5 : 1) : (side<0 ? 5 : 2)
    ctx.ellipse(x,eyeY,5.6,1.7,anna?.14:-.24,0,Math.PI*2)
    ctx.fill()
  }
  ctx.globalAlpha = .8
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(anna ? 5 : -4,24,5,1.05,anna ? .08 : -.25,0,Math.PI*2)
  ctx.fill()
  if (doll.look.makeup===3) {
    ctx.font = '9px Georgia'
    ctx.fillStyle='#fff7c3'
    ctx.fillText('✦',16,8)
    ctx.fillText('✦',-20,11)
  }
  ctx.restore()
}
function accessory(ctx) {
  const choice = doll.look.extras
  const anna = doll===dolls[1]
  ctx.save()
  if (choice===0) {
    ctx.translate(0,anna?-33:-32)
    ctx.fillStyle='#ffcf5d'
    ctx.strokeStyle='#fff7b8'
    ctx.lineWidth=1.3
    const crown = new Path2D('M-24 9 L-27 -9 L-13 0 L0 -20 L13 0 L27 -9 L24 9 Q0 4 -24 9Z')
    ctx.fill(crown)
    ctx.stroke(crown)
    for (const x of [-15,0,15]) jewel(ctx,x,x?3:-4,3,'#4189ec')
  } else if (choice===1) {
    ctx.translate(19,-26)
    ctx.fillStyle='#fa67b2'
    ctx.strokeStyle='#ffe3f4'
    const bow = new Path2D('M0 0 Q-25 -20 -24 0 Q-24 17 0 0 Q25 -20 24 0 Q24 17 0 0Z')
    ctx.fill(bow)
    ctx.stroke(bow)
    jewel(ctx,0,0,4,'#ffde80')
  } else if (choice===2) {
    ctx.lineWidth=2
    ctx.strokeStyle='#b5296a'
    for (const x of [-11,11]) {
      ctx.beginPath()
      ctx.arc(x+(anna?2:-5),anna?3:6,9,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(anna?0:-7,anna?3:6)
    ctx.lineTo(anna?4:-3,anna?3:6)
    ctx.stroke()
  } else if (choice===3) {
    const y=anna?48:40
    for (let i=-6;i<=6;i++) jewel(ctx,i*2.5,y-6+Math.cos(i*.24)*6,1.8,'#fffaff')
    jewel(ctx,0,y+4,4,'#ff418b')
  } else if (choice===4) {
    ctx.font='18px Georgia'
    ctx.fillStyle='#fff6ac'
    ctx.fillText('✦',-29,-20)
    ctx.fillText('✦',21,-18)
    ctx.fillText('✦',-7,-30)
  }
  ctx.restore()
}

function dressPreview() {
  const ctx=mirrorContext
  const [x,y]=doll.face
  ctx.resetTransform()
  ctx.clearRect(0,0,mirror.width,mirror.height)
  ctx.scale(2,2)
  const close = category !== 'outfits'
  const zoom = close ? 4.5/doll.scale : doll===dolls[0]?1.35:.9
  ctx.translate(250,close?285:350)
  ctx.scale(zoom,zoom)
  ctx.translate(-x,close?-y:doll===dolls[0]?-360:-350)
  const image=doll.image
  if (!image.naturalWidth) return
  const scale=Math.min(500/image.naturalWidth,700/image.naturalHeight)
  const w=image.naturalWidth*scale, h=image.naturalHeight*scale
  ctx.drawImage(image,(500-w)/2,(700-h)/2,w,h)
  outfit(ctx,categories.outfits[doll.look.outfits][1])
  ctx.translate(x,y)
  ctx.scale(doll.scale,doll.scale)
  makeup(ctx,categories.makeup[doll.look.makeup][1])
  accessory(ctx)
}

get('dress').onclick = () => {
  showActivity('wardrobe')
  changeDoll(doll)
}
get('dressHome').onclick = () => returnHome('wardrobe')
get('resetLook').onclick = () => {
  doll.look = {outfits:5,makeup:5,extras:5}
  showChoices()
}
for (const item of dolls) {
  get(item.id).onclick = () => changeDoll(item)
  item.image.addEventListener('load',()=>{if (item===doll) dressPreview()})
}
for (const id of Object.keys(categories)) {
  get(id).onclick = () => {
    category = id
    showChoices()
  }
}

// The original game's menu can open either creative activity directly.
const activity = location.hash.slice(1)
if (activity === 'draw' || activity === 'dress') get(activity).click()
