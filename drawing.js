const art = get('art')
const pageContext = art.getContext('2d')
const pageWidth = art.width
const pageHeight = art.height
const sheets = [
  {name:'Bruni',src:'assets/bruni-page.png'},
  {name:'Elsa',stencil:elsaStencil,thumb:'assets/standing.webp'},
  {name:'Olaf',stencil:olafStencil,thumb:'assets/olaf.png'},
  {name:'Palace',src:'assets/palace-page.png'},
  {name:'Blank'}
]
const colors = [
  ['Pink','#ff62ad'],['Red','#e93847'],['Orange','#ff8b32'],['Yellow','#ffdb38'],
  ['Green','#37b75e'],['Mint','#30d4bf'],['Sky','#50c7ff'],['Blue','#3156db'],
  ['Purple','#8848e5'],['Brown','#94552f'],['Black','#202039'],['White','#ffffff']
]
const backgrounds = [
  ['White',''],['Snow','snow.png'],['Northern Lights','lights.png'],
  ['Forest','forest.jpg'],['Meadow','meadow.png'],['Sea','sea.png']
]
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
  if (id === 'studio') toggleScenes(false)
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
  if (!sheet.image && !sheet.stencil) return
  const ctx = sheet.ink
  if (sheet.stencil) {
    sheet.stencil(ctx)
  } else {
    const image = sheet.image
    const scale = Math.min(pageWidth*.93/image.naturalWidth,pageHeight*.94/image.naturalHeight)
    const width = image.naturalWidth*scale
    const height = image.naturalHeight*scale
    ctx.drawImage(image,(pageWidth-width)/2,(pageHeight-height)/2,width,height)
    const pixels = ctx.getImageData(0,0,pageWidth,pageHeight)
    const rgba = pixels.data
    for (let i=0;i<rgba.length;i+=4) {
      const shade = (rgba[i]+rgba[i+1]+rgba[i+2])/3
      rgba[i+3] = Math.max(0,245-shade)*rgba[i+3]/245
      rgba[i]=23
      rgba[i+1]=29
      rgba[i+2]=53
    }
    ctx.putImageData(pixels,0,0)
  }
  sheet.inkPixels = ctx.getImageData(0,0,pageWidth,pageHeight).data
}

function makePaperMask(sheet) {
  const mask = newLayer()
  mask.fillStyle = 'white'
  mask.fillRect(0,0,pageWidth,pageHeight)
  const image = mask.getImageData(0,0,pageWidth,pageHeight)
  const pixels = new Uint32Array(image.data.buffer)
  // Remove the white paper only outside the enclosed shapes.
  flood(pixels,0,0,sheet.inkPixels)
  mask.putImageData(image,0,0)
  sheet.mask = mask.canvas
}
function displayPage() {
  pageContext.clearRect(0,0,pageWidth,pageHeight)
  if (page.scene && page.mask) pageContext.drawImage(page.mask,0,0)
  pageContext.drawImage(page.paint.canvas,0,0)
  if (page.inkPixels) {
    pageContext.globalAlpha = trace ? .23 : 1
    pageContext.drawImage(page.ink.canvas,0,0)
    pageContext.globalAlpha = 1
  }
  get('undo').disabled = !page.history.length
}
function updateBackground() {
  const scene = backgrounds[page.scene][1]
  if (scene && page.inkPixels && !page.mask) makePaperMask(page)
  for (const button of get('scenes').children) button.setAttribute('aria-pressed',Number(button.dataset.index)===page.scene)
  displayPage()
  art.style.backgroundImage = scene ? 'url(assets/'+scene+')' : 'none'
}
function choosePage(sheet) {
  if (sheet.image && !sheet.image.naturalWidth) return
  toggleScenes(false)
  stroke = null
  page = sheet
  preparePage(sheet)
  sheets.forEach(item=>item.button.setAttribute('aria-pressed',item===sheet))
  get('guide').disabled = !page.inkPixels
  trace = false
  get('guide').setAttribute('aria-pressed',false)
  chooseTool(page.inkPixels?'fill':'brush')
  updateBackground()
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
  if (sheet.thumb) {
    const thumb = new Image()
    thumb.src = sheet.thumb
    thumb.alt = ''
    button.append(thumb)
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
function toggleScenes(open) {
  get('scenes').hidden = !open
  get('scene').setAttribute('aria-expanded',open)
}
get('scene').onclick = () => toggleScenes(get('scenes').hidden)
backgrounds.forEach(([label,file],index)=>{
  const button=document.createElement('button')
  button.dataset.index=index
  const sample=document.createElement('span')
  if (file) sample.style.backgroundImage='url(assets/'+file+')'
  button.append(sample,label)
  button.onclick = () => {
    page.scene=index
    updateBackground()
    toggleScenes(false)
  }
  get('scenes').append(button)
})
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
  const rgb = parseInt(color.slice(1),16)
  const next = (0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>16))>>>0
  flood(pixels,start,next,page.inkPixels)
  page.paint.putImageData(image,0,0)
}
function flood(pixels,start,next,ink) {
  const previous = pixels[start]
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
  toggleScenes(false)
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
  if (!get('scenes').hidden) return toggleScenes(false)
  if (!get('studio').hidden) returnHome('studio')
  if (!get('wardrobe').hidden) returnHome('wardrobe')
})
