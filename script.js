const currentDisplay = document.querySelector("#current");
const previousDisplay = document.querySelector("#previous");
const buttons = document.querySelector(".keys");

let currentValue = "0";
let previousValue = null;
let operator = null;
let shouldReset = false;
let justEvaluated = false;

function render() {
  currentDisplay.textContent = currentValue;
  previousDisplay.textContent = previousValue !== null && operator
    ? `${formatNumber(previousValue)} ${operator}`
    : "";
  buttons.querySelectorAll("[data-operator]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.operator === operator && !shouldReset));
  });
}

function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number)
    ? String(Number(number.toPrecision(11)))
    : "Error";
}

function enterDigit(digit) {
  if (currentValue === "Error" || shouldReset || justEvaluated) {
    currentValue = digit;
    shouldReset = false;
    justEvaluated = false;
  } else if (currentValue.replace("-", "").length < 14) {
    currentValue = currentValue === "0" ? digit : currentValue + digit;
  }
  render();
}

function enterDecimal() {
  if (currentValue === "Error" || shouldReset || justEvaluated) {
    currentValue = "0.";
    shouldReset = false;
    justEvaluated = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  render();
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+": return left + right;
    case "−": return left - right;
    case "×": return left * right;
    case "÷": return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function chooseOperator(nextOperator) {
  if (currentValue === "Error") return;
  const input = Number(currentValue);

  if (operator && !shouldReset) {
    const result = calculate(Number(previousValue), input, operator);
    currentValue = formatNumber(result);
    if (currentValue === "Error") {
      previousValue = null;
      operator = null;
      shouldReset = false;
      render();
      return;
    }
  }

  previousValue = currentValue;
  operator = nextOperator;
  shouldReset = true;
  justEvaluated = false;
  render();
}

function equals() {
  if (!operator || previousValue === null || currentValue === "Error") return;
  const result = calculate(Number(previousValue), Number(currentValue), operator);
  previousDisplay.textContent = `${formatNumber(previousValue)} ${operator} ${currentValue} =`;
  currentValue = formatNumber(result);
  previousValue = null;
  operator = null;
  shouldReset = true;
  justEvaluated = true;
  render();
  if (currentValue !== "Error") {
    previousDisplay.textContent = `${formatNumber(currentValue === "Error" ? 0 : result)} =`;
  }
}

function clear() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  shouldReset = false;
  justEvaluated = false;
  render();
}

function handleAction(action) {
  if (action === "clear") clear();
  if (action === "equals") equals();
  if (action === "decimal") enterDecimal();
  if (action === "backspace") {
    if (currentValue !== "Error" && !shouldReset && !justEvaluated) {
      currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
      if (currentValue === "-") currentValue = "0";
      render();
    }
  }
  if (action === "sign" && currentValue !== "Error") {
    if (Number(currentValue) !== 0) currentValue = currentValue.startsWith("-") ? currentValue.slice(1) : `-${currentValue}`;
    render();
  }
  if (action === "percent" && currentValue !== "Error") {
    currentValue = formatNumber(Number(currentValue) / 100);
    render();
  }
}

buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.digit !== undefined) enterDigit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action) handleAction(button.dataset.action);
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) enterDigit(event.key);
  else if (event.key === ".") enterDecimal();
  else if (event.key === "Enter" || event.key === "=") { event.preventDefault(); equals(); }
  else if (event.key === "Backspace") handleAction("backspace");
  else if (event.key === "Escape") clear();
  else if (event.key === "%") handleAction("percent");
  else if (event.key === "+" || event.key === "-") chooseOperator(event.key === "+" ? "+" : "−");
  else if (event.key === "*" || event.key === "x" || event.key === "X") chooseOperator("×");
  else if (event.key === "/") { event.preventDefault(); chooseOperator("÷"); }
});

render();
