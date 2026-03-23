// Love Message App
(() => {
  // ===== Love messages pool =====
  const loveMessages = [
    "I fall in love with you a little more every single day.",
    "You are my today and all of my tomorrows.",
    "In a sea of people, my eyes will always search for you.",
    "Every love story is beautiful, but ours is my favorite.",
    "You are the poem I never knew how to write and the story I always wanted to read.",
    "I love you not only for what you are, but for what I am when I am with you.",
    "You had me at hello, and you still have me now.",
    "If I know what love is, it is because of you.",
    "My heart is and always will be yours.",
    "I would rather spend one lifetime with you than face all the ages of this world alone.",
    "You are the finest, loveliest, tenderest, and most beautiful person I have ever known.",
    "Whatever our souls are made of, yours and mine are the same.",
    "I have waited for this opportunity to tell you that I love you beyond words.",
    "You are my sun, my moon, and all of my stars.",
    "I love you more than yesterday, less than tomorrow.",
    "Grow old along with me — the best is yet to be.",
    "You make my heart smile.",
    "To the world you may be one person, but to me you are the world.",
    "I still get butterflies even though I've seen you a hundred times.",
    "You are the last thought in my mind before I drift off to sleep and the first thought when I wake up each morning.",
  ];

  const poems = [
    "Roses are red,\nviolets are blue,\nI never knew love\nuntil I found you.",
    "I carry your heart with me,\nI carry it in my heart.\nI am never without it.\n— e.e. cummings",
    "How do I love thee?\nLet me count the ways.\nI love thee to the depth\nand breadth and height\nmy soul can reach.",
    "She walks in beauty,\nlike the night\nof cloudless climes\nand starry skies.\n— Lord Byron",
    "Come live with me\nand be my love,\nand we will all\nthe pleasures prove.",
    "Two souls with but\na single thought,\ntwo hearts that\nbeat as one.",
    "I loved you first:\nbut afterwards your love,\noutsoaring mine,\nsang such a loftier song.\n— Christina Rossetti",
    "My bounty is as boundless\nas the sea,\nmy love as deep;\nthe more I give to thee,\nthe more I have,\nfor both are infinite.\n— Shakespeare",
    "Somewhere between\nall our laughs,\nlong talks,\nstupid little fights,\nand all our jokes,\nI fell in love.",
    "You are my forever\nand my always,\nmy sunrise\nand my sunset,\nmy beginning\nand my never-ending.",
  ];

  const funMessages = [
    "If you were a vegetable, you'd be a cute-cumber. But also I love you so much it's unreal.",
    "I love you more than coffee. And that's saying a LOT.",
    "You're the cheese to my macaroni. The peanut butter to my jelly. The love of my entire life.",
    "On a scale of 1 to 10, you're a 9 and I'm the 1 you need.",
    "Are you a magician? Because whenever I look at you, everyone else disappears.",
    "I love you like a hobbit loves second breakfast.",
    "You stole my heart, but I'll let you keep it.",
    "Life without you is like a broken pencil... pointless. But also, I seriously adore you.",
    "You're not just my love, you're my best friend, my partner in crime, and my favorite weirdo.",
    "I'd choose you in a hundred lifetimes, in a hundred worlds, in any version of reality.",
  ];

  // Combine all into one master pool
  const allMessages = [...loveMessages, ...poems, ...funMessages];

  // Shuffle function
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let shuffled = shuffle(allMessages);
  let msgIndex = 0;

  function getNextMessage() {
    if (msgIndex >= shuffled.length) {
      shuffled = shuffle(allMessages);
      msgIndex = 0;
    }
    return shuffled[msgIndex++];
  }

  // ===== DOM Elements =====
  const heart = document.getElementById('heart');
  const messageEl = document.getElementById('message');
  const heartsBg = document.getElementById('hearts-bg');

  // ===== Floating hearts background =====
  function spawnFloatingHeart() {
    const el = document.createElement('span');
    el.className = 'floating-heart';
    el.textContent = ['♥', '♡', '❤', '❥', '💕'][Math.floor(Math.random() * 5)];
    el.style.left = Math.random() * 100 + '%';
    el.style.fontSize = (0.8 + Math.random() * 1.5) + 'rem';
    el.style.animationDuration = (8 + Math.random() * 12) + 's';
    el.style.animationDelay = Math.random() * 2 + 's';
    heartsBg.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
  // Start a few, then keep spawning
  for (let i = 0; i < 8; i++) spawnFloatingHeart();
  setInterval(spawnFloatingHeart, 2000);

  // ===== Heart hover/click =====
  function showMessage() {
    const msg = getNextMessage();
    messageEl.classList.remove('show');
    setTimeout(() => {
      messageEl.textContent = msg;
      messageEl.style.whiteSpace = msg.includes('\n') ? 'pre-line' : 'normal';
      messageEl.classList.add('show');
    }, 100);
  }

  heart.addEventListener('mouseenter', showMessage);
  heart.addEventListener('click', (e) => {
    showMessage();
    burstSparkles(e.clientX, e.clientY);
  });

  // Touch support
  heart.addEventListener('touchstart', (e) => {
    showMessage();
    const touch = e.touches[0];
    burstSparkles(touch.clientX, touch.clientY);
  }, { passive: true });

  // Sparkle burst effect
  function burstSparkles(x, y) {
    const sparkles = ['✨', '💖', '💗', '💕', '♥', '🌟', '💫'];
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
      const angle = (Math.PI * 2 / 8) * i + (Math.random() - 0.5);
      const dist = 40 + Math.random() * 60;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }

  // ===== EASTER EGG 1: The Lock =====
  const lockIcon = document.getElementById('lock-icon');
  const lockDialog = document.getElementById('lock-dialog');
  const lockMonth = document.getElementById('lock-month');
  const lockDay = document.getElementById('lock-day');
  const lockYear = document.getElementById('lock-year');
  const lockSubmit = document.getElementById('lock-submit');
  const lockHint = document.getElementById('lock-hint');
  const lockClose = document.getElementById('lock-close');
  const unlockedDialog = document.getElementById('unlocked-dialog');
  const unlockedClose = document.getElementById('unlocked-close');
  const daysTogetherEl = document.getElementById('days-together');

  let lockAttempts = 0;

  lockIcon.addEventListener('click', () => {
    lockDialog.showModal();
    lockMonth.value = '';
    lockDay.value = '';
    lockYear.value = '';
    lockHint.textContent = '';
    lockMonth.focus();
  });

  // Auto-advance between date fields
  lockMonth.addEventListener('input', () => {
    if (lockMonth.value.length === 2) lockDay.focus();
  });
  lockDay.addEventListener('input', () => {
    if (lockDay.value.length === 2) lockYear.focus();
  });

  lockSubmit.addEventListener('click', () => {
    const m = lockMonth.value.trim();
    const d = lockDay.value.trim();
    const y = lockYear.value.trim();

    // The secret date: August 22, 2015
    if (m === '08' && d === '22' && y === '2015') {
      // Success!
      lockDialog.close();
      showUnlocked();
    } else {
      lockAttempts++;
      const content = document.querySelector('.lock-content');
      content.classList.add('shake');
      setTimeout(() => content.classList.remove('shake'), 500);

      if (lockAttempts === 1) {
        lockHint.textContent = "That's not it... think about our most special day.";
      } else if (lockAttempts === 2) {
        lockHint.textContent = "Hint: the day that started our forever...";
      } else if (lockAttempts >= 3) {
        lockHint.textContent = "Hint: our wedding day — the best day of my life 💒";
      }
    }
  });

  // Also submit on Enter in year field
  lockYear.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') lockSubmit.click();
  });

  lockClose.addEventListener('click', () => lockDialog.close());

  function showUnlocked() {
    // Calculate days together
    const wedding = new Date(2015, 7, 22); // August 22, 2015
    const today = new Date();
    const diffMs = today - wedding;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffYears = Math.floor(diffDays / 365.25);
    const remainingDays = diffDays - Math.floor(diffYears * 365.25);

    daysTogetherEl.textContent = `${diffDays.toLocaleString()} days together (${diffYears} years and ~${Math.abs(remainingDays)} days). Every single one a gift.`;

    unlockedDialog.showModal();

    // Change the lock icon to unlocked
    lockIcon.textContent = '🔓';
    lockIcon.style.opacity = '0.6';
  }

  unlockedClose.addEventListener('click', () => unlockedDialog.close());

  // ===== EASTER EGG 2: Star (click 7 times) =====
  const starEgg = document.getElementById('star-egg');
  const starDialog = document.getElementById('star-dialog');
  const starClose = document.getElementById('star-close');
  let starClicks = 0;
  let starTimer = null;

  starEgg.addEventListener('click', () => {
    starClicks++;

    if (starClicks >= 7) {
      starEgg.classList.add('awakened');
      setTimeout(() => {
        starDialog.showModal();
        createStarBurst();
      }, 500);
      starClicks = 0;
    }

    // Reset click count after 3 seconds of no clicking
    clearTimeout(starTimer);
    starTimer = setTimeout(() => { starClicks = 0; }, 3000);
  });

  starClose.addEventListener('click', () => starDialog.close());

  function createStarBurst() {
    const container = document.getElementById('star-burst');
    container.innerHTML = '';
    for (let i = 0; i < 20; i++) {
      const star = document.createElement('span');
      star.textContent = ['⭐', '✨', '🌟', '💫'][Math.floor(Math.random() * 4)];
      star.style.position = 'absolute';
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.fontSize = (0.8 + Math.random()) + 'rem';
      star.style.animation = `sparkleFade ${0.5 + Math.random() * 1}s ease-out forwards`;
      star.style.setProperty('--dx', (Math.random() - 0.5) * 80 + 'px');
      star.style.setProperty('--dy', (Math.random() - 0.5) * 80 + 'px');
      container.appendChild(star);
    }
  }

  // ===== EASTER EGG 3: Triple-click the title =====
  const titleEl = document.querySelector('.title');
  titleEl.addEventListener('dblclick', () => {
    titleEl.style.transition = 'all 0.6s ease';
    titleEl.textContent = "I love you more than words can say ❤";
    titleEl.style.color = '#ff6b8a';
    titleEl.style.fontSize = 'clamp(1.5rem, 5vw, 2.5rem)';
    setTimeout(() => {
      titleEl.textContent = 'Hover over the heart';
      titleEl.style.color = '#f0c0d0';
    }, 4000);
  });

  // Close dialogs on backdrop click
  [lockDialog, unlockedDialog, starDialog].forEach(dialog => {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  });
})();
