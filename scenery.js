(() => {
  const scenery = document.querySelector('.scenery');
  const video = scenery.querySelector('video');
  // Keep the winter animation paired with the first-paint poster in index.html.
  const backgrounds = {
    winter: video.getAttribute('poster').replace(/\.webp$/, ''),
    summer: 'media/oeschinensee-summer-10'
  };
  const pause = document.querySelector('.motion-toggle');
  const seasons = document.querySelector('.seasons');
  const buttons = seasons.querySelectorAll('button');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let season;
  let visible = false;
  let paused = reduce.matches;
  let videoFailed = false;

  function sync() {
    scenery.toggleAttribute('data-paused', paused);
    pause.hidden = videoFailed;
    pause.title = paused ? 'Play animation' : 'Pause animation';
    pause.setAttribute('aria-label', pause.title);
    pause.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');

    if (!visible || document.hidden || paused || videoFailed) {
      video.pause();
      return;
    }

    // Keep the poster until the background should actually play.
    if (!video.src) video.src = backgrounds[season] + '.mp4';
    video.muted = true;
    video.play().catch(error => {
      if (error.name === 'AbortError') return;
      paused = true;
      sync();
    });
  }

  function selectSeason(next) {
    if (next === season) return;
    season = next;
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.season === season);
    });
    videoFailed = false;
    scenery.dataset.season = season;
    video.poster = backgrounds[season] + '.webp';
    // Reset to the new poster even when playback is paused or offscreen.
    if (video.src) {
      video.removeAttribute('src');
      video.load();
    }
    sync();
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    selectSeason(button.dataset.season);
    try { localStorage.setItem('season', season); } catch {}
  }));
  // A direct seasonal link previews that background without changing the saved preference.
  let initial = new URLSearchParams(location.search).get('season');
  if (initial !== 'summer' && initial !== 'winter') {
    try { initial = localStorage.getItem('season'); } catch {}
  }
  selectSeason(initial === 'summer' ? 'summer' : 'winter');
  seasons.hidden = false;

  video.addEventListener('error', () => {
    videoFailed = true;
    video.removeAttribute('src');
    video.load();
    sync();
  });
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduce.addEventListener('change', () => { paused = reduce.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scenery);
})();
