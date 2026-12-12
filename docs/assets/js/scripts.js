// utility
function elementInViewport (element) { //check element is in viewport
	var rect = element.getBoundingClientRect();
	return (
		rect.bottom >= 0
		&& rect.right >= 0
		&& rect.top <= (window.innerHeight || document.documentElement.clientHeight)
		&& rect.left <= (window.innerWidth || document.documentElement.clientWidth)
	)
}

// Seeded picsum URLs: deterministic image per element, and the probe preload
// and the final <img> request share one cacheable URL.
function makeSRC(element,seed,size){
	element.setAttribute('data-src','https://picsum.photos/seed/'+seed+'/'+size+'.jpg');
}

//generate a random image from http://dummy-image-generator.com/

var fill = document.querySelector('.fill'),
	sizeSmall = '900/410',
	avgSize = '980/800';

makeSRC(fill,'dll-cover','3840/2160');

var testCols1 = document.getElementsByClassName('testCol1')[0], 
		itms1 = testCols1.getElementsByTagName('IMG');

for ( var i=0, itl=itms1.length; i<itl; i++ ){
	makeSRC(itms1[i],'dll-col1-'+i,sizeSmall);
}

var testCols2 = document.getElementsByClassName('testCol2')[0], 
		itms2 = testCols2.getElementsByTagName('IMG');
makeSRC(testCols2,'dll-col2-bg',avgSize);
for ( var i=0, itl=itms2.length; i<itl; i++ ){
	makeSRC(itms2[i],'dll-col2-'+i,sizeSmall);
}

var testCols3 = document.getElementsByClassName('testCol3')[0];
makeSRC(testCols3,'dll-col3-bg',avgSize);

//some DLL demo
var loader = document.getElementsByClassName('page-loader')[0], 
		loaderImg = loader.getElementsByTagName('IMG')[0];

function pageLoadFinished() {
	setTimeout(function() {
		KUTE.fromTo(loaderImg, { opacity:1 }, { opacity:0}, { duration: 1500, easing: 'linear'}).start();
		loader.getElementsByTagName('P')[0].innerHTML = 'Done, now other examples..'
	}, 500);
	setTimeout(function() {
		//play some KUTE tweens
		KUTE.fromTo(loader,{ translate: [0,0], opacity:1 }, { translate: [0,-1000], opacity:0}, { duration: 700, easing: 'easingCircularIn' }).start();
		KUTE.fromTo('.site-wrapper', { translate: [0,550], opacity: 0 }, { translate: [0,0], opacity: 1 }, { delay: 700, duration: 1200, easing: 'easingCircularInOut' }).start()

		KUTE.fromTo('.cover', { opacity: 0 }, { opacity: 1 }, { delay: 2000, duration: 2000, easing: 'easingCircularIn' }).start()
		KUTE.fromTo('.navbar-wrapper', { opacity: 0 }, { opacity: 1 }, { delay: 4000, duration: 2000, easing: 'linear' }).start()
	}, 3000)
}
DLL('.cover',pageLoadFinished);

// /////click
var btn = document.querySelector('.btn');
function finished(){
	btn.innerHTML = 'All right!';		
}
function callback(){
	testCols1.classList.add('loaded');
	var itms = testCols1.getElementsByTagName('IMG'), il = itms.length;
	for ( var i = 0; i<il; i++ ) {
		var dl = 350*i;
		var fn = i===(il-1) ? finished : '';
		KUTE.fromTo(itms[i], 
			{ opacity: 0 },
			{ opacity: 1 },
			{ delay: dl, duration: 700, easing: 'easingCubicOut', onComplete: fn }).start();	
	}
	btn.innerHTML = 'Animating...';
}
function clickExample(e){
	e.preventDefault();
	if ( !testCols1.classList.contains('loaded') ){
		btn.innerHTML = 'Loading..';
		DLL(testCols1, callback);
	}
}
btn.addEventListener('click', clickExample, false);


// /////scroll
window.addEventListener('scroll', scrollExample, false);

function imgCallback(){
		
	if ( !testCols2.classList.contains('loaded') ){
		testCols2.classList.add('loaded');
		var itms = testCols2.getElementsByTagName('IMG'), il = itms.length;
		KUTE.fromTo(testCols2,
			{ opacity: 0 },
			{ opacity: 1 },
			{ delay: 500, duration: 2000 }).start();

		for ( var i = 0; i<il; i++ ) {
			KUTE.fromTo(itms[i],
				{ scale: 1.2, opacity: 0 },
				{ scale: 1, opacity: 1 },
				{ delay: (250*i + 2500), duration: 500, easing: 'easingBackOut' }).start();	
		}
	}
}

function videoCallback(){
		
	if ( !testCols3.classList.contains('loaded') ){
		testCols3.classList.add('loaded');

		KUTE.fromTo(testCols3,
			{ opacity: 0 },
			{ opacity: 1 },
			{ delay: 500, duration: 2000 }).start();

		var itms = testCols3.getElementsByTagName('VIDEO'), il = itms.length;
		for ( var i = 0; i<il; i++ ) {
			KUTE.fromTo(itms[i],
				{ opacity: 0 },
				{ opacity: 1 },
				{ delay: (250*i + 2500), duration: 500, easing: 'easingBackOut' }).start();	
		}
	}
}

function scrollExample(){
	if ( elementInViewport(testCols2) ){
		DLL(testCols2, imgCallback);
	}

	// VIDEO	
	if ( elementInViewport(testCols3) ){
		DLL(testCols3, videoCallback);
	}
}
