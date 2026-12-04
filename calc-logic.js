const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const buttonGrid = document.querySelector(".calculator");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

const HISTORY_KEY = "calcHistory";
const MAX_HISTORY = 5;

let currentValue = "0";
let previousValue = "";
let operator = null;
let resetNext = false; // true when the next digit should start a new number

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷"
};

// Loads saved history from the browser, or starts empty
function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    return [];
  }
}

let calcHistory = loadHistory();

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(calcHistory));
  } catch (e) {
    // Storage unavailable, so history will only last until the page is closed
  }
}

function renderHistory() {
  historyList.textContent = "";

  if (calcHistory.length === 0) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "No calculations yet.";
    historyList.appendChild(empty);
    return;
  }

  calcHistory.forEach((item) => {
    const li = document.createElement("li");

    const expression = document.createElement("span");
    expression.className = "history-expression";
    expression.textContent = item.expression;

    const result = document.createElement("span");
    result.className = "history-result";
    result.textContent = item.result;

    li.append(expression, result);
    historyList.appendChild(li);
  });
}

function addToHistory(expression, result) {
  calcHistory.unshift({ expression, result });
  calcHistory = calcHistory.slice(0, MAX_HISTORY);
  saveHistory();
  renderHistory();
}

function clearHistory() {
  calcHistory = [];
  saveHistory();
  renderHistory();
}

// Adds commas to the whole-number part only, and keeps decimals and a trailing dot as typed
function formatNumber(value) {
  if (value === "Error") return value;

  const [intPart, decPart] = value.split(".");
  const sign = intPart.startsWith("-") ? "-" : "";
  const digits = intPart.replace("-", "");
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return sign + withCommas + (decPart !== undefined ? "." + decPart : "");
}

function updateDisplay() {
  const shown = formatNumber(currentValue);
  currentDisplay.textContent = shown;

  // Shrink the font as the number gets longer
  currentDisplay.classList.toggle("shrink-1", shown.length > 8);
  currentDisplay.classList.toggle("shrink-2", shown.length > 11);
  currentDisplay.classList.toggle("shrink-3", shown.length > 14);

  if (operator) {
    previousDisplay.textContent = `${formatNumber(previousValue)} ${operatorSymbols[operator]}`;
  } else {
    previousDisplay.textContent = "";
  }

  // Highlight the operator while the calculator waits for the second number
  document.querySelectorAll(".btn.op").forEach((btn) => {
    btn.classList.toggle("active", operator !== null && resetNext && btn.dataset.value === operator);
  });
}

function inputDigit(digit) {
  if (resetNext) {
    currentValue = digit;
    resetNext = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else {
    currentValue += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (resetNext) {
    currentValue = "0.";
    resetNext = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function calculate() {
  if (operator === null) return;

  const first = parseFloat(previousValue);
  const second = parseFloat(currentValue);
  let result;

  switch (operator) {
    case "+":
      result = first + second;
      break;
    case "-":
      result = first - second;
      break;
    case "*":
      result = first * second;
      break;
    case "/":
      if (second === 0) {
        currentValue = "Error";
        previousValue = "";
        operator = null;
        resetNext = true;
        return;
      }
      result = first / second;
      break;
  }

  // Rounding avoids tiny errors like 0.1 + 0.2 = 0.30000000000000004
  currentValue = String(parseFloat(result.toPrecision(12)));
  previousValue = "";
  operator = null;
  resetNext = true;
}

function chooseOperator(op) {
  if (currentValue === "Error") return;

  // If an operation is already waiting, finish it first
  if (operator !== null && !resetNext) {
    calculate();
  }

  previousValue = currentValue;
  operator = op;
  resetNext = true;
  updateDisplay();
}

function equals() {
  if (operator === null) return;

  // Build the expression before calculate() changes the values
  const expression = `${formatNumber(previousValue)} ${operatorSymbols[operator]} ${formatNumber(currentValue)}`;

  calculate();

  // Only successful results go into history, not errors
  if (currentValue !== "Error") {
    addToHistory(expression, formatNumber(currentValue));
  }

  updateDisplay();
}

function clearAll() {
  currentValue = "0";
  previousValue = "";
  operator = null;
  resetNext = false;
  updateDisplay();
}

function deleteLast() {
  if (resetNext || currentValue === "Error") return;
  currentValue = currentValue.slice(0, -1);
  if (currentValue === "" || currentValue === "-") currentValue = "0";
  updateDisplay();
}

// Flips the sign: 5 becomes -5, and -5 becomes 5
function toggleSign() {
  if (currentValue === "Error" || currentValue === "0") return;
  if (currentValue.startsWith("-")) {
    currentValue = currentValue.slice(1);
  } else {
    currentValue = "-" + currentValue;
  }
  updateDisplay();
}

// Divides the current number by 100
function percent() {
  if (currentValue === "Error") return;
  const result = parseFloat(currentValue) / 100;
  currentValue = String(parseFloat(result.toPrecision(12)));
  updateDisplay();
}

// One place that handles both button clicks and keyboard presses
function handleInput(value) {
  if (/^[0-9]$/.test(value)) {
    inputDigit(value);
  } else if (value === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(value)) {
    chooseOperator(value);
  } else if (value === "=") {
    equals();
  } else if (value === "AC") {
    clearAll();
  } else if (value === "negate") {
    toggleSign();
  } else if (value === "percent") {
    percent();
  } else if (value === "Backspace") {
    deleteLast();
  }
}

// Button clicks
buttonGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  handleInput(button.dataset.value);
});

// Clear history button
clearHistoryBtn.addEventListener("click", clearHistory);

// Flashes the on-screen button that matches a key press
function flashButton(value) {
  const button = document.querySelector(`[data-value="${value}"]`);
  if (!button) return;
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 120);
}

// Keyboard support, with a flash on the matching on-screen button
document.addEventListener("keydown", (event) => {
  const key = event.key;
  let value = null;

  if (/^[0-9.+\-*/]$/.test(key)) {
    value = key;
  } else if (key === "Enter" || key === "=") {
    value = "=";
  } else if (key === "Escape") {
    value = "AC";
  } else if (key === "Backspace") {
    value = "Backspace";
  }

  if (value === null) return;

  event.preventDefault();
  flashButton(value);
  handleInput(value);
});

updateDisplay();
renderHistory();
