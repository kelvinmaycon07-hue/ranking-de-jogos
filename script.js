// Jogos disponíveis. "base" é a quantidade inicial de anúncios exibida no card.
// Para usar as capas reais, salve as imagens na pasta /images com estes nomes.
const GAMES = [
  { id: "pubg",     name: "PUBG",                 base: 5,  img: "images/pubg.jpg",     fallback: "linear-gradient(160deg,#c9772b,#3b2a1c)" },
  { id: "lol",      name: "League of Legends",    base: 8,  img: "images/lol.jpg",      fallback: "linear-gradient(160deg,#1fb5c9,#1b2a5c)" },
  { id: "cs2",      name: "Counter-Strike 2",     base: 6,  img: "images/cs2.jpg",      fallback: "linear-gradient(160deg,#f2a03a,#1d2433)" },
  { id: "warzone",  name: "Call of Duty Warzone", base: 4,  img: "images/warzone.jpg",  fallback: "linear-gradient(160deg,#6c7480,#1f2328)" },
  { id: "valorant", name: "Valorant",             base: 7,  img: "images/valorant.jpg", fallback: "linear-gradient(160deg,#ff4655,#1b2230)" },
  { id: "csgo",     name: "CS:GO",                base: 12, img: "images/csgo.jpg",     fallback: "linear-gradient(160deg,#4a6a8f,#10151d)" },
];

const STORAGE_KEY = "cowboy-jogos-anuncios";

const $ = (sel) => document.querySelector(sel);
const gamesEl = $("#games");
const publishDialog = $("#publish-dialog");
const adsDialog = $("#ads-dialog");
const gameSelect = $("#game");
const toastEl = $("#toast");

let ads = loadAds();
let currentGameId = null;

function loadAds() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveAds() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ads));
  } catch {
    /* sem armazenamento disponível: os anúncios valem só nesta sessão */
  }
}

const countFor = (game) => game.base + ads.filter((a) => a.gameId === game.id).length;

function renderGames() {
  gamesEl.innerHTML = "";
  GAMES.forEach((game) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.style.setProperty("--img", `url("${game.img}")`);
    card.style.setProperty("--fallback", game.fallback);

    const total = countFor(game);
    card.innerHTML = `
      <span class="card__name"></span>
      <span class="card__count">${total} ${total === 1 ? "anúncio" : "anúncios"}</span>`;
    card.querySelector(".card__name").textContent = game.name;

    card.addEventListener("click", () => openAds(game.id));
    gamesEl.appendChild(card);
  });
}

function fillSelect(selectedId) {
  gameSelect.innerHTML = GAMES.map((g) => `<option value="${g.id}">${g.name}</option>`).join("");
  if (selectedId) gameSelect.value = selectedId;
}

function openPublish(gameId) {
  fillSelect(gameId);
  publishDialog.showModal();
  $("#nick").focus();
}

function openAds(gameId) {
  currentGameId = gameId;
  const game = GAMES.find((g) => g.id === gameId);
  $("#ads-title").textContent = `Anúncios de ${game.name}`;

  const list = $("#ads-list");
  list.innerHTML = "";
  const gameAds = ads.filter((a) => a.gameId === gameId);

  if (!gameAds.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Você ainda não publicou anúncios para este jogo.";
    list.appendChild(li);
  }

  gameAds.forEach((ad) => {
    const li = document.createElement("li");
    const nick = document.createElement("strong");
    const msg = document.createElement("span");
    nick.textContent = ad.nick;
    msg.textContent = ad.message;
    li.append(nick, msg);
    list.appendChild(li);
  });

  adsDialog.showModal();
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2500);
}

// Eventos
$("#open-publish").addEventListener("click", () => openPublish());

$("#ads-publish").addEventListener("click", () => {
  adsDialog.close();
  openPublish(currentGameId);
});

document.querySelectorAll("[data-close]").forEach((btn) =>
  btn.addEventListener("click", () => btn.closest("dialog").close())
);

$("#publish-form").addEventListener("submit", (event) => {
  event.preventDefault();
  ads.push({
    gameId: gameSelect.value,
    nick: $("#nick").value.trim(),
    message: $("#message").value.trim(),
  });
  saveAds();
  renderGames();
  event.target.reset();
  publishDialog.close();
  showToast("Anúncio publicado!");
});

renderGames();