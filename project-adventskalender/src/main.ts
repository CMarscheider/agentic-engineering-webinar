import "./style.css";
import doorsData from "./data/doors.json";
import {
  DOOR_COUNT,
  SOLVED_KEY,
  type Door,
  type DoorState,
  type KeyValueStorage,
  createMemoryStorage,
  availableUpTo,
  doorState,
  loadOrCreateOrder,
  loadSolved,
  resetProgress,
  saveSolved,
} from "./game/logic";
import { rewardSvg } from "./game/rewards";

const doors = doorsData as Door[];
const doorByDay = new Map(doors.map((door) => [door.day, door]));

/** Larger tiles make the grid irregular. Door 24 is always the biggest. */
const SIZE_CLASS: Record<number, string> = {
  24: "door--xl",
  6: "door--wide",
  12: "door--wide",
  18: "door--wide",
  9: "door--tall",
  15: "door--tall",
};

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

const persistent = usableStorage(() => localStorage);
const session = usableStorage(() => sessionStorage);

const solved = loadSolved(persistent);
const order = loadOrCreateOrder(session);

const grid = requireElement<HTMLElement>("grid");
const progress = requireElement<HTMLElement>("progress");
const resetButton = requireElement<HTMLButtonElement>("reset");
const dialog = requireElement<HTMLDialogElement>("task");
const taskTitle = requireElement<HTMLElement>("task-title");
const taskQuestion = requireElement<HTMLElement>("task-question");
const taskOptions = requireElement<HTMLElement>("task-options");
const taskFeedback = requireElement<HTMLElement>("task-feedback");
const taskReward = requireElement<HTMLElement>("task-reward");
const taskClose = requireElement<HTMLButtonElement>("task-close");

let activeDay: number | null = null;

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

function renderGrid(): void {
  const maxDay = availableUpTo(new Date());
  grid.replaceChildren(
    ...order.map((day) => {
      const state = doorState(day, solved, maxDay);
      const button = document.createElement("button");
      button.type = "button";
      button.className = ["door", `door--${state}`, SIZE_CLASS[day] ?? ""]
        .filter(Boolean)
        .join(" ");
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
  progress.textContent = `Gelöst: ${solved.size} von ${DOOR_COUNT}`;
}

function openTask(day: number): void {
  const door = doorByDay.get(day);
  if (!door || doorState(day, solved, availableUpTo(new Date())) !== "open") return;

  activeDay = day;
  taskTitle.textContent = `Türchen ${day}`;
  taskQuestion.textContent = door.question;
  taskFeedback.textContent = "";
  taskReward.hidden = true;
  taskReward.replaceChildren();

  taskOptions.replaceChildren(
    ...door.options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = option;
      button.addEventListener("click", () => answer(index));
      return button;
    }),
  );

  dialog.showModal();
}

function answer(index: number): void {
  if (activeDay === null) return;
  const door = doorByDay.get(activeDay);
  if (!door) return;

  if (index !== door.correctIndex) {
    taskFeedback.textContent = "Leider nicht richtig. Versuch es noch einmal.";
    return;
  }

  solved.add(activeDay);
  saveSolved(persistent, solved);

  taskFeedback.textContent = "Richtig! Das Türchen ist gelöst.";
  for (const option of taskOptions.querySelectorAll<HTMLButtonElement>("button")) {
    option.disabled = true;
  }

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
  taskClose.focus();
}

dialog.addEventListener("close", () => {
  const day = activeDay;
  activeDay = null;
  renderGrid();
  // Re-rendering replaces the buttons, so move focus back to the door that was opened.
  if (day !== null) {
    grid.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
  }
});

taskClose.addEventListener("click", () => dialog.close());

resetButton.addEventListener("click", () => {
  if (!window.confirm("Fortschritt wirklich zurücksetzen?")) return;
  resetProgress(persistent);
  solved.clear();
  renderGrid();
});

// Keep several open tabs in sync: another tab may have solved or reset doors.
window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== SOLVED_KEY) return;
  solved.clear();
  for (const day of loadSolved(persistent)) solved.add(day);
  renderGrid();
});

renderGrid();
