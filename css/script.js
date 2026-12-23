/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text, tap a card and replay a movement
  4. Card 1          make the sad page pretty
  5. Card 2          paint the page
  6. Card 3          pick a color and a hat
  7. Card 4          with or without CSS
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "That’s CSS." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const sadPage = document.querySelector("#sad-page");
const paintButton = document.querySelector("#paint-button");
const colorButtons = [...document.querySelectorAll(".color-button")];
const hatButton = document.querySelector("#hat-button");
const sideButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [sadCard, paintCard, styleCard, sideCard, questionCard] = cards;
const closedCards = cards.filter((card) => card.classList.contains("box-closed"));
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
const sideTexts = {
  without: "Works, but looks boring",
  with: "Same page, nice look",
};
let currentCard = 0;
let stuckTimer;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  const startCard = currentCard;
  const scrollThere = () => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  };
  const scrollAgainIfStuck = () => {
    if (currentCard === startCard) scrollThere();
  };
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  clearTimeout(stuckTimer);
  setTimeout(scrollThere, 50);
  stuckTimer = setTimeout(scrollAgainIfStuck, 600);
}

function showCard(number) {
  currentCard = number;
  cards[number].classList.add("seen");
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  showCard(cards.indexOf(card));
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.isIntersecting) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));

addEventListener("keydown", (event) => {
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function tapCard(card, text) {
  card.classList.add("tapped");
  card.classList.remove("box-closed");
  replayMovement(card.querySelector(".scene"), "hop");
  writeText(card, text);
  finishCard(card);
}

function cheerUpPage() {
  tapCard(sadCard, "That’s CSS.");
}

sadPage.addEventListener("click", cheerUpPage);

function paintPage() {
  tapCard(paintCard, "The page is blue now.");
}

paintButton.addEventListener("click", paintPage);

function finishStyle() {
  replayMovement(styleCard.querySelector(".scene"), "hop");
  writeText(styleCard, "Same duck. New look.");
  finishCard(styleCard);
}

function paintDuck(chosenButton) {
  styleCard.dataset.paint = chosenButton.dataset.paint;
  colorButtons.forEach((button) => button.setAttribute("aria-pressed", button === chosenButton));
  finishStyle();
}

function switchHat() {
  const hatIsOn = styleCard.dataset.hat === "on";
  styleCard.dataset.hat = hatIsOn ? "off" : "on";
  hatButton.setAttribute("aria-pressed", !hatIsOn);
  finishStyle();
}

colorButtons.forEach((button) => button.addEventListener("click", () => paintDuck(button)));
hatButton.addEventListener("click", switchHat);

function showSide(side) {
  sideCard.dataset.side = side;
  sideButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.side === side));
  writeText(sideCard, sideTexts[side]);
  finishCard(sideCard);
}

sideButtons.forEach((button) => button.addEventListener("click", () => showSide(button.dataset.side)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  tapCard(questionCard, isRight ? "Right! Size is about looks." : "Nope. Size is about looks.");
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen", "tapped");
    card.querySelector(".scene")?.classList.remove("hop");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  closedCards.forEach((card) => card.classList.add("box-closed"));
  delete styleCard.dataset.paint;
  delete styleCard.dataset.hat;
  [...colorButtons, hatButton].forEach((button) => button.setAttribute("aria-pressed", false));
  delete sideCard.dataset.side;
  sideButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
