/**
 * Executed first (import order): tells the inline head script that the bundle
 * is alive, so its 2.6 s failsafe does not un-hide the page over the loader.
 */
document.documentElement.setAttribute('data-js-ready', '1');

export {};
