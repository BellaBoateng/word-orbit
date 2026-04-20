const GAME_DATA = {
  animals: {
    title: "Animals",
    letters: ["B", "E", "A", "R"],
    answers: ["BEAR", "BAR", "EAR", "ARE"]
  },
  food: {
    title: "Food",
    letters: ["C", "A", "K", "E"],
    answers: ["CAKE", "ACE"]
  },
  school: {
    title: "School",
    letters: ["B", "O", "O", "K"],
    answers: ["BOOK"]
  },
  travel: {
    title: "Travel",
    letters: ["R", "O", "A", "D"],
    answers: ["ROAD"]
  }
};

function getSavedTheme() {
  return localStorage.getItem("wordOrbitTheme") || "animals";
}

function setSavedTheme(theme) {
  localStorage.setItem("wordOrbitTheme", theme);
}

function getCoins() {
  return Number(localStorage.getItem("wordOrbitCoins") || "0");
}

function setCoins(value) {
  localStorage.setItem("wordOrbitCoins", String(value));
}

function addCoins(amount) {
  setCoins(getCoins() + amount);
}

function safeClick(id, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", handler);
}

function setupHomePage() {
  const themeButtons = document.querySelectorAll(".theme-card[data-theme]");
  if (!themeButtons.length) return;

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setSavedTheme(button.dataset.theme);
      window.location.href = "game.html";
    });
  });
}

function setupRewardsPage() {
  const coinTotal = document.getElementById("coin-total");
  if (!coinTotal) return;
  coinTotal.textContent = getCoins();
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderAnswerBoard(answers, foundWords) {
  const board = document.getElementById("board");
  if (!board) return;

  board.innerHTML = "";

  answers.forEach((word) => {
    const row = document.createElement("div");
    row.className = "answer-row";

    word.split("").forEach((letter) => {
      const tile = document.createElement("div");
      tile.className = "answer-tile";

      if (foundWords.includes(word)) {
        tile.textContent = letter;
        tile.classList.add("filled");
      }

      row.appendChild(tile);
    });

    board.appendChild(row);
  });
}

function renderWheelLetters(letters, selectedIndexes) {
  const wheel = document.getElementById("letter-wheel");
  if (!wheel) return;

  wheel.innerHTML = "";

  const size = wheel.clientWidth || 280;
  const center = size / 2;
  const radius = size * 0.33;

  letters.forEach((letter, index) => {
    const angle = (Math.PI * 2 * index) / letters.length - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-node";
    button.textContent = letter;
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    button.dataset.index = String(index);

    if (selectedIndexes.includes(index)) {
      button.classList.add("selected");
    }

    wheel.appendChild(button);
  });
}

function setupGamePage() {
  const wheel = document.getElementById("letter-wheel");
  if (!wheel) return;

  const game = GAME_DATA[getSavedTheme()] || GAME_DATA.animals;

  let letters = [...game.letters];
  let selectedIndexes = [];
  let currentWord = "";
  let foundWords = [];

  const currentWordEl = document.getElementById("current-word");
  const progressEl = document.getElementById("progress-pill");
  const winOverlay = document.getElementById("win-overlay");

  function updateHeader() {
    progressEl.textContent = `${foundWords.length}/${game.answers.length}`;
    currentWordEl.textContent = currentWord ? currentWord.split("").join(" ") : "_ _ _";
  }

  function rerender() {
    renderAnswerBoard(game.answers, foundWords);
    renderWheelLetters(letters, selectedIndexes);
    attachWheelHandlers();
    updateHeader();
  }

  function resetSelection() {
    selectedIndexes = [];
    currentWord = "";
    rerender();
  }

  function finishLevel() {
    addCoins(100);
    if (winOverlay) {
      winOverlay.classList.remove("hidden");
    }
  }

  function submitCurrentWord() {
    if (!currentWord) return;

    const validWord = game.answers.includes(currentWord);
    const alreadyFound = foundWords.includes(currentWord);

    if (validWord && !alreadyFound) {
      foundWords.push(currentWord);
      addCoins(25);
      rerender();

      if (foundWords.length === game.answers.length) {
        finishLevel();
        return;
      }
    } else {
      resetSelection();
    }

    resetSelection();
  }

  function attachWheelHandlers() {
    const nodes = document.querySelectorAll(".letter-node");

    nodes.forEach((node) => {
      node.addEventListener("click", () => {
        const index = Number(node.dataset.index);
        if (selectedIndexes.includes(index)) return;

        selectedIndexes.push(index);
        currentWord += letters[index];
        rerender();
      });
    });
  }

  safeClick("clear-btn", resetSelection);

  safeClick("shuffle-btn", () => {
    letters = shuffleArray(letters);
    resetSelection();
  });

  safeClick("hint-btn", () => {
    const hiddenWord = game.answers.find((word) => !foundWords.includes(word));
    if (!hiddenWord) return alert("You already found all the words!");
    alert(`Hint: one word starts with ${hiddenWord[0]}`);
  });

  safeClick("submit-btn", submitCurrentWord);

  safeClick("play-again-btn", () => {
    window.location.reload();
  });

  rerender();
  window.addEventListener("resize", rerender);
}

setupHomePage();
setupRewardsPage();
setupGamePage();