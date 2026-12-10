(() => {
  const STORAGE_KEY = "recall-study-v1";
  const starter = {
    id: "design",
    name: "Design basics",
    icon: "✳",
    cards: [
      {
        id: "d1",
        q: "What is the purpose of a design system?",
        a: "A shared set of reusable components, rules, and patterns that keeps a product consistent and makes it easier to build.",
        cat: "Foundations",
      },
      {
        id: "d2",
        q: "What does “visual hierarchy” help a reader do?",
        a: "Notice the most important information first, then understand how the remaining content relates to it.",
        cat: "Foundations",
      },
      {
        id: "d3",
        q: "When should you use whitespace?",
        a: "To create breathing room, group related content, and help important elements stand out. Empty space is an active design tool.",
        cat: "Layout",
      },
      {
        id: "d4",
        q: "What is the difference between a typeface and a font?",
        a: "A typeface is the overall design of a family of letters. A font is a specific style, weight, or size within that family.",
        cat: "Typography",
      },
      {
        id: "d5",
        q: "What makes a button label effective?",
        a: "It starts with a clear action verb and tells people what will happen when they click it.",
        cat: "Interaction",
      },
      {
        id: "d6",
        q: "Why check color contrast?",
        a: "Good contrast makes text and controls easier to see, especially for people with low vision or in bright environments.",
        cat: "Accessibility",
      },
      {
        id: "d7",
        q: "What is responsive design?",
        a: "An approach that adapts a layout to different screen sizes and devices while keeping content useful and readable.",
        cat: "Foundations",
      },
      {
        id: "d8",
        q: "What should an empty state communicate?",
        a: "What belongs here, why the space is empty, and a clear next step when one is available.",
        cat: "Interaction",
      },
    ],
  };
  const $ = (id) => document.getElementById(id);
  let data,
    deckIndex = 0,
    cardIndex = 0,
    flipped = false,
    shuffled = false,
    order = [],
    editingIndex = null,
    toastTimer;
  const safeLoad = () => {
    try {
      const x = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (x && Array.isArray(x.decks) && x.decks.length) return x;
    } catch (e) {}
    return { decks: [starter], mastered: {}, reviewed: {} };
  };
  data = safeLoad();
  if (!data.mastered) data.mastered = {};
  if (!data.reviewed) data.reviewed = {};
  const deck = () => data.decks[deckIndex];
  const cards = () => {
    const c = deck()?.cards || [];
    return shuffled ? order.map((i) => c[i]).filter(Boolean) : c;
  };
  const key = () => deck()?.id || "none";
  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      $("saveStatus").textContent = "Saved in this browser";
    } catch (e) {
      $("saveStatus").textContent = "Could not save";
      notify("Storage is unavailable in this browser.");
    }
  }
  function notify(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function draw() {
    const d = deck(),
      list = cards(),
      total = list.length;
    cardIndex = Math.max(0, Math.min(cardIndex, total - 1));
    flipped = false;
    $("flashcard").classList.remove("flipped");
    $("currentDeckName").textContent = d?.name || "New deck";
    $("deckCount").textContent = `· ${total} ${total === 1 ? "card" : "cards"}`;
    $("frontNumber").textContent = $("backNumber").textContent = total
      ? `${String(cardIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`
      : "00 / 00";
    const current = list[cardIndex];
    $("question").textContent =
      current?.q || "Your deck is ready for its first card.";
    $("answer").textContent =
      current?.a || "Add a question and answer to begin studying.";
    $("frontCategory").textContent = current?.cat || "New card";
    $("answerHint").textContent = current
      ? "Take a moment to say it in your own words."
      : "";
    $("flipBtn").disabled = !current;
    $("flipBtn").style.opacity = current ? "1" : ".5";
    $("prevBtn").disabled = !total || cardIndex === 0;
    $("nextBtn").disabled = !total || cardIndex === total - 1;
    $("prevBtn").querySelector("span").textContent = "Previous";
    $("nextBtn").querySelector("span").textContent = "Next";
    $("flipBtn").innerHTML = flipped
      ? 'Show question <span class="key">Space</span>'
      : 'Show answer <span class="key">Space</span>';
    const dots = $("dots");
    dots.innerHTML = "";
    list.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "dot" + (i === cardIndex ? " active" : "");
      b.type = "button";
      b.setAttribute("aria-label", `Go to card ${i + 1}`);
      b.onclick = () => go(i);
      dots.append(b);
    });
    renderDecks();
    renderProgress();
    $("deleteCardBtn").hidden = !(current && editingIndex !== null);
  }
  function renderDecks() {
    const root = $("deckList");
    root.innerHTML = "";
    data.decks.forEach((d, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deck-row" + (i === deckIndex ? " selected" : "");
      b.innerHTML = `<span class="deck-glyph" aria-hidden="true">${escapeHtml(d.icon || "▤")}</span><span>${escapeHtml(d.name)}</span><span class="num">${d.cards.length}</span>`;
      b.onclick = () => {
        deckIndex = i;
        cardIndex = 0;
        shuffled = false;
        draw();
      };
      root.append(b);
    });
    $("deckTotal").textContent =
      `${data.decks.length} ${data.decks.length === 1 ? "DECK" : "DECKS"}`;
  }
  function renderProgress() {
    const k = key(),
      m = new Set(data.mastered[k] || []),
      r = new Set(data.reviewed[k] || []),
      total = deck()?.cards.length || 0,
      pct = total ? Math.round((m.size / total) * 100) : 0;
    $("progressRing").style.setProperty("--pct", pct + "%");
    $("progressValue").innerHTML = `${pct}<small>%</small>`;
    $("masteredCount").textContent = `${m.size} of ${total}`;
    $("reviewedCount").innerHTML = `${r.size} <span>cards</span>`;
    $("remainingCount").innerHTML =
      `${Math.max(0, total - m.size)} <span>left</span>`;
  }
  function escapeHtml(s) {
    return String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }
  function go(i) {
    if (i < 0 || i >= cards().length) return;
    cardIndex = i;
    draw();
  }
  function flip() {
    if (!cards().length) return;
    flipped = !flipped;
    $("flashcard").classList.toggle("flipped", flipped);
    $("flipBtn").innerHTML = flipped
      ? 'Show question <span class="key">Space</span>'
      : 'Show answer <span class="key">Space</span>';
  }
  function mark(known) {
    const c = cards()[cardIndex];
    if (!c) return;
    const id = c.id || `${c.q}|${c.a}`,
      k = key(),
      set = new Set(data[known ? "mastered" : "reviewed"][k] || []);
    if (known) set.add(id);
    else set.delete(id);
    data[known ? "mastered" : "reviewed"][k] = [...set];
    if (!known)
      data.reviewed[k] = [...new Set([...(data.reviewed[k] || []), id])];
    persist();
    renderProgress();
    notify(
      known ? "Nice work — marked as mastered" : "Added to your review list",
    );
    if (cardIndex < cards().length - 1) go(cardIndex + 1);
  }
  function sourceIndex() {
    return shuffled ? order[cardIndex] : cardIndex;
  }
  function openModal(index = null) {
    editingIndex = index;
    const c = index !== null ? deck().cards[index] : null;
    $("modalTitle").textContent = c ? "Edit flashcard" : "Add a flashcard";
    $("questionInput").value = c?.q || "";
    $("answerInput").value = c?.a || "";
    $("categoryInput").value = c?.cat || "";
    $("deleteCardBtn").hidden = !c;
    $("modalBackdrop").classList.add("open");
    setTimeout(() => $("questionInput").focus(), 30);
  }
  function closeModal() {
    $("modalBackdrop").classList.remove("open");
    editingIndex = null;
  }
  $("flipBtn").onclick = flip;
  $("prevBtn").onclick = () => go(cardIndex - 1);
  $("nextBtn").onclick = () => go(cardIndex + 1);
  $("againBtn").onclick = () => mark(false);
  $("knowBtn").onclick = () => mark(true);
  $("addCardBtn").onclick = () => openModal();
  $("editCardBtn").onclick = () => openModal(sourceIndex());
  $("closeModal").onclick = $("cancelModal").onclick = closeModal;
  $("shuffleBtn").onclick = () => {
    if (cards().length < 2) return;
    shuffled = !shuffled;
    order = [...Array(deck().cards.length).keys()];
    if (shuffled) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      cardIndex = 0;
    }
    draw();
    notify(shuffled ? "Deck shuffled" : "Original order restored");
  };
  $("cardForm").onsubmit = (e) => {
    e.preventDefault();
    const q = $("questionInput").value.trim(),
      a = $("answerInput").value.trim(),
      cat = $("categoryInput").value.trim() || "General";
    if (!q || !a) return;
    const isNew = editingIndex === null;
    const targetIndex = editingIndex;
    const c = {
      id: isNew
        ? `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        : deck().cards[targetIndex].id ||
          `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      q,
      a,
      cat,
    };
    if (!isNew) deck().cards[targetIndex] = c;
    else deck().cards.push(c);
    persist();
    closeModal();
    if (isNew) {
      shuffled = false;
      cardIndex = deck().cards.length - 1;
    } else {
      cardIndex = Math.min(cardIndex, deck().cards.length - 1);
    }
    draw();
    notify(isNew ? "Card added to your deck" : "Card updated");
  };
  $("deleteCardBtn").onclick = () => {
    if (editingIndex === null) return;
    const removed = deck().cards.splice(editingIndex, 1)[0];
    for (const bucket of ["mastered", "reviewed"])
      data[bucket][key()] = (data[bucket][key()] || []).filter(
        (x) => x !== removed.id && x !== `${removed.q}|${removed.a}`,
      );
    if (shuffled) {
      order = order
        .filter((i) => i !== editingIndex)
        .map((i) => (i > editingIndex ? i - 1 : i));
    }
    closeModal();
    cardIndex = Math.min(cardIndex, Math.max(0, deck().cards.length - 1));
    persist();
    draw();
    notify("Card deleted");
  };
  $("newDeckBtn").onclick = () => {
    const name = prompt("Name your new deck:");
    if (!name || !name.trim()) return;
    const d = {
      id: "deck-" + Date.now(),
      name: name.trim().slice(0, 40),
      icon: "▤",
      cards: [],
    };
    data.decks.push(d);
    deckIndex = data.decks.length - 1;
    cardIndex = 0;
    shuffled = false;
    persist();
    draw();
    openModal();
  };
  $("resetProgress").onclick = () => {
    if (
      !confirm(
        "Reset all study progress for every deck? Your cards will stay safe.",
      )
    )
      return;
    data.mastered = {};
    data.reviewed = {};
    persist();
    draw();
    notify("Study progress reset");
  };
  document.addEventListener("keydown", (e) => {
    if ($("modalBackdrop").classList.contains("open")) {
      if (e.key === "Escape") closeModal();
      return;
    }
    if (e.target.matches("input,textarea,button")) return;
    if (e.code === "Space") {
      e.preventDefault();
      flip();
    } else if (e.key === "ArrowRight") go(cardIndex + 1);
    else if (e.key === "ArrowLeft") go(cardIndex - 1);
    else if (e.key.toLowerCase() === "e" && cards().length)
      openModal(cardIndex);
  });
  $("flashcard").addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
  });
  draw();
})();

