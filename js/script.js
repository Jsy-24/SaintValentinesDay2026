/* ========== State Management ========== */
const state = {
  isOpen: false,
  noClicks: 0,
  noDisabled: false,
  modalLocked: false,
  yesClicked: false,
};

/* ========== DOM Selectors ========== */
const scene = document.getElementById("scene");
const envelope = document.getElementById("envelope");
const openYes = document.getElementById("openYes");
const openAlso = document.getElementById("openAlso");
const letterYes = document.getElementById("letterYes");
const letterNo = document.getElementById("letterNo");
const letterGif = document.getElementById("letterGif");

const modal = document.getElementById("modal");
const modalGif = document.getElementById("modalGif");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const modalAction = document.getElementById("modalAction");
const yesAudio = document.getElementById("yesAudio");

/* ========== GIF Sources ========== */
const gifs = {
  letter: "assets/imgs/dudu-bubu-dudu-love.png",
  yes: "assets/imgs/dudu-love-you.gif",
  no1: "assets/imgs/dudu-crying.gif",
  no2: "assets/imgs/dudu-dudu-angry.gif",
  no3: "assets/imgs/bubu-nonono.gif",
  noAfterYes: "assets/imgs/dudu-pew-dudu-gun.gif",
};

function initGifs() {
  letterGif.src = gifs.letter;
  modalGif.src = gifs.yes;
}

function playYesAudio() {
  if (!yesAudio) return;
  try {
    yesAudio.currentTime = 1;
  } catch (error) {
    // Ignore seek errors if metadata is not ready yet.
  }
  const playPromise = yesAudio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

function stopYesAudio() {
  if (!yesAudio) return;
  yesAudio.pause();
  try {
    yesAudio.currentTime = 0;
  } catch (error) {
    // Ignore seek errors if metadata is not ready yet.
  }
}

function goHome() {
  window.location.href = "index.html";
}

let sparkleTimer;

function triggerSparkle() {
  if (!letterYes) return;
  letterYes.classList.remove("is-sparkling");
  void letterYes.offsetWidth;
  letterYes.classList.add("is-sparkling");
  if (sparkleTimer) {
    clearTimeout(sparkleTimer);
  }
  sparkleTimer = window.setTimeout(() => {
    letterYes.classList.remove("is-sparkling");
  }, 1200);
}

/* ========== Envelope Control ========== */
function openEnvelope() {
  if (state.isOpen) return;
  state.isOpen = true;
  envelope.classList.add("is-open");
  scene.classList.add("is-open");
  applyNoDisabledState();
}

/* ========== No Button Control ========== */
function disableNoButton() {
  state.noDisabled = true;
  letterNo.classList.add("is-disabled");
  letterNo.setAttribute("aria-disabled", "true");
  letterNo.setAttribute("tabindex", "-1");
}

function applyNoDisabledState() {
  if (state.noDisabled) {
    letterNo.classList.add("is-disabled");
    letterNo.setAttribute("aria-disabled", "true");
    letterNo.setAttribute("tabindex", "-1");
  } else {
    letterNo.classList.remove("is-disabled");
    letterNo.removeAttribute("aria-disabled");
    letterNo.removeAttribute("tabindex");
  }
}

function triggerNoShake() {
  if (!letterNo) return;
  letterNo.classList.remove("is-shaking");
  // Force reflow so the animation can restart.
  void letterNo.offsetWidth;
  letterNo.classList.add("is-shaking");
}

/* ========== Modal System ========== */
function openModal({ gif, title, message = "", actionText, actionDisabled = false, lock = false, onAction }) {
  state.modalLocked = lock;
  modalGif.src = gif;
  modalTitle.textContent = title;
  modalMessage.textContent = message;
  modalAction.textContent = actionText;
  modalAction.disabled = actionDisabled;
  modalAction.classList.toggle("is-disabled", actionDisabled);
  modalAction.onclick = null;

  if (!actionDisabled && typeof onAction === "function") {
    modalAction.onclick = () => onAction();
  }

  modal.classList.toggle("is-locked", lock);
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeModal() {
  if (state.modalLocked) return;
  modal.classList.remove("show");
  modal.classList.remove("is-locked");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

/* ========== Button Handlers ========== */
openYes.addEventListener("click", openEnvelope);
openAlso.addEventListener("click", openEnvelope);

letterYes.addEventListener("click", () => {
  if (!state.noDisabled) {
    state.yesClicked = true;
  }
  playYesAudio();
  openModal({
    gif: gifs.yes,
    title: "Yay!",
    message: "I can't wait to spend Valentine's Day with you.",
    actionText: "Close",
    onAction: () => {
      stopYesAudio();
      closeModal();
    },
  });
});

letterYes.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  triggerSparkle();
});

letterNo.addEventListener("click", () => {
  if (state.noDisabled) {
    triggerNoShake();
    return;
  }

  if (!state.noDisabled && state.yesClicked) {
    disableNoButton();
    openModal({
      gif: gifs.noAfterYes,
      title: "You can't go back. You already said yes",
      actionText: "Back to letter",
      onAction: closeModal,
    });
    return;
  }

  state.noClicks += 1;

  if (state.noClicks === 1) {
    openModal({
      gif: gifs.no1,
      title: "Are you sure?",
      actionText: "No, I clicked by mistake.",
      onAction: closeModal,
    });
    return;
  }

  if (state.noClicks === 2) {
    openModal({
      gif: gifs.no2,
      title: "I SAID, ARE YOU SURE?!",
      actionText: "No, I clicked by mistake.",
      onAction: closeModal,
    });
    return;
  }

  disableNoButton();
  openModal({
    gif: gifs.no3,
    title: "Warning: error",
    actionText: "Go back to homepage",
    onAction: closeModal,
  });
});

letterNo.addEventListener("pointerdown", (event) => {
  if (!state.noDisabled) return;
  if (event.pointerType === "mouse") return;
  triggerNoShake();
  event.preventDefault();
});

letterNo.addEventListener("animationend", (event) => {
  if (event.animationName === "shake") {
    letterNo.classList.remove("is-shaking");
  }
});

/* ========== Modal Close Triggers ========== */
modal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close]")) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("show")) {
    closeModal();
  }
});

initGifs();
