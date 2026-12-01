/* ===== EDIT THIS BLOCK ONLY ===== */
const CONFIG = {
  bandName: "ORKESTAR BOBE DJOKIĆA",
  contactName: "Ime kontakt osobe",
  phone: "+381 00 000 0000",
  email: "email@example.com",
  // Google Calendar ID of the dedicated bookings calendar
  // (Calendar settings -> Integrate calendar -> Calendar ID). Leave "" until ready.
  calendarId: "",
  timezone: "Europe/Belgrade",
  // Google Drive gallery: folder must be shared as "Anyone with the link: Viewer".
  // Folder ID is the last part of the folder URL: drive.google.com/drive/folders/<FOLDER_ID>
  driveFolderId: "",
  // Google Cloud API key with the Drive API enabled, restricted to your site (see README). Leave "" until ready.
  driveApiKey: "",
  social: { facebook: "", instagram: "", youtube: "", tiktok: "" }
};
/* ================================= */

document.querySelectorAll("[data-band]").forEach(e => e.textContent = CONFIG.bandName);
document.title = CONFIG.bandName + " – Live music bend za svadbe i žurke";
document.querySelectorAll("[data-contact-name]").forEach(e => e.textContent = CONFIG.contactName);
document.querySelectorAll("[data-phone]").forEach(e => {
  e.textContent = CONFIG.phone;
  e.href = "tel:" + CONFIG.phone.replace(/[^+\d]/g, "");
});
document.querySelectorAll("[data-email]").forEach(e => {
  e.textContent = CONFIG.email;
  e.href = "mailto:" + CONFIG.email;
});
document.querySelectorAll("[data-social]").forEach(a => {
  const url = CONFIG.social[a.dataset.social];
  if (url) a.href = url; else a.parentElement.remove();
});
document.getElementById("year").textContent = new Date().getFullYear();

const cal = document.getElementById("calendar");
if (CONFIG.calendarId) {
  const src = "https://calendar.google.com/calendar/embed?" + new URLSearchParams({
    src: CONFIG.calendarId, ctz: CONFIG.timezone, mode: "MONTH", hl: "sr",
    showTitle: "0", showPrint: "0", showTabs: "0", showCalendars: "0", showTz: "0"
  });
  cal.innerHTML = '<iframe title="Kalendar zauzetih termina" loading="lazy"></iframe>';
  cal.firstChild.src = src;
} else {
  cal.textContent = "Kalendar još nije povezan. Dodajte calendarId u js/main.js.";
}


/* ---- Gallery from a public Google Drive folder ---- */
const gal = document.getElementById("gallery");
const lb = document.getElementById("lightbox");
const thumb = (id, w) => "https://drive.google.com/thumbnail?id=" + id + "&sz=w" + w;

const PAGE_SIZE = 12;
let pageToken = "", busy = false, finished = false, started = false, io = null;
const sentinel = document.createElement("div");
sentinel.style.height = "1px";
gal.after(sentinel);

function makeItem(f) {
  const label = f.name.replace(/\.[^.]+$/, "");
  const isVideo = f.mimeType.startsWith("video/");
  const isGif = f.mimeType === "image/gif";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "g-item" + (isVideo ? " is-video" : "");
  btn.setAttribute("aria-label", (isVideo ? "Pokreni video: " : "Uvećaj: ") + label);
  const img = document.createElement("img");
  img.loading = "lazy"; img.alt = label;
  // GIFs use the original file so they stay animated; other images use a resized thumbnail.
  img.src = isGif ? "https://lh3.googleusercontent.com/d/" + f.id : thumb(f.id, 600);
  btn.appendChild(img);
  btn.addEventListener("click", () => {
    if (isVideo) {
      // The video player is only created when clicked.
      const fr = document.createElement("iframe");
      fr.title = label; fr.allow = "autoplay; encrypted-media"; fr.allowFullscreen = true;
      fr.src = "https://drive.google.com/file/d/" + f.id + "/preview";
      btn.classList.remove("is-video"); btn.replaceChildren(fr);
    } else {
      lb.querySelector("img").src = isGif ? img.src : thumb(f.id, 1600);
      lb.querySelector("img").alt = label;
      lb.showModal();
    }
  }, { once: isVideo });
  return btn;
}

// Loads one page of PAGE_SIZE files. Called again each time the visitor scrolls near the bottom of the gallery.
async function loadPage() {
  if (busy || finished) return;
  busy = true;
  try {
    const params = new URLSearchParams({
      q: "'" + CONFIG.driveFolderId + "' in parents and trashed=false and (mimeType contains 'image/' or mimeType contains 'video/')",
      fields: "nextPageToken,files(id,name,mimeType)", orderBy: "createdTime desc",
      pageSize: String(PAGE_SIZE), key: CONFIG.driveApiKey
    });
    if (pageToken) params.set("pageToken", pageToken);
    const res = await fetch("https://www.googleapis.com/drive/v3/files?" + params);
    if (!res.ok) throw new Error("Drive API " + res.status);
    const data = await res.json();
    const files = data.files || [];
    if (!started) {
      gal.textContent = "";
      if (!files.length) { gal.textContent = "U folderu još nema slika ni klipova."; finished = true; }
      started = true;
    }
    files.forEach(f => gal.appendChild(makeItem(f)));
    pageToken = data.nextPageToken || "";
    if (!pageToken) finished = true;
  } catch (err) {
    gal.textContent = "Galerija trenutno nije dostupna. Proverite podešavanja deljenja i API ključ.";
    finished = true;
  }
  busy = false;
  if (finished) { if (io) io.disconnect(); sentinel.remove(); }
  else if (io) { io.unobserve(sentinel); io.observe(sentinel); } // re-check: is the end still in view?
}

if (!CONFIG.driveFolderId || !CONFIG.driveApiKey) {
  gal.textContent = "Galerija još nije povezana. Dodajte driveFolderId i driveApiKey u js/main.js.";
  sentinel.remove();
} else if ("IntersectionObserver" in window) {
  // Nothing is requested until the gallery is about to scroll into view.
  io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadPage(); }, { rootMargin: "0px 0px 500px 0px" });
  io.observe(sentinel);
} else {
  loadPage();
}
lb.addEventListener("click", e => { if (e.target !== lb.querySelector("img")) lb.close(); });

/* ---- YouTube carousel (links come from js/videos.js) ---- */
(function () {
  const root = document.getElementById("video-carousel");
  const ytId = u => {
    const m = String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/);
    return m ? m[1] : null;
  };
  const items = (typeof VIDEOS !== "undefined" ? VIDEOS : [])
    .map(v => typeof v === "string" ? { url: v } : v)
    .map(v => ({ id: ytId(v.url), title: v.title || "" }))
    .filter(v => v.id);
  if (!items.length) { root.textContent = "Dodajte YouTube linkove u js/videos.js."; return; }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduced ? "auto" : "smooth";
  const track = document.createElement("div");
  track.className = "car-track";
  root.textContent = "";
  root.appendChild(track);

  const stopAll = () => track.querySelectorAll(".car-slide.on").forEach(s => {
    s.replaceChildren(s._thumb); s.classList.remove("on");
  });
  items.forEach((v, i) => {
    const slide = document.createElement("div");
    slide.className = "car-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-label", (i + 1) + " / " + items.length);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "car-play";
    btn.setAttribute("aria-label", "Pokreni video" + (v.title ? ": " + v.title : " " + (i + 1)));
    const img = document.createElement("img");
    img.alt = "";
    btn.appendChild(img); // src is set later, only when the slide is close to view
    const cap = document.createElement("span"); cap.className = "car-cap"; cap.textContent = v.title; btn.appendChild(cap);
    v.cap = cap; v.btn = btn; v.img = img;
    slide._thumb = btn; slide._v = v;
    btn.addEventListener("click", () => {
      stopAll();
      const fr = document.createElement("iframe");
      fr.title = v.title || "Video " + (i + 1);
      fr.allow = "autoplay; encrypted-media; picture-in-picture"; fr.allowFullscreen = true;
      fr.src = "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0";
      slide.replaceChildren(fr); slide.classList.add("on");
    });
    slide.appendChild(btn);
    track.appendChild(slide);
  });
  // Thumbnails (and missing titles, via YouTube's public oEmbed endpoint) load only when a slide
  // is within about one slide of the visible area. A title typed in js/videos.js always wins.
  const loadSlide = v => {
    if (v.loaded) return;
    v.loaded = true;
    v.img.src = "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg";
    if (v.title) return;
    fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + v.id))
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => {
        if (!d.title) return;
        v.title = d.title; v.cap.textContent = d.title;
        v.btn.setAttribute("aria-label", "Pokreni video: " + d.title);
      })
      .catch(() => {});
  };
  if ("IntersectionObserver" in window) {
    const slideIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { loadSlide(e.target._v); slideIO.unobserve(e.target); }
    }), { root: track, rootMargin: "0px 700px" });
    track.querySelectorAll(".car-slide").forEach(s => slideIO.observe(s));
  } else {
    items.forEach(loadSlide);
  }

  if (items.length < 2) return;

  const step = () => track.firstChild.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 16);
  const next = () => track.scrollLeft + track.clientWidth >= track.scrollWidth - 4
    ? track.scrollTo({ left: 0, behavior }) : track.scrollBy({ left: step(), behavior });
  const prev = () => track.scrollLeft <= 4
    ? track.scrollTo({ left: track.scrollWidth, behavior }) : track.scrollBy({ left: -step(), behavior });

  const mk = (txt, label, fn) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = txt; b.setAttribute("aria-label", label);
    b.addEventListener("click", fn); return b;
  };
  let paused = reduced, hover = false;
  const toggle = mk(paused ? "▶" : "❚❚", paused ? "Pokreni automatsko listanje" : "Pauziraj automatsko listanje", () => {
    paused = !paused;
    toggle.textContent = paused ? "▶" : "❚❚";
    toggle.setAttribute("aria-label", paused ? "Pokreni automatsko listanje" : "Pauziraj automatsko listanje");
  });
  const controls = document.createElement("div");
  controls.className = "car-controls";
  controls.append(mk("‹", "Prethodni video", prev), toggle, mk("›", "Sledeći video", next));
  root.appendChild(controls);

  root.addEventListener("mouseenter", () => hover = true);
  root.addEventListener("mouseleave", () => hover = false);
  root.addEventListener("focusin", () => hover = true);
  root.addEventListener("focusout", () => hover = false);
  // Auto-advance every 4.5s, but never while paused, hovered, focused, hidden, or a video is playing.
  setInterval(() => { if (!paused && !hover && !document.hidden && !track.querySelector("iframe")) next(); }, 4500);
})();
