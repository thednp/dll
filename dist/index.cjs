let _thednp_shorty = require("@thednp/shorty");
// src/dataSRC.ts
/** Global namespace for the `data-src` attribute. */
const dataSRC = "data-src";
// src/utils.ts
const isVideo = (target) => (0, _thednp_shorty.isHTMLElement)(target) && target.tagName === "VIDEO";
const isSource = (target) => (0, _thednp_shorty.isHTMLElement)(target) && target.tagName === "SOURCE";
const isImage = (target) => (0, _thednp_shorty.isHTMLElement)(target) && target.tagName === "IMG";
// src/loadMedia.ts
/**
* Load media for single target.
*
* @param mediaElement
* @param imageCallback callback function
*/
const loadMedia = (mediaElement, imageCallback) => {
	const isSOURCE = isSource(mediaElement);
	const loadEv = isSOURCE ? _thednp_shorty.loadstartEvent : _thednp_shorty.loadEvent;
	const newVideo = isSOURCE ? (0, _thednp_shorty.createElement)("VIDEO") : null;
	const mediaObject = (0, _thednp_shorty.createElement)(isSOURCE ? "SOURCE" : "IMG");
	const loadTarget = isSOURCE ? newVideo : mediaObject;
	const src = (0, _thednp_shorty.getAttribute)(mediaElement, dataSRC);
	if (!loadTarget || !src) return;
	const loadWrapper = () => {
		if (isImage(mediaElement) || isSource(mediaElement)) {
			mediaElement.src = src;
			if (isSource(mediaElement)) {
				if (isVideo(mediaElement.parentElement)) mediaElement.parentElement.load();
			}
		} else (0, _thednp_shorty.setElementStyle)(mediaElement, { backgroundImage: `url("${src}")` });
		(0, _thednp_shorty.removeAttribute)(mediaElement, dataSRC);
		if ((0, _thednp_shorty.isFunction)(imageCallback)) imageCallback();
		(0, _thednp_shorty.off)(loadTarget, loadEv, loadWrapper);
	};
	(0, _thednp_shorty.on)(loadTarget, loadEv, loadWrapper);
	if (isImage(mediaObject) || isSource(mediaObject)) {
		mediaObject.src = src;
		if (newVideo) newVideo.append(mediaObject);
	}
};
// src/getMediaElements.ts
/**
* Returns an `Array` with all `<img>`, `<video>` or HTMLElement
* with `data-src` attribute.
*
* @param source
*/
const getMediaElements = (source) => {
	const matched = (0, _thednp_shorty.querySelectorAll)(`[${dataSRC}]`, source);
	const matchedSelectors = matched && matched.length > 0 ? matched : null;
	const elementSRC = source && (0, _thednp_shorty.getAttribute)(source, "data-src");
	if (elementSRC && !matchedSelectors) return [source];
	if (!elementSRC && matchedSelectors) return [...matchedSelectors];
	if (elementSRC && matchedSelectors) return [source, ...matchedSelectors];
	if (!elementSRC && !matchedSelectors) return [...(0, _thednp_shorty.querySelectorAll)(`[${dataSRC}]`)];
	return null;
};
// src/index.ts
/**
* Lazy load one or more items with `data-src` attribute.
* * target can be  `<img>` | `<video>` | `Element`
* * or any `Element` that contains the above elements
* * or `Element` that has the `data-src` attribute
*
* @param target target
* @param callback
*/
const DLL = (target, callback) => {
	const element = (0, _thednp_shorty.querySelector)(target);
	if (!element) return;
	const callbackFn = (0, _thednp_shorty.isFunction)(callback) ? callback : null;
	const mediaTargets = getMediaElements(element);
	if (mediaTargets && mediaTargets.length) mediaTargets.forEach((x, i) => {
		if (i === mediaTargets.length - 1 && callbackFn) loadMedia(x, callbackFn);
		else loadMedia(x);
	});
};
module.exports = DLL;

//# sourceMappingURL=index.cjs.map