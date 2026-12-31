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
  mallow.addEventListener('click', function () {
    var step = (parseInt(mallow.getAttribute('data-step'), 10) + 1) % words.length;
    mallow.setAttribute('data-step', step);
    if (say) say.textContent = words[step];
  });
})();
