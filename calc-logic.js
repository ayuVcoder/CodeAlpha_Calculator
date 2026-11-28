const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const buttonGrid = document.querySelector(".buttons");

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

function updateDisplay() {
  currentDisplay.textContent = currentValue;

  if (operator) {
    previousDisplay.textContent = `${previousValue} ${operatorSymbols[operator]}`;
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
  calculate();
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

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9.+\-*/]$/.test(key)) {
    event.preventDefault();
    handleInput(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleInput("=");
  } else if (key === "Escape") {
    handleInput("AC");
  } else if (key === "Backspace") {
    handleInput("Backspace");
  }
});

updateDisplay();
