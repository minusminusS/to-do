const defaultTasks = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const storageKey = "tasks";
const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const itemTemplate = document.getElementById("to-do__item-template");

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(storageKey);
    if (savedTasks === null) return defaultTasks;

    const tasks = JSON.parse(savedTasks);
    if (Array.isArray(tasks) && tasks.every((task) => typeof task === "string")) {
      return tasks;
    }
  } catch {
    // Если хранилище недоступно или повреждено, покажем исходный список.
  }

  return defaultTasks;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];

  itemsNamesElements.forEach((element) => {
    tasks.push(element.textContent);
  });

  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    // Если браузер запретил запись, список всё равно работает в этой вкладке.
  }
}

function createItem(item) {
  const clone = itemTemplate.content.querySelector(".to-do__item").cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");
  let previousText = item;

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    saveTasks(getTasksFromDOM());
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    const newItem = createItem(itemName);
    listElement.prepend(newItem);
    saveTasks(getTasksFromDOM());
  });

  editButton.addEventListener("click", () => {
    previousText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
    event.preventDefault();
    if (event.key === "Escape") textElement.textContent = previousText;
    textElement.blur();
    editButton.focus();
  });

  textElement.addEventListener("paste", (event) => {
    event.preventDefault();
    const selection = window.getSelection();
    if (!event.clipboardData || !selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    if (!textElement.contains(range.commonAncestorContainer)) return;
    const text = event.clipboardData.getData("text/plain").replace(/\r?\n/g, " ");
    const node = document.createTextNode(text);
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  });

  textElement.addEventListener("blur", () => {
    textElement.setAttribute("contenteditable", "false");
    textElement.textContent = textElement.textContent.trim() || previousText;
    saveTasks(getTasksFromDOM());
  });

  return clone;
}

function addTask(event) {
  event.preventDefault();
  const task = inputElement.value.trim();
  if (!task) return;

  listElement.prepend(createItem(task));
  saveTasks(getTasksFromDOM());
  formElement.reset();
  inputElement.focus();
}

formElement.addEventListener("submit", addTask);
loadTasks().forEach((item) => listElement.append(createItem(item)));
