// These outlines are also the boundaries used by the paint bucket.
function stencilPen(ctx) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 7
  ctx.strokeStyle = '#18233d'
  ctx.fillStyle = '#18233d'
  const line = path => ctx.stroke(new Path2D(path))
  const oval = (x,y,rx,ry,solid=false) => {
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    if (solid) ctx.fill()
    else ctx.stroke()
  }
  return {line,oval}
}

function stencilSnowflake(ctx,x,y,r) {
  ctx.save()
  ctx.translate(x,y)
  ctx.lineWidth = 6
  for (let i=0;i<6;i++) {
    ctx.rotate(Math.PI/3)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.lineTo(0,-r)
    ctx.moveTo(-r*.26,-r*.76)
    ctx.lineTo(0,-r*.51)
    ctx.lineTo(r*.26,-r*.76)
    ctx.stroke()
  }
  ctx.restore()
}

function elsaStencil(ctx) {
  const {line,oval} = stencilPen(ctx)
  // Cape, skirt, bodice and sleeves
  line('M650 285 Q765 555 1007 723 Q867 751 736 716')
  line('M530 403 Q458 496 400 717 Q440 747 489 729 Q535 770 598 746 Q679 779 744 727 Q687 513 615 403Z')
  line('M532 407 Q555 426 615 403 M533 399 Q495 343 504 290 Q535 271 574 277 Q631 273 651 290 Q665 333 615 403')
  line('M505 296 Q481 301 445 331 L366 301 Q347 302 344 324 Q394 365 442 378 Q461 385 509 349')
  line('M366 301 Q341 277 322 279 Q298 288 277 268 Q264 276 277 293 Q302 322 344 324 M367 306 L347 326')
  line('M651 290 Q681 318 685 401 L708 469 Q699 488 674 484 L641 404 L630 377')
  line('M674 484 Q677 511 692 526 Q710 534 712 509 L708 469 M678 480 L704 469')
  line('M517 302 Q555 333 627 301 M526 381 Q561 397 626 374')
  line('M532 410 Q523 557 489 729 M609 407 Q656 591 598 746')
  line('M411 685 Q451 703 492 692 Q539 727 603 707 Q670 739 733 693')
  line('M549 508 L572 470 L594 508 L572 548Z M545 607 L572 563 L600 607 L572 651Z')
  // Face and hair
  line('M531 243 L530 277 Q564 309 599 278 L600 242')
  line('M485 133 Q483 224 542 250 Q566 264 599 244 Q650 216 647 137 Q630 94 593 94 Q543 125 485 133Z')
  line('M490 177 Q459 175 457 143 Q453 89 502 63 Q538 16 614 48 Q656 54 671 99 Q697 141 650 191 L632 211')
  line('M486 133 Q471 110 513 81 Q536 61 584 65 Q548 80 530 109 M594 95 Q635 79 656 121 M602 91 Q545 115 504 127')
  line('M632 211 Q661 214 661 240 Q700 262 671 291 Q692 321 659 340 Q670 363 637 377 Q643 399 607 407')
  line('M621 228 Q605 256 629 272 Q601 295 626 315 Q606 332 623 350 Q588 372 607 407 M629 272 Q650 269 661 240 M626 315 Q656 310 671 291 M623 350 Q640 346 659 340 M605 394 L627 391')
  line('M508 143 Q526 129 545 141 M590 140 Q608 125 626 141')
  for (const x of [526,607]) {
    oval(x,169,21,17)
    oval(x,170,10,12,true)
    ctx.save()
    ctx.fillStyle='white'
    oval(x-3,165,3.5,3.5,true)
    ctx.restore()
  }
  line('M560 193 Q550 199 566 201 M540 215 Q564 225 589 211 Q567 244 540 215Z')
  line('M516 66 L500 22 L539 44 L565 16 L598 42 L628 20 L618 63 Q564 50 516 66Z')
  stencilSnowflake(ctx,304,163,67)
  stencilSnowflake(ctx,831,273,54)
  stencilSnowflake(ctx,899,447,37)
  stencilSnowflake(ctx,265,546,49)
}

function olafStencil(ctx) {
  const {line,oval} = stencilPen(ctx)
  line('M568 117 Q570 57 530 33 M580 112 Q600 63 573 24 M594 116 Q620 53 654 60 M531 34 L514 43 M654 60 L679 80')
  line('M520 119 Q572 93 623 120 Q690 156 699 249 Q714 339 636 392 Q610 412 568 414 Q515 414 480 371 Q420 299 452 210 Q465 150 520 119Z')
  line('M486 175 Q509 147 543 161 M590 160 Q626 146 649 179')
  for (const x of [520,615]) {
    oval(x,202,34,36)
    oval(x+6,205,14,18,true)
    ctx.save()
    ctx.fillStyle='white'
    oval(x+3,198,5,5,true)
    ctx.restore()
  }
  line('M542 248 Q542 217 586 226 Q648 238 764 275 Q749 294 579 288 Q540 285 542 248Z')
  line('M596 236 L583 260 M652 252 L640 269')
  line('M482 286 Q530 326 581 318 Q646 316 679 285 Q643 382 573 380 Q513 376 482 286Z')
  line('M552 319 L551 343 Q577 355 598 342 L598 317 M531 358 Q570 340 622 361')
  line('M513 398 Q462 425 482 483 Q501 542 570 540 Q652 547 679 485 Q707 414 638 392')
  line('M505 518 Q422 565 448 653 Q479 725 571 728 Q686 736 715 640 Q740 563 652 522')
  line('M496 708 Q441 732 457 766 Q492 792 558 766 L559 728 M602 727 L602 761 Q674 793 710 763 Q723 735 671 711')
  line('M481 450 L387 399 L330 340 L329 303 L318 302 L308 328 L276 303 L269 313 L296 340 L260 352 L264 364 L308 355 L365 421 L480 478Z')
  line('M687 451 L771 402 L842 349 L843 303 L855 303 L868 332 L893 304 L905 313 L881 347 L918 348 L918 360 L865 369 L791 426 L679 482Z')
  for (const [x,y] of [[569,473],[571,590],[572,655]]) oval(x,y,20,21)
  stencilSnowflake(ctx,277,161,54)
  stencilSnowflake(ctx,917,155,64)
  stencilSnowflake(ctx,287,594,48)
  stencilSnowflake(ctx,899,615,44)
}
