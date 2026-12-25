const art = get('art')
const pageContext = art.getContext('2d')
const pageWidth = art.width
const pageHeight = art.height
const sheets = [
  {name:'Bruni',src:'assets/bruni-page.png'},
  {name:'Elsa',src:'assets/standing.webp',sprite:true},
  {name:'Olaf',src:'assets/olaf.png',sprite:true},
  {name:'Palace',src:'assets/palace-page.png'},
  {name:'Blank'}
]
const colors = [
  ['Pink','#ff62ad'],['Red','#e93847'],['Orange','#ff8b32'],['Yellow','#ffdb38'],
  ['Green','#37b75e'],['Mint','#30d4bf'],['Sky','#50c7ff'],['Blue','#3156db'],
  ['Purple','#8848e5'],['Brown','#94552f'],['Black','#202039'],['White','#ffffff']
]
const backgrounds = ['','forest.jpg','meadow.png','sea.png']
let page = sheets[0]
let tool = 'fill'
let color = colors[0][1]
let size = 1
let trace = false
let stroke = null

function newLayer() {
  const layer = document.createElement('canvas')
  layer.width = pageWidth
  layer.height = pageHeight
  return layer.getContext('2d',{willReadFrequently:true})
}

function showActivity(id) {
  get('menu').hidden = true
  get(id).hidden = false
  get('pause').hidden = true
  document.activeElement.blur()
}
function returnHome(id) {
  get(id).hidden = true
  get('menu').hidden = false
  document.activeElement.blur()
}

// Keep ink and paint separate so the eraser never damages the stencil.
function preparePage(sheet) {
  if (sheet.paint) return
  sheet.paint = newLayer()
  sheet.ink = newLayer()
  sheet.history = []
  sheet.scene = 0
  if (!sheet.image) return
  const image = sheet.image
  const scale = Math.min(pageWidth*.93/image.naturalWidth,pageHeight*.94/image.naturalHeight)
  const width = image.naturalWidth*scale
  const height = image.naturalHeight*scale
  const ctx = sheet.ink
  ctx.drawImage(image,(pageWidth-width)/2,(pageHeight-height)/2,width,height)
  const pixels = ctx.getImageData(0,0,pageWidth,pageHeight)
  const rgba = pixels.data
  const values = new Uint8Array(pageWidth*pageHeight)
  const alpha = new Uint8Array(values.length)
  for (let i=0;i<values.length;i++) {
    const k = i*4
    const shade = (rgba[k]+rgba[k+1]+rgba[k+2])/3
    alpha[i] = rgba[k+3]
    values[i] = sheet.sprite ? shade*alpha[i]/255 : Math.max(0,255-shade-10)*alpha[i]/245
  }
  for (let i=0;i<values.length;i++) {
    const k=i*4
    let opacity = values[i]
    if (sheet.sprite) {
      const dx = Math.abs(values[i-3]-values[i+3])
      const dy = Math.abs(values[i-3*pageWidth]-values[i+3*pageWidth])
      const edge = Math.abs(alpha[i-3]-alpha[i+3])+Math.abs(alpha[i-3*pageWidth]-alpha[i+3*pageWidth])
      opacity = dx+dy+edge > 110 ? 255 : 0
      if (sheet.name==='Elsa' && alpha[i]<220) opacity=0
    }
    rgba[k]=23
    rgba[k+1]=29
    rgba[k+2]=53
    rgba[k+3]=opacity
  }
  ctx.putImageData(pixels,0,0)
  if (sheet.sprite) finishOutline(ctx,sheet.name)
  sheet.inkPixels = ctx.getImageData(0,0,pageWidth,pageHeight).data
}

// Close the small gaps left by the textured material in the game sprites.
function finishOutline(ctx,name) {
  ctx.save()
  ctx.scale(pageWidth/854,pageHeight/569)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#171d35'
  ctx.lineWidth = 3
  if (name==='Elsa') {
    ctx.clearRect(168,44,77,113)
    ctx.clearRect(330,225,490,338)
    ctx.clearRect(332,203,485,25)
    ctx.stroke(new Path2D('M321 203 Q380 316 425 430 Q467 482 626 505 Q470 532 362 523 M319 206 Q300 219 306 249 Q355 371 362 525 Q349 529 343 535 Q333 534 328 543 M262 221 Q282 242 310 219 M271 153 Q294 168 317 154 M292 151 Q281 173 276 190 M267 209 Q292 217 310 190 M278 133 Q299 143 313 128 M282 135 L284 149 M310 130 L311 147'))
    ctx.stroke(new Path2D('M265 244 Q286 251 307 237 M265 237 L250 378 L246 497 M250 376 Q247 450 254 515 L267 516 M257 250 L233 282 M227 286 L221 300 M225 291 L230 298'))
    ctx.stroke(new Path2D('M288 108 Q300 98 305 109 M280 122 Q286 126 291 121 M269 91 Q283 73 304 96 M311 96 Q316 130 299 152'))
    ctx.stroke(new Path2D('M194 111 L232 111 M213 92 L213 130 M200 98 L226 124 M226 98 L200 124'))
  } else {
    ctx.stroke(new Path2D('M389 331 Q432 350 461 331 M386 388 Q426 407 477 379 M385 499 Q422 527 491 505 M399 243 Q449 277 504 249 M404 247 Q450 315 501 252'))
    ctx.stroke(new Path2D('M454 201 Q470 196 487 207 L520 230 Q496 238 464 219 Q450 211 454 201Z'))
    for (const [x,y,r] of [[399,370,14],[394,444,16],[401,487,14]]) {
      ctx.beginPath()
      ctx.arc(x,y,r,0,Math.PI*2)
      ctx.stroke()
    }
  }
  ctx.restore()
}

function displayPage() {
  pageContext.clearRect(0,0,pageWidth,pageHeight)
  pageContext.drawImage(page.paint.canvas,0,0)
  if (page.image) {
    pageContext.globalAlpha = trace ? .23 : 1
    pageContext.drawImage(page.ink.canvas,0,0)
    pageContext.globalAlpha = 1
  }
  get('undo').disabled = !page.history.length
}
function updateBackground() {
  const scene = backgrounds[page.scene]
  art.style.backgroundImage = scene ? 'url(assets/'+scene+')' : 'none'
}
function choosePage(sheet) {
  if (sheet.image && !sheet.image.naturalWidth) return
  stroke = null
  page = sheet
  preparePage(sheet)
  sheets.forEach(item=>item.button.setAttribute('aria-pressed',item===sheet))
  get('guide').disabled = !page.image
  trace = false
  get('guide').setAttribute('aria-pressed',false)
  chooseTool(page.image?'fill':'brush')
  updateBackground()
  displayPage()
}
function chooseTool(name) {
  tool = name
  for (const id of ['fill','brush','erase']) get(id).setAttribute('aria-pressed',name===id)
  get('size').disabled = name==='fill'
}
for (const sheet of sheets) {
  const button = document.createElement('button')
  sheet.button = button
  if (sheet.src) {
    sheet.image = new Image()
    sheet.image.alt = ''
    if (location.protocol !== 'file:') sheet.image.src = sheet.src
    sheet.image.addEventListener('load',()=>{
      if (sheet===page && !sheet.paint && !get('studio').hidden) choosePage(sheet)
    })
    button.append(sheet.image)
  }
  button.append(sheet.name)
  button.onclick = () => choosePage(sheet)
  get('pages').append(button)
}
// Local file URLs cannot be read back from canvas. Only the offline copy
// needs the same artwork packaged as data URLs.
if (location.protocol === 'file:') {
  const offline = document.createElement('script')
  offline.src = 'assets/local-pages.js'
  offline.onload = () => {
    for (const sheet of sheets) {
      if (sheet.image) sheet.image.src = localPages[sheet.src]
    }
  }
  document.head.append(offline)
}
for (const [name,hex] of colors) {
  const button = document.createElement('button')
  button.style.background = hex
  button.setAttribute('aria-label',name)
  button.setAttribute('aria-pressed',hex===color)
  button.onclick = () => {
    color = hex
    for (const swatch of get('palette').children) swatch.setAttribute('aria-pressed',swatch===button)
    if (tool==='erase') chooseTool('brush')
  }
  get('palette').append(button)
}
get('draw').onclick = () => {
  showActivity('studio')
  if (!page.paint) choosePage(page)
}
get('home').onclick = () => returnHome('studio')
get('scene').onclick = () => {
  page.scene = (page.scene+1)%backgrounds.length
  updateBackground()
}
for (const id of ['fill','brush','erase']) get(id).onclick = () => chooseTool(id)
get('guide').onclick = () => {
  trace = !trace
  get('guide').setAttribute('aria-pressed',trace)
  chooseTool(trace?'brush':'fill')
  displayPage()
}
get('size').onclick = () => {
  size = (size+1)%3
  get('size').style.fontSize = [16,25,34][size]+'px'
}
get('undo').onclick = () => {
  if (!page.history.length) return
  page.paint.putImageData(page.history.pop(),0,0)
  displayPage()
}
function remember() {
  page.history.push(page.paint.getImageData(0,0,pageWidth,pageHeight))
  if (page.history.length>8) page.history.shift()
}

// Fill connected runs until the next ink line or a different paint color.
function fillArea(x,y) {
  const image = page.paint.getImageData(0,0,pageWidth,pageHeight)
  const pixels = new Uint32Array(image.data.buffer)
  const start = y*pageWidth+x
  const previous = pixels[start]
  const ink = page.inkPixels
  const rgb = parseInt(color.slice(1),16)
  const next = (0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>16))>>>0
  if (previous===next || (ink && ink[start*4+3]>100)) return
  const open = i => pixels[i]===previous && (!ink || ink[i*4+3]<=100)
  const stack = [start]
  while (stack.length) {
    let index = stack.pop()
    if (!open(index)) continue
    const row = Math.floor(index/pageWidth)
    const left = row*pageWidth
    const right = left+pageWidth
    while (index>left && open(index-1)) index--
    let above=false, below=false
    while (index<right && open(index)) {
      pixels[index]=next
      const up = row>0 && open(index-pageWidth)
      const down = row<pageHeight-1 && open(index+pageWidth)
      if (up && !above) stack.push(index-pageWidth)
      if (down && !below) stack.push(index+pageWidth)
      above=up
      below=down
      index++
    }
  }
  page.paint.putImageData(image,0,0)
}

function pointOnPaper(event) {
  const rect = art.getBoundingClientRect()
  return {
    x:Math.max(0,Math.min(pageWidth-1,Math.floor((event.clientX-rect.left)*pageWidth/rect.width))),
    y:Math.max(0,Math.min(pageHeight-1,Math.floor((event.clientY-rect.top)*pageHeight/rect.height)))
  }
}
function drawLine(from,to) {
  const ctx=page.paint
  ctx.globalCompositeOperation=tool==='erase'?'destination-out':'source-over'
  ctx.strokeStyle=color
  ctx.lineCap='round'
  ctx.lineJoin='round'
  ctx.lineWidth=[10,27,54][size]*(tool==='erase'?1.6:1)
  ctx.beginPath()
  ctx.moveTo(from.x,from.y)
  ctx.lineTo(to.x+.01,to.y+.01)
  ctx.stroke()
  displayPage()
}
art.addEventListener('pointerdown',event=>{
  if (!event.isPrimary || event.button!==0 || !page.paint) return
  const point=pointOnPaper(event)
  remember()
  if (tool==='fill') {
    fillArea(point.x,point.y)
    displayPage()
    return
  }
  if (event.isTrusted) art.setPointerCapture(event.pointerId)
  stroke={id:event.pointerId,point}
  drawLine(point,point)
})
art.addEventListener('pointermove',event=>{
  if (stroke?.id!==event.pointerId) return
  const point=pointOnPaper(event)
  drawLine(stroke.point,point)
  stroke.point=point
})
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  art.addEventListener(type,event=>{if (event.pointerId===stroke?.id) stroke=null})
}
document.addEventListener('keydown',event=>{
  if (event.key!=='Escape') return
  if (!get('studio').hidden) returnHome('studio')
  if (!get('wardrobe').hidden) returnHome('wardrobe')
})
