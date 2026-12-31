/* Things to tap at the campfire. The dogs perk up and say their names; the marshmallow
   toasts one step a tap, catches fire on the last, and the next tap gives a fresh one. */
(function () {
  var say = document.getElementById('camp-say');

  [].forEach.call(document.querySelectorAll('.camp-props .dog'), function (dog) {
    var timer;
    dog.addEventListener('click', function () {
      dog.classList.remove('hop');
      void dog.offsetWidth; /* restart the hop on a quick second tap */
      dog.classList.add('hop', 'said');
      clearTimeout(timer);
      timer = setTimeout(function () { dog.classList.remove('hop', 'said'); }, 2000);
    });
  });

  var mallow = document.querySelector('.camp-props .mallow');
  if (!mallow) return;
  var words = ['A fresh marshmallow', 'Golden', 'Toasted', 'Charred', 'On fire. Tap for a new one'];
  /* Once, when the marshmallow comes into view: a small wiggle and a "tap to toast" tag for a few seconds */
  var hinted = false, tipTimer;
  function endHint() { mallow.classList.remove('hint'); }
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      if (hinted || !entries[entries.length - 1].isIntersecting) return;
      hinted = true; seen.disconnect();
      setTimeout(function () { mallow.classList.add('hint'); tipTimer = setTimeout(endHint, 5000); }, 700);
    }, { threshold: .9 });
    seen.observe(mallow);
  }
  mallow.addEventListener('click', function () {
    hinted = true; clearTimeout(tipTimer); endHint();
    var step = (parseInt(mallow.getAttribute('data-step'), 10) + 1) % words.length;
    mallow.setAttribute('data-step', step);
    if (say) say.textContent = words[step];
  });
})();
