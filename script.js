/* =========================================================
   Paranoid — Thank You Letter
   Vanilla JS. No frameworks, no build step.
   ---------------------------------------------------------
   Structure:
     1. CARD DATA        (edit content here)
     2. MUSIC CONTROLLER (single-track-at-a-time playback)
     3. DECK / SWIPE     (pointer drag, keyboard, buttons)
     4. INIT
   ========================================================= */

(function () {
  "use strict";

  /* =======================================================
     1. CARD DATA
     -------------------------------------------------------
     Each card:
       html   -> inner HTML for the card body
       mood   -> CSS class controlling the visual style
       music  -> id of the <audio> to play when this card is
                 active (or null for silence)
       startAt-> optional start time (seconds) for the track

     To add/edit a message, just change this array. The deck
     rebuilds automatically.

     MEDIA PLACEHOLDERS:
       Card 8 ("me right now") is set up to show an image/gif/
       video if you have one. Drop your file in assets/images/
       and swap the comment below for the real markup.
     ======================================================= */
  var CARDS = [
    // Card 1
    {
      mood: "mood-warm",
      music: null,
      html: '<p class="card-text">Hello, Paranoid.</p>',
    },
    // Card 2
    {
      mood: "mood-warm",
      music: null,
      html:
        '<p class="card-text">Thank you sa time and effort na inyong gihatag ni Ate Yssah.</p>',
    },
    // Card 3 — WAIT (Music #1 only here)
    {
      mood: "mood-wait",
      music: "music1",
      startAt: 0,
      html:
        '<div class="wait-big">BUT WAIT</div>' +
        '<div class="wait-hand" aria-hidden="true">✋</div>',
    },
    // Card 4 — emotional music starts (Music #2 @ ~13.5s)
    {
      mood: "mood-sincere",
      music: "music2",
      startAt: 13.5,
      html:
        '<p class="card-text">I-on sa ang background music para makahilak ka.</p>',
    },
    // Card 5 (Music #2 continues)
    {
      mood: "mood-sincere",
      music: "music2",
      html:
        '<p class="card-text">Thank you guys kay nisalig mo namo ni Bryce Ermax.</p>',
    },
    // Card 6 (Music #2 continues)
    {
      mood: "mood-sincere",
      music: "music2",
      html:
        '<p class="card-text">Unta wala ra mo nalain sa among mga jokes kay&hellip;</p>',
    },
    // Card 7 (Music #2 continues)
    {
      mood: "mood-sincere",
      music: "music2",
      html:
        '<p class="card-text">Salamat sad kay mura na tag 3 years na friends sa ka-wholesome.</p>',
    },
    // Card 8 — comedy interruption (Music #2 STOPS)
    {
      mood: "mood-comedy",
      music: null,
      html:
        // TODO: If you have a "me right now" image/gif, put it in
        // assets/images/ and replace the line below, e.g.:
        //   <img class="card-media" src="assets/images/me-right-now.gif" alt="me right now" />
        // Or for a video:
        //   <video class="card-media" src="assets/images/me-right-now.mp4" autoplay loop muted playsinline></video>
        '<!-- MEDIA PLACEHOLDER: add "me right now" image/gif/video here -->' +
        '<div class="comedy-big">me right now</div>',
    },
    // Card 9 (no music)
    {
      mood: "mood-comedy",
      music: null,
      html:
        '<p class="card-text">Bitaw kay grabe kaayog attachment issues si Bryce kay&hellip;</p>',
    },
    // Card 10 — dramatic pause (no music)
    {
      mood: "mood-comedy",
      music: null,
      html: '<p class="card-text">Ako kay lahi raman akong issue.</p>',
    },
    // Card 11 — punchline imISSUE (Music #3 only here)
    {
      mood: "mood-punch",
      music: "music3",
      startAt: 0,
      html: '<div class="punch-big">imISSUE</div>',
    },
    // Card 12 — sincere (no music)
    {
      mood: "mood-sincere",
      music: null,
      html:
        '<p class="card-text">Bitaw Paranoidnoid, thank you kay comfortable ra mo sa amoa. ' +
        "Thank you sa salig and sa memories. Thank you so much po.</p>",
    },
    // Card 13 — stars (no music); star field injected via flag
    {
      mood: "mood-stars",
      music: null,
      stars: true,
      html:
        '<p class="card-text">Till our stars align again, Paranoid.</p>',
    },
    // Card 14 (no music)
    {
      mood: "mood-stars",
      music: null,
      html: '<p class="card-text">See you when I see you guys.</p>',
    },
    // Card 15 — signature (Music #4)
    {
      mood: "mood-stars",
      music: "music4",
      startAt: 0,
      html:
        '<p class="signature-lead">Sincerely,</p>' +
        '<p class="signature-name">JC</p>',
    },
  ];

  /* =======================================================
     2. MUSIC CONTROLLER
     -------------------------------------------------------
     Guarantees only one track plays at a time and handles
     iOS/Android autoplay unlocking on the first user tap.
     ======================================================= */
  var Music = {
    unlocked: false,
    current: null, // the currently playing <audio> element

    els: {}, // id -> <audio>

    init: function () {
      var ids = ["music1", "music2", "music3", "music4"];
      for (var i = 0; i < ids.length; i++) {
        this.els[ids[i]] = document.getElementById(ids[i]);
      }
    },

    // Called from the first "Open Letter" tap so mobile browsers
    // treat later playback as user-initiated.
    unlock: function () {
      if (this.unlocked) return;
      this.unlocked = true;
      var self = this;
      Object.keys(this.els).forEach(function (id) {
        var a = self.els[id];
        if (!a) return;
        // Play+pause muted to satisfy autoplay policies, then reset.
        a.muted = true;
        var p = a.play();
        if (p && typeof p.then === "function") {
          p.then(function () {
            a.pause();
            a.currentTime = 0;
            a.muted = false;
          }).catch(function () {
            a.muted = false; // ok if it fails; will retry on demand
          });
        } else {
          a.pause();
          a.muted = false;
        }
      });
    },

    // Play a track by id, optionally from a start time.
    // Stops whatever else is playing first (no overlap).
    play: function (id, startAt) {
      var next = id ? this.els[id] : null;

      // Stop the current track if it's different.
      if (this.current && this.current !== next) {
        this.stopEl(this.current);
      }

      if (!next) {
        this.current = null;
        return;
      }

      this.current = next;
      try {
        next.currentTime = startAt || 0;
      } catch (e) {
        /* setting currentTime can throw before metadata loads */
      }
      next.muted = false;
      var p = next.play();
      if (p && typeof p.then === "function") {
        p.catch(function () {
          /* autoplay may be blocked until interaction; ignore */
        });
      }
    },

    stopEl: function (a) {
      if (!a) return;
      a.pause();
      try {
        a.currentTime = 0;
      } catch (e) {}
    },

    stopAll: function () {
      var self = this;
      Object.keys(this.els).forEach(function (id) {
        self.stopEl(self.els[id]);
      });
      this.current = null;
    },
  };

  /* =======================================================
     3. DECK / SWIPE
     ======================================================= */
  var deck = document.getElementById("deck");
  var counter = document.getElementById("counter");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");

  var index = 0; // current card index
  var cardEls = []; // rendered card DOM nodes
  var isAnimating = false;

  // Drag state
  var dragging = false;
  var startX = 0;
  var startY = 0;
  var dx = 0;
  var lockedHorizontal = null; // null = undecided, true/false once determined
  var activeCard = null;

  var SWIPE_THRESHOLD = 90; // px to count as a successful swipe

  // Build all card elements once.
  function buildDeck() {
    deck.innerHTML = "";
    cardEls = [];
    for (var i = 0; i < CARDS.length; i++) {
      var data = CARDS[i];
      var el = document.createElement("article");
      el.className = "card " + data.mood;
      el.setAttribute("role", "group");
      el.setAttribute("aria-label", "Card " + (i + 1) + " of " + CARDS.length);
      el.innerHTML = data.html;

      // Inject a subtle CSS star field for flagged cards.
      if (data.stars) {
        el.appendChild(makeStars());
      }

      deck.appendChild(el);
      cardEls.push(el);
    }
    layout();
    attachDrag();
  }

  // Create ~40 randomly placed twinkling stars.
  function makeStars() {
    var wrap = document.createElement("div");
    wrap.className = "stars";
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 40; i++) {
      var s = document.createElement("span");
      s.className = "star";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
      s.style.transform = "scale(" + (0.5 + Math.random() * 1.5).toFixed(2) + ")";
      wrap.appendChild(s);
    }
    return wrap;
  }

  // Position cards: the active one on top, the rest tucked away.
  function layout() {
    for (var i = 0; i < cardEls.length; i++) {
      var el = cardEls[i];
      el.classList.remove("is-top");
      if (i < index) {
        // Already-seen cards: parked off to the left.
        el.style.transform = "translateX(-120%)";
        el.style.opacity = "0";
        el.style.zIndex = "1";
      } else if (i === index) {
        el.classList.add("is-top");
        el.style.transition = "transform 0.4s ease, opacity 0.4s ease";
        el.style.transform = "translateX(0) rotate(0deg)";
        el.style.opacity = "1";
        el.style.zIndex = "10";
      } else {
        // Upcoming cards: stacked slightly behind.
        var depth = i - index;
        var scale = 1 - Math.min(depth, 3) * 0.04;
        var offset = Math.min(depth, 3) * 10;
        el.style.transition = "transform 0.4s ease, opacity 0.4s ease";
        el.style.transform =
          "translateY(" + offset + "px) scale(" + scale + ")";
        el.style.opacity = depth > 3 ? "0" : "1";
        el.style.zIndex = String(9 - depth);
      }
    }
    updateChrome();
    syncMusic();
  }

  function updateChrome() {
    counter.textContent = index + 1 + " / " + CARDS.length;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === CARDS.length - 1;
  }

  // Ensure the right track plays for the current card.
  function syncMusic() {
    var data = CARDS[index];
    if (!data.music) {
      Music.stopAll();
    } else {
      Music.play(data.music, data.startAt || 0);
    }
  }

  /* ---------- Navigation ---------- */
  function goNext() {
    if (isAnimating || index >= CARDS.length - 1) return;
    animateOut(activeTop(), -1, function () {
      index++;
      layout();
    });
  }

  function goPrev() {
    if (isAnimating || index <= 0) return;
    // Bring the previous card back from the left.
    isAnimating = true;
    index--;
    layout();
    setTimeout(function () {
      isAnimating = false;
    }, 400);
  }

  function activeTop() {
    return cardEls[index];
  }

  // Fling the top card off-screen, then run a callback.
  function animateOut(el, dir, done) {
    if (!el) return;
    isAnimating = true;
    el.style.transition = "transform 0.4s ease, opacity 0.4s ease";
    el.style.transform =
      "translateX(" + dir * 130 + "%) rotate(" + dir * 12 + "deg)";
    el.style.opacity = "0";
    setTimeout(function () {
      isAnimating = false;
      if (done) done();
    }, 400);
  }

  /* ---------- Pointer drag ---------- */
  function attachDrag() {
    // Use Pointer Events (covers mouse + touch + pen) with a touch
    // fallback for older iOS Safari.
    if (window.PointerEvent) {
      deck.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    } else {
      deck.addEventListener("touchstart", onDownTouch, { passive: false });
      window.addEventListener("touchmove", onMoveTouch, { passive: false });
      window.addEventListener("touchend", onUpTouch);
    }
  }

  function beginDrag(x, y) {
    if (isAnimating) return;
    activeCard = activeTop();
    if (!activeCard) return;
    dragging = true;
    startX = x;
    startY = y;
    dx = 0;
    lockedHorizontal = null;
    activeCard.style.transition = "none";
  }

  function moveDrag(x, y, ev) {
    if (!dragging || !activeCard) return;
    var deltaX = x - startX;
    var deltaY = y - startY;

    // Decide gesture direction once, so a mostly-vertical motion
    // doesn't hijack the card (and vice versa).
    if (lockedHorizontal === null) {
      if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
        lockedHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
      }
    }

    if (lockedHorizontal) {
      if (ev && ev.cancelable) ev.preventDefault(); // block page scroll
      dx = deltaX;
      var rot = deltaX / 18;
      activeCard.style.transform =
        "translateX(" + deltaX + "px) rotate(" + rot + "deg)";
    }
  }

  function endDrag() {
    if (!dragging || !activeCard) return;
    dragging = false;
    var card = activeCard;
    activeCard = null;

    if (lockedHorizontal && Math.abs(dx) > SWIPE_THRESHOLD) {
      if (dx < 0 && index < CARDS.length - 1) {
        // Swipe left -> next
        animateOut(card, -1, function () {
          index++;
          layout();
        });
        return;
      } else if (dx > 0 && index > 0) {
        // Swipe right -> previous
        card.style.transition = "transform 0.3s ease, opacity 0.3s ease";
        goPrev();
        return;
      }
    }
    // Not far enough (or at an edge): spring back.
    card.style.transition = "transform 0.35s cubic-bezier(0.2,1.2,0.4,1)";
    card.style.transform = "translateX(0) rotate(0deg)";
  }

  // Pointer handlers
  function onDown(e) {
    beginDrag(e.clientX, e.clientY);
  }
  function onMove(e) {
    moveDrag(e.clientX, e.clientY, e);
  }
  function onUp() {
    endDrag();
  }

  // Touch fallback handlers
  function onDownTouch(e) {
    var t = e.touches[0];
    beginDrag(t.clientX, t.clientY);
  }
  function onMoveTouch(e) {
    var t = e.touches[0];
    moveDrag(t.clientX, t.clientY, e);
  }
  function onUpTouch() {
    endDrag();
  }

  /* ---------- Buttons + keyboard ---------- */
  prevBtn.addEventListener("click", goPrev);
  nextBtn.addEventListener("click", goNext);

  window.addEventListener("keydown", function (e) {
    if (document.getElementById("experience").hidden) return;
    if (e.key === "ArrowLeft") goPrev();
    else if (e.key === "ArrowRight") goNext();
  });

  /* =======================================================
     4. INIT
     ======================================================= */
  var opening = document.getElementById("opening");
  var experience = document.getElementById("experience");
  var openBtn = document.getElementById("openLetterBtn");

  Music.init();

  openBtn.addEventListener("click", function () {
    Music.unlock(); // enable audio on first user gesture
    opening.classList.add("hide");
    setTimeout(function () {
      opening.hidden = true;
      experience.hidden = false;
      index = 0;
      buildDeck(); // build + show Card 1 (also triggers card-1 music sync)
    }, 550);
  });
})();
