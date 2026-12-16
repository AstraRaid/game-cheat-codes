(() => {
  const categories = ["All codes", "Player", "Weapons", "Vehicles", "Money", "Resources", "World", "Gameplay", "Redeem", "Commands"];
  const favoriteKey = "game-cheats-favorites";
  const grid = document.getElementById("cheat-grid");
  const searchInput = document.getElementById("search-input");
  const platformSelect = document.getElementById("platform-select");
  const categoryFilters = document.getElementById("category-filters");
  const favoritesToggle = document.getElementById("favorites-toggle");
  const resultsLabel = document.getElementById("results-label");
  const emptyState = document.getElementById("empty-state");
  const toast = document.getElementById("toast");
  const detailDialog = document.getElementById("cheat-dialog");
  let activeCategory = "All codes";
  let showFavorites = false;
  let favorites = loadFavorites();
  let toastTimer;

  function loadFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      return new Set(Array.isArray(saved) ? saved : []);
    } catch (error) {
      console.warn("Could not load saved codes.", error);
      return new Set();
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(favoriteKey, JSON.stringify([...favorites]));
    } catch (error) {
      announce("Could not save favorites in this browser.");
      console.error("Could not save favorites.", error);
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function setupFilters() {
    categoryFilters.innerHTML = categories.map((category) => `
      <button class="filter-chip${category === activeCategory ? " active" : ""}" type="button"
        data-category="${escapeHtml(category)}" aria-pressed="${category === activeCategory}">
        ${escapeHtml(category)}
      </button>`).join("");

    const platforms = [...new Set(window.CHEATS.flatMap((cheat) => cheat.platforms))].sort();
    platformSelect.innerHTML = `<option value="all">All platforms</option>` + platforms.map((platform) =>
      `<option value="${escapeHtml(platform)}">${escapeHtml(platform)}</option>`).join("");
  }

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const platform = platformSelect.value;
    const filtered = window.CHEATS.filter((cheat) => {
      const matchesQuery = !query || [
        cheat.game, cheat.code, cheat.title, cheat.category, cheat.instructions, ...cheat.platforms
      ].join(" ").toLowerCase().includes(query);
      const matchesCategory = activeCategory === "All codes" || cheat.category === activeCategory;
      const matchesPlatform = platform === "all" || cheat.platforms.includes(platform);
      const matchesFavorite = !showFavorites || favorites.has(cheat.id);
      return matchesQuery && matchesCategory && matchesPlatform && matchesFavorite;
    });

    grid.innerHTML = filtered.map((cheat) => {
      const saved = favorites.has(cheat.id);
      const codeRow = cheat.copyable === false
        ? `<div class="code-row info-row"><span class="code-info-label">REDEEM GUIDE</span><code>${escapeHtml(cheat.code)}</code></div>`
        : `<div class="code-row">
            <code>${escapeHtml(cheat.code)}</code>
            <button class="copy-button" type="button" data-copy="${escapeHtml(cheat.id)}" aria-label="Copy ${escapeHtml(cheat.code)}">COPY</button>
          </div>`;
      return `
        <article class="cheat-card">
          <div class="card-top">
            <span class="game-tag">${escapeHtml(cheat.tag)}</span>
            <button class="save-button${saved ? " saved" : ""}" type="button"
              data-favorite="${escapeHtml(cheat.id)}" aria-label="${saved ? "Remove from" : "Add to"} saved codes"
              aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
          </div>
          <p class="game-title">${escapeHtml(cheat.game)} <span>· ${cheat.year}</span></p>
          <h3><button class="details-button" type="button" data-details="${escapeHtml(cheat.id)}">${escapeHtml(cheat.title)}</button></h3>
          ${codeRow}
          <p class="instructions">${escapeHtml(cheat.instructions)}</p>
          <div class="card-bottom">
            <span class="category-label">${escapeHtml(cheat.category)}</span>
            <span class="platform-label">${cheat.platforms.map(escapeHtml).join(" / ")}</span>
          </div>
        </article>`;
    }).join("");

    const gameCount = new Set(filtered.map((cheat) => cheat.game)).size;
    resultsLabel.textContent = `${filtered.length} ${filtered.length === 1 ? "ENTRY" : "ENTRIES"}${filtered.length ? ` · ${gameCount} ${gameCount === 1 ? "GAME" : "GAMES"}` : ""}`;
    emptyState.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;
    document.getElementById("saved-count").textContent = favorites.size;
    favoritesToggle.classList.toggle("active", showFavorites);
    favoritesToggle.setAttribute("aria-pressed", String(showFavorites));
  }

  function announce(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
  }

  async function copyCode(id) {
    const cheat = window.CHEATS.find((entry) => entry.id === id);
    if (!cheat) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(cheat.code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = cheat.code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("Legacy clipboard copy failed.");
      }
      announce(`Copied ${cheat.code}`);
    } catch (error) {
      console.error("Could not copy code.", error);
      announce("Clipboard unavailable. Select and copy the code instead.");
    }
  }

  function openDetails(id) {
    const cheat = window.CHEATS.find((entry) => entry.id === id);
    if (!cheat) return;
    document.getElementById("dialog-tag").textContent = cheat.tag;
    document.getElementById("dialog-game").textContent = `${cheat.game} · ${cheat.year}`;
    document.getElementById("dialog-title").textContent = cheat.title;
    document.getElementById("dialog-instructions").textContent = cheat.instructions;
    document.getElementById("dialog-category").textContent = cheat.category;
    document.getElementById("dialog-platforms").textContent = cheat.platforms.join(" / ");
    const codeRow = document.getElementById("dialog-code-row");
    codeRow.replaceChildren();
    if (cheat.copyable === false) {
      const label = document.createElement("span");
      label.className = "code-info-label";
      label.textContent = "REDEEM GUIDE";
      codeRow.append(label);
    }
    const code = document.createElement("code");
    code.textContent = cheat.code;
    codeRow.append(code);
    if (cheat.copyable !== false) {
      const copyButton = document.createElement("button");
      copyButton.className = "copy-button";
      copyButton.type = "button";
      copyButton.dataset.dialogCopy = cheat.id;
      copyButton.textContent = "COPY";
      copyButton.setAttribute("aria-label", `Copy ${cheat.code}`);
      codeRow.append(copyButton);
    }
    detailDialog.showModal();
  }

  function clearFilters() {
    searchInput.value = "";
    platformSelect.value = "all";
    activeCategory = "All codes";
    showFavorites = false;
    setupFilters();
    render();
    searchInput.focus();
  }

  document.getElementById("code-count").textContent = window.CHEATS.length;
  document.getElementById("game-count").textContent = new Set(window.CHEATS.map((cheat) => cheat.game)).size;
  setupFilters();
  render();

  searchInput.addEventListener("input", render);
  platformSelect.addEventListener("change", render);
  categoryFilters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    setupFilters();
    render();
  });
  favoritesToggle.addEventListener("click", () => {
    showFavorites = !showFavorites;
    render();
  });
  document.getElementById("clear-filters").addEventListener("click", clearFilters);
  document.getElementById("empty-clear").addEventListener("click", clearFilters);
  grid.addEventListener("click", (event) => {
    const favoriteButton = event.target.closest("[data-favorite]");
    if (favoriteButton) {
      const id = favoriteButton.dataset.favorite;
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      saveFavorites();
      render();
      return;
    }
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) copyCode(copyButton.dataset.copy);
    const detailsButton = event.target.closest("[data-details]");
    if (detailsButton) openDetails(detailsButton.dataset.details);
  });
  document.querySelector(".dialog-close").addEventListener("click", () => detailDialog.close());
  detailDialog.addEventListener("click", (event) => {
    const copyButton = event.target.closest("[data-dialog-copy]");
    if (copyButton) copyCode(copyButton.dataset.dialogCopy);
    if (event.target === detailDialog) detailDialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === "Escape" && document.activeElement === searchInput) {
      searchInput.value = "";
      render();
      searchInput.blur();
    }
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.error("Offline support could not be enabled.", error);
      });
    });
  }
})();
