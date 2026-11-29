(() => {
  "use strict";

  const LEVELS = {
    "1": { title: "HSK 1", count: 300 },
    "2": { title: "HSK 2", count: 200 },
    "3": { title: "HSK 3", count: 500 },
    "4": { title: "HSK 4", count: 1000 },
    "5": { title: "HSK 5", count: 1600 },
    "6": { title: "HSK 6", count: 1800 },
    "7-9": { title: "HSK 7–9", count: 5600 }
  };

  const $ = (selector) => document.querySelector(selector);
  const tiles = Array.from(document.querySelectorAll(".tile"));
  const state = {
    wordsByLevel: new Map(), level: "1", mode: "pinyin", score: 0,
    queue: [], current: null, choices: [], locked: false, timer: null
  };

  const scoreNode = $("#score");
  const errorNode = $("#loadError");
  const pinyinPrompt = $("#pinyinPrompt");
  const listenButton = $("#listenButton");
  const translationButton = $("#translationButton");
  const translationNode = $("#translation");
  const feedback = $("#feedback");

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function wordText(word) {
    return String(word.hanzi || word.word || "").trim();
  }

  function levelWords() {
    return state.wordsByLevel.get(state.level) || [];
  }

  function clearTileFeedback() {
    tiles.forEach((tile) => {
      tile.classList.remove("is-wrong", "is-correct");
      tile.disabled = false;
    });
  }

  function hideTranslation() {
    translationNode.hidden = true;
    translationNode.textContent = "";
    translationButton.setAttribute("aria-expanded", "false");
  }

  function makeQueue() {
    const words = levelWords();
    state.queue = shuffle(words);
    if (state.current && state.queue.length > 1 && wordText(state.queue[0]) === wordText(state.current)) {
      const swapIndex = state.queue.findIndex((entry, index) => index > 0 && wordText(entry) !== wordText(state.current));
      if (swapIndex > 0) [state.queue[0], state.queue[swapIndex]] = [state.queue[swapIndex], state.queue[0]];
    }
  }

  function nextWord() {
    clearTimeout(state.timer);
    clearTileFeedback();
    feedback.textContent = "";
    feedback.classList.remove("is-celebrating");
    hideTranslation();
    state.locked = false;

    if (state.queue.length === 0) makeQueue();
    if (state.queue.length === 0) return;
    state.current = state.queue.pop();

    const pool = levelWords().filter((entry) => entry.id !== state.current.id && wordText(entry));
    const uniqueDistractors = [];
    const used = new Set([wordText(state.current)]);
    shuffle(pool).some((entry) => {
      const value = wordText(entry);
      if (value && !used.has(value)) {
        used.add(value);
        uniqueDistractors.push(entry);
      }
      return uniqueDistractors.length === 3;
    });
    if (uniqueDistractors.length < 3) {
      errorNode.hidden = false;
      errorNode.textContent = "В этом списке пока недостаточно разных слов для четырёх вариантов.";
      return;
    }

    state.choices = shuffle(uniqueDistractors.concat(state.current));
    renderRound();
    if (state.mode === "listen") state.timer = window.setTimeout(speakCurrentWord, 220);
  }

  function renderRound() {
    const isListening = state.mode === "listen";
    pinyinPrompt.hidden = isListening;
    listenButton.hidden = !isListening;
    pinyinPrompt.textContent = state.current.pinyin || "";
    listenButton.disabled = !supportsSpeech();
    listenButton.title = supportsSpeech() ? "Повторить китайское произношение" : "В этом браузере недоступно озвучивание";
    tiles.forEach((tile, index) => {
      const choice = state.choices[index];
      tile.querySelector(".tile-word").textContent = wordText(choice);
      tile.setAttribute("aria-label", "Вариант " + (index + 1) + ": " + wordText(choice));
      tile.dataset.choiceId = String(choice.id);
    });
  }

  function supportsSpeech() {
    return typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  }

  function speakCurrentWord() {
    if (!supportsSpeech() || !state.current) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(wordText(state.current));
    utterance.lang = "zh-CN";
    utterance.rate = 0.82;
    const voices = window.speechSynthesis.getVoices();
    const mandarin = voices.find((voice) => /^zh(-|_)?(CN|Hans)?/i.test(voice.lang) || /Chinese|Mandarin|普通话/i.test(voice.name));
    if (mandarin) utterance.voice = mandarin;
    window.speechSynthesis.speak(utterance);
  }

  function revealTranslation() {
    const opening = translationNode.hidden;
    if (!opening) return hideTranslation();
    translationNode.textContent = state.current.translation || "Перевод пока не добавлен";
    translationNode.hidden = false;
    translationButton.setAttribute("aria-expanded", "true");
  }

  function answer(tile) {
    if (state.locked || !state.current) return;
    const selectedId = tile.dataset.choiceId;
    const correctId = String(state.current.id);
    const correctIndex = state.choices.findIndex((choice) => String(choice.id) === correctId);
    const selectedIndex = Number(tile.dataset.tile);
    state.locked = true;
    tiles.forEach((button) => { button.disabled = true; });
    if (selectedId === correctId) {
      state.score += 1;
      pinyinPrompt.hidden = true;
      listenButton.hidden = true;
      feedback.textContent = "Класс!";
      feedback.classList.add("is-celebrating");
      scoreNode.textContent = String(state.score);
      state.timer = window.setTimeout(nextWord, 780);
      return;
    }
    state.score = Math.max(0, state.score - 1);
    tiles[selectedIndex].classList.add("is-wrong");
    if (correctIndex >= 0) tiles[correctIndex].classList.add("is-correct");
    scoreNode.textContent = String(state.score);
    state.timer = window.setTimeout(nextWord, 1000);
  }

  function setMode(mode) {
    if (supportsSpeech()) window.speechSynthesis.cancel();
    state.mode = mode;
    $("#pinyinMode").classList.toggle("is-active", mode === "pinyin");
    $("#listenMode").classList.toggle("is-active", mode === "listen");
    $("#pinyinMode").setAttribute("aria-pressed", String(mode === "pinyin"));
    $("#listenMode").setAttribute("aria-pressed", String(mode === "listen"));
    hideTranslation();
    setMenuOpen(false);
    if (state.current) {
      renderRound();
      if (mode === "listen") speakCurrentWord();
    }
  }

  function setMenuOpen(open) {
    const menu = $("#menuPanel");
    menu.hidden = !open;
    $("#menuButton").setAttribute("aria-expanded", String(open));
    $("#menuButton").setAttribute("aria-label", open ? "Закрыть меню HSK" : "Открыть меню HSK");
  }

  function setLevel(level) {
    state.level = level;
    state.queue = [];
    state.current = null;
    setMenuOpen(false);
    errorNode.hidden = true;
    clearTimeout(state.timer);
    nextWord();
  }

  function parseWordRow(row, fallbackLevel) {
    const normalized = {};
    Object.keys(row).forEach((key) => { normalized[key.trim().toLowerCase()] = row[key]; });
    const get = (...keys) => {
      for (const key of keys) {
        const value = normalized[key];
        if (value !== undefined && value !== null && String(value).trim()) return String(value).trim();
      }
      return "";
    };
    const id = get("id", "source_id", "entry_id", "number") || (fallbackLevel + "-" + get("hanzi", "word", "chinese") + "-" + get("pinyin"));
    return {
      id,
      level: get("level", "hsk_level", "hsk") || fallbackLevel,
      hanzi: get("hanzi", "word", "chinese", "simplified", "entry"),
      pinyin: get("pinyin", "pronunciation", "reading"),
      translation: get("translation", "russian", "ru", "meaning", "gloss")
    };
  }

  function csvRows(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;
    const source = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < source.length; i += 1) {
      const char = source[i];
      if (quoted && char === '"' && source[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if (!quoted && char === ",") { row.push(cell); cell = ""; }
      else if (!quoted && (char === "\n" || char === "\r")) {
        if (char === "\r" && source[i + 1] === "\n") i += 1;
        row.push(cell); cell = "";
        if (row.some((value) => value.trim())) rows.push(row);
        row = [];
      } else cell += char;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    if (rows.length < 2) return [];
    const headers = rows.shift().map((header) => header.trim());
    return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])));
  }

  async function loadWords() {
    const response = await fetch("data/words.json", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.words)) return data.words;
    }
    throw new Error("Словарь не найден.");
  }

  async function initialize() {
    try {
      const rows = await loadWords();
      for (const key of Object.keys(LEVELS)) state.wordsByLevel.set(key, []);
      rows.forEach((row, index) => {
        const parsed = row.hanzi ? {
          id: row.id ?? index + 1,
          level: String(row.level ?? "1"),
          hanzi: String(row.hanzi).trim(),
          pinyin: String(row.pinyin || "").trim(),
          translation: String(row.translation || row.russian || "").trim()
        } : parseWordRow(row, "1");
        const level = String(parsed.level).replace(/^HSK\s*/i, "");
        const key = LEVELS[level] ? level : (level === "7" || level === "8" || level === "9" ? "7-9" : "1");
        if (parsed.hanzi && parsed.pinyin && parsed.translation) state.wordsByLevel.get(key).push(parsed);
      });

      const missing = Object.keys(LEVELS).filter((level) => state.wordsByLevel.get(level).length !== LEVELS[level].count);
      if (missing.length) {
        const summary = missing.map((level) => LEVELS[level].title + ": " + state.wordsByLevel.get(level).length + "/" + LEVELS[level].count).join(" · ");
        errorNode.hidden = false;
        errorNode.textContent = "Словарь загружен не полностью: " + summary + ". Проверьте файл data/words.json.";
        return;
      }
      setLevel(state.level);
    } catch (error) {
      errorNode.hidden = false;
      errorNode.textContent = "Не удалось загрузить словарь. Откройте сайт через GitHub Pages или локальный веб-сервер.";
      console.error(error);
    }
  }

  tiles.forEach((tile) => { tile.addEventListener("click", () => answer(tile)); });
  $("#pinyinMode").addEventListener("click", () => setMode("pinyin"));
  $("#listenMode").addEventListener("click", () => setMode("listen"));
  $("#menuButton").addEventListener("click", () => setMenuOpen($("#menuPanel").hidden));
  $("#menuClose").addEventListener("click", () => setMenuOpen(false));
  $("#levelSelect").addEventListener("change", (event) => setLevel(event.target.value));
  listenButton.addEventListener("click", speakCurrentWord);
  translationButton.addEventListener("click", revealTranslation);
  document.addEventListener("keydown", (event) => {
    if (/^[1-4]$/.test(event.key) && !state.locked) tiles[Number(event.key) - 1].click();
    if (event.key === "Escape") setMenuOpen(false);
  });

  initialize();
})();
