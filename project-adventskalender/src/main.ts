import "./style.css";
import doorsData from "./data/doors.json";
import {
  DATE_LOCK_KEY,
  DOOR_COUNT,
  FINALE_DAY,
  PROGRESS_KEY,
  type Door,
  type DoorState,
  type KeyValueStorage,
  type MultipleChoiceDoor,
  type Progress,
  type SpeedclickDoor,
  type TextDoor,
  availableUpTo,
  createMemoryStorage,
  doorState,
  loadDateLock,
  loadOrCreateOrder,
  loadProgress,
  resetProgress,
  saveDateLock,
  saveProgress,
  shuffleDays,
} from "./game/logic";
import { isCorrectText } from "./game/answers";
import { judgeClick } from "./game/speedclick";
import { rewardSvg } from "./game/rewards";

const doors = doorsData as Door[];
const doorByDay = new Map(doors.map((door) => [door.day, door]));

const STATE_LABEL: Record<DoorState, string> = {
  locked: "gesperrt",
  open: "offen",
  solved: "gelöst",
};

/** Falls back to memory when the browser blocks site storage, so the game still renders. */
function usableStorage(get: () => Storage): KeyValueStorage {
  try {
    const storage = get();
    const probe = "adventskalender.probe";
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    return storage;
  } catch {
    return createMemoryStorage();
  }
}

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

const persistent = usableStorage(() => localStorage);
const session = usableStorage(() => sessionStorage);

let progress: Progress = loadProgress(persistent);
let dateLockEnabled = loadDateLock(persistent);
const order = loadOrCreateOrder(session);

const grid = requireElement<HTMLElement>("grid");
const progressLabel = requireElement<HTMLElement>("progress");
const dateLockInput = requireElement<HTMLInputElement>("date-lock");
const finaleOpenButton = requireElement<HTMLButtonElement>("finale-open");
const resetButton = requireElement<HTMLButtonElement>("reset");
const dialog = requireElement<HTMLDialogElement>("task");
const taskTitle = requireElement<HTMLElement>("task-title");
const taskQuestion = requireElement<HTMLElement>("task-question");
const taskBody = requireElement<HTMLElement>("task-options");
const taskFeedback = requireElement<HTMLElement>("task-feedback");
const taskReward = requireElement<HTMLElement>("task-reward");
const taskClose = requireElement<HTMLButtonElement>("task-close");
const finale = requireElement<HTMLDialogElement>("finale");
const finaleSnow = requireElement<HTMLElement>("finale-snow");
const finaleBaubles = requireElement<HTMLElement>("finale-baubles");
const finaleClose = requireElement<HTMLButtonElement>("finale-close");

let activeDay: number | null = null;
let pendingFinale = false;
let timer: number | null = null;

let renderedMaxDay = -1;

/** Highest door available today, or all doors when the date rule is switched off. */
function currentMaxDay(): number {
  return availableUpTo(new Date(), dateLockEnabled);
}

function renderGrid(): void {
  const maxDay = currentMaxDay();
  renderedMaxDay = maxDay;
  grid.replaceChildren(
    ...order.map((day) => {
      const state = doorState(day, progress.solved, maxDay);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `door door--${state}`;
      button.dataset.day = String(day);
      button.disabled = state === "locked";
      button.setAttribute("aria-label", `Türchen ${day}, ${STATE_LABEL[state]}`);

      const number = document.createElement("span");
      number.className = "door__number";
      number.textContent = String(day);

      const label = document.createElement("span");
      label.className = "door__state";
      label.textContent = STATE_LABEL[state];

      button.append(number, label);
      button.addEventListener("click", () => openTask(day));
      return button;
    }),
  );
  progressLabel.textContent = `Gelöst: ${progress.solved.size} von ${DOOR_COUNT}`;
  finaleOpenButton.hidden = !progress.solved.has(FINALE_DAY);
}

function showFeedback(text: string, success = false): void {
  taskFeedback.textContent = text;
  taskFeedback.classList.toggle("is-success", success);
}

function makeButton(text: string, className: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function stopTimer(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

function openTask(day: number): void {
  const door = doorByDay.get(day);
  if (!door || doorState(day, progress.solved, currentMaxDay()) !== "open") return;

  activeDay = day;
  taskTitle.textContent = `Türchen ${day}`;
  taskQuestion.textContent = door.question;
  showFeedback("");
  taskReward.hidden = true;
  taskReward.replaceChildren();

  switch (door.type) {
    case "mc":
      renderMultipleChoice(door);
      break;
    case "text":
      renderText(door);
      break;
    case "speedclick":
      renderSpeedclickIntro(door);
      break;
  }

  dialog.showModal();
}

function renderMultipleChoice(door: MultipleChoiceDoor): void {
  taskBody.replaceChildren(
    ...door.options.map((option, index) =>
      makeButton(option, "option", () => {
        if (index === door.correctIndex) {
          completeTask(door);
        } else {
          showFeedback("Leider nicht richtig. Versuch es noch einmal.");
        }
      }),
    ),
  );
}

function renderText(door: TextDoor): void {
  const form = document.createElement("form");
  form.className = "task__form";

  const label = document.createElement("label");
  label.htmlFor = "answer-input";
  label.textContent = "Deine Antwort";

  const input = document.createElement("input");
  input.id = "answer-input";
  input.type = "text";
  input.autocomplete = "off";
  input.required = true;

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "task__submit";
  submit.textContent = "Prüfen";

  form.append(label, input, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isCorrectText(input.value, door.answers)) {
      completeTask(door);
    } else {
      showFeedback("Leider nicht richtig. Versuch es noch einmal.");
    }
  });

  taskBody.replaceChildren(form);
  input.focus();
}

function renderSpeedclickIntro(door: SpeedclickDoor): void {
  taskBody.replaceChildren(
    makeButton(`Mit Zeitlimit (${door.timeLimitSeconds} Sekunden)`, "task__submit", () =>
      startSpeedclick(door, door.timeLimitSeconds),
    ),
    makeButton("Ohne Zeitlimit spielen", "task__secondary", () => startSpeedclick(door, null)),
  );
}

function startSpeedclick(door: SpeedclickDoor, limitSeconds: number | null): void {
  stopTimer();
  const total = door.giftCount;
  let expected = 1;

  const status = document.createElement("div");
  status.className = "task__status";
  const next = document.createElement("span");
  next.textContent = `Nächstes Geschenk: 1`;
  const clock = document.createElement("span");
  clock.textContent = limitSeconds === null ? "Ohne Zeitlimit" : `Zeit: ${limitSeconds} s`;
  status.append(next, clock);

  const board = document.createElement("div");
  board.className = "gifts";
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", "Geschenke");

  const gifts = shuffleDays(Array.from({ length: total }, (_, i) => i + 1)).map((label) => {
    const gift = document.createElement("button");
    gift.type = "button";
    gift.className = "gift";
    gift.setAttribute("aria-label", `Geschenk ${label}`);
    gift.innerHTML = rewardSvg("gift");
    const number = document.createElement("span");
    number.className = "gift__number";
    number.textContent = String(label);
    gift.append(number);
    gift.addEventListener("click", () => handleGift(label, gift));
    return gift;
  });
  board.append(...gifts);

  // Arrow keys move focus between gifts, Enter or Space clicks the focused one.
  board.addEventListener("keydown", (event) => {
    const current = gifts.indexOf(document.activeElement as HTMLButtonElement);
    if (current === -1) return;
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    gifts[(current + step + total) % total].focus();
  });

  taskBody.replaceChildren(status, board);

  function fail(message: string): void {
    stopTimer();
    gifts.forEach((gift) => (gift.disabled = true));
    showFeedback(message);
    taskBody.append(makeButton("Nochmal", "task__submit", () => startSpeedclick(door, limitSeconds)));
  }

  function handleGift(label: number, gift: HTMLButtonElement): void {
    const result = judgeClick(expected, label, total);
    if (result === "wrong") {
      fail("Falsche Reihenfolge. Versuch es noch einmal.");
      return;
    }
    gift.disabled = true;
    gift.classList.add("is-done");
    if (result === "done") {
      completeTask(door);
      return;
    }
    expected += 1;
    next.textContent = `Nächstes Geschenk: ${expected}`;
  }

  if (limitSeconds !== null) {
    const deadline = Date.now() + limitSeconds * 1000;
    timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      clock.textContent = `Zeit: ${remaining} s`;
      if (remaining === 0) fail("Die Zeit ist abgelaufen.");
    }, 250);
  }
}

function completeTask(door: Door): void {
  stopTimer();
  // The door may have been locked or solved in another tab while this dialog was open.
  if (doorState(door.day, progress.solved, currentMaxDay()) !== "open") {
    showFeedback("Dieses Türchen ist nicht mehr offen. Bitte schließe das Fenster.");
    taskBody.replaceChildren();
    return;
  }
  progress.solved.add(door.day);
  saveProgress(persistent, progress);

  showFeedback("Richtig! Das Türchen ist gelöst.", true);
  taskBody.replaceChildren();

  const reward = document.createElement("div");
  reward.className = "reward";
  const icon = document.createElement("div");
  icon.className = "reward__icon";
  icon.innerHTML = rewardSvg(door.rewardIcon);
  const text = document.createElement("p");
  text.textContent = door.reward;
  reward.append(icon, text);
  taskReward.replaceChildren(reward);
  taskReward.hidden = false;

  pendingFinale = door.day === FINALE_DAY && !progress.finaleSeen;
  taskClose.focus();
}

function openFinale(): void {
  progress.finaleSeen = true;
  saveProgress(persistent, progress);
  finale.showModal();
  finaleClose.focus();
}

function buildFinaleLayers(): void {
  const flakes = Array.from({ length: 60 }, () => {
    const flake = document.createElement("span");
    flake.className = "snow";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${6 + Math.random() * 6}s`;
    flake.style.animationDelay = `${-Math.random() * 10}s`;
    flake.style.width = flake.style.height = `${4 + Math.random() * 6}px`;
    return flake;
  });
  finaleSnow.replaceChildren(...flakes);

  const baubles = Array.from({ length: 8 }, () => {
    const bauble = document.createElement("span");
    bauble.className = "bauble";
    bauble.innerHTML = rewardSvg("bauble");
    bauble.style.left = `${5 + Math.random() * 90}%`;
    bauble.style.animationDuration = `${9 + Math.random() * 6}s`;
    bauble.style.animationDelay = `${-Math.random() * 12}s`;
    return bauble;
  });
  finaleBaubles.replaceChildren(...baubles);
}

dialog.addEventListener("close", () => {
  stopTimer();
  const day = activeDay;
  activeDay = null;
  renderGrid();
  // Re-rendering replaces the buttons, so move focus back to the door that was opened.
  if (day !== null) {
    grid.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
  }
  if (pendingFinale) {
    pendingFinale = false;
    openFinale();
  }
});

taskClose.addEventListener("click", () => dialog.close());
finaleOpenButton.addEventListener("click", () => openFinale());
finaleClose.addEventListener("click", () => finale.close());

resetButton.addEventListener("click", () => {
  if (!window.confirm("Fortschritt wirklich zurücksetzen?")) return;
  resetProgress(persistent);
  progress = loadProgress(persistent);
  renderGrid();
});

dateLockInput.addEventListener("change", () => {
  dateLockEnabled = dateLockInput.checked;
  saveDateLock(persistent, dateLockEnabled);
  renderGrid();
});

// Keep several open tabs in sync: another tab may have solved or reset doors.
window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== PROGRESS_KEY && event.key !== DATE_LOCK_KEY) return;
  progress = loadProgress(persistent);
  dateLockEnabled = loadDateLock(persistent);
  dateLockInput.checked = dateLockEnabled;
  renderGrid();
});

dateLockInput.checked = dateLockEnabled;
buildFinaleLayers();
renderGrid();

// A tab left open across midnight must unlock the new day without a reload.
window.setInterval(() => {
  if (currentMaxDay() !== renderedMaxDay) renderGrid();
}, 60_000);
