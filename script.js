(() => {
  const PHOTO_DIR = "assets/intro/";
  const PHOTO_FILES = [
    "01.jpeg",
    "02.jpeg",
    "03.jpeg",
    "04.jpeg",
    "05.jpeg",
    "06.jpeg",
    "07.jpeg",
    "08.jpeg",
    "09.jpeg",
    "10.jpeg",
    "11.jpeg",
    "12.jpeg",
    "13.jpeg",
    "14.jpeg",
    "15.jpeg",
    "16.jpeg",
    "17.jpeg",
    "18.jpeg",
    "19.jpeg",
  ];

  const FLASH_MS = 150;
  const FINALE_HOLD_MS = 2400;

  const intro = document.getElementById("intro");
  const flash = document.getElementById("intro-flash");
  const finale = document.getElementById("intro-finale");
  const skipBtn = document.getElementById("intro-skip");
  const site = document.getElementById("site");

  if (!intro || !flash || !finale || !skipBtn || !site) return;

  let cancelled = false;
  let timers = [];

  const wait = (ms) =>
    new Promise((resolve) => {
      const id = setTimeout(resolve, ms);
      timers.push(id);
    });

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const preload = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  async function resolvePhotos() {
    const listed = await Promise.all(
      PHOTO_FILES.map((name) => preload(`${PHOTO_DIR}${name}`))
    );
    return listed.filter(Boolean);
  }

  async function runFlash(photos) {
    if (!photos.length) return;

    for (let i = 0; i < photos.length; i += 1) {
      if (cancelled) return;
      flash.style.backgroundImage = `url("${photos[i]}")`;
      flash.classList.remove("is-on", "is-punch");
      void flash.offsetWidth;
      flash.classList.add("is-on", "is-punch");
      await wait(FLASH_MS);
    }

    flash.classList.remove("is-punch");
    await wait(120);
    flash.classList.remove("is-on");
  }

  function finishIntro() {
    cancelled = true;
    clearTimers();
    flash.classList.remove("is-on", "is-punch");
    finale.classList.add("is-show");
    intro.classList.add("is-done");
    site.hidden = false;
    document.body.classList.remove("intro-lock");
    intro.setAttribute("aria-hidden", "true");

    setTimeout(() => {
      intro.remove();
    }, 750);
  }

  async function playFinaleThenEnter() {
    if (cancelled) return;
    finale.classList.add("is-show");
    await wait(FINALE_HOLD_MS);
    if (cancelled) return;
    finishIntro();
  }

  async function start() {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      finale.classList.add("is-show");
      await wait(900);
      finishIntro();
      return;
    }

    const photos = await resolvePhotos();
    await runFlash(photos);
    await playFinaleThenEnter();
  }

  skipBtn.addEventListener("click", () => {
    finishIntro();
  });

  start();
})();
