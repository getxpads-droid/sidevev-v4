/* Sidevev v4: dims the background photo once the hero is scrolled past. */
(function () {
  var hero = document.getElementById('top'), root = document.documentElement;
  if (!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { root.classList.toggle('past-hero', !es[0].isIntersecting); }, { rootMargin: '-35% 0px 0px 0px' }).observe(hero);
})();
