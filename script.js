"use strict";

const META_PIXEL_ID = "1911468536539823";
const META_PIXEL_SCRIPT = "https://connect.facebook.net/en_US/fbevents.js";
const CLAIM_REDIRECT_DELAY_MS = 500;

function loadMetaPixel() {
  if (typeof window.fbq === "function") {
    return window.fbq;
  }

  // Queue calls while Meta's script loads asynchronously.
  function fbq() {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  }

  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = window._fbq || fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = META_PIXEL_SCRIPT;
  document.head.appendChild(script);

  return fbq;
}

const track = loadMetaPixel();
track("init", META_PIXEL_ID);
track("trackSingle", META_PIXEL_ID, "PageView");

const claim = document.getElementById("claim");
let redirecting = false;

// Enable standard link behavior after returning via the browser's back button.
window.addEventListener("pageshow", () => {
  redirecting = false;
});

claim.addEventListener("click", (event) => {
  if (event.defaultPrevented) {
    return;
  }

  if (redirecting) {
    event.preventDefault();
    return;
  }

  try {
    track("trackSingle", META_PIXEL_ID, "Lead");
  } finally {
    // Modified clicks keep native browser behavior.
    const opensSeparately = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!opensSeparately) {
      event.preventDefault();
      redirecting = true;
      // Give the browser a moment to dispatch the event before leaving.
      window.setTimeout(() => window.location.assign(claim.href), CLAIM_REDIRECT_DELAY_MS);
    }
  }
});
