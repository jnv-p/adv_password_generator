
const slider = document.querySelector("[data-lengthSlider]");
const lengthLabel = document.querySelector("[data-lengthNumber]");
const passwordField = document.querySelector("[data-passwordDisplay]");
const copyBtn = document.querySelector("[data-copy]");
const copyMsg = document.querySelector("[data-copyMsg]");
const generateBtn = document.querySelector(".generateButton");

const checks = {
  upper: document.querySelector("#uppercase"),
  lower: document.querySelector("#lowercase"),
  number: document.querySelector("#numbers"),
  symbol: document.querySelector("#symbols"),
};

const strengthFill = document.querySelector(".strength-fill");
const strengthText = document.querySelector(".strength-text");

const presets = document.querySelectorAll("[data-preset]");

const CHARSETS = {
  upper: () => String.fromCharCode(rand(65, 91)),
  lower: () => String.fromCharCode(rand(97, 123)),
  number: () => rand(0, 10),
  symbol: () => SYMBOLS[rand(0, SYMBOLS.length)],
};

const SYMBOLS = "~`!@#$%^&*()_-+={[}]|:;\"<,>.?/";

const PRESET_CONFIG = {
  easy: { length: 8, upper: false, lower: true, number: true, symbol: false },
  strong: { length: 12, upper: true, lower: true, number: true, symbol: false },
  ultra: { length: 16, upper: true, lower: true, number: true, symbol: true },
};

let state = {
  length: 12,
  password: "",
};


updateSlider();
updateStrength(0);


function rand(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rand(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

function generatePassword() {
  const activeTypes = Object.keys(checks).filter(
    (key) => checks[key].checked
  );

  if (!activeTypes.length) return "";

  const length = Math.max(state.length, activeTypes.length);
  let result = [];

  activeTypes.forEach((type) => {
    result.push(CHARSETS[type]());
  });

  while (result.length < length) {
    const type = activeTypes[rand(0, activeTypes.length)];
    result.push(CHARSETS[type]());
  }

  return shuffle(result);
}

function calculateStrength() {
  let score = 0;

  const typesSelected = Object.values(checks).filter(c => c.checked).length;

  score += Math.min(state.length * 4, 40);
  score += typesSelected * 15;

  return Math.min(score, 100);
}

function updateStrength(score) {
  strengthFill.style.width = `${score}%`;

  if (score < 40) {
    strengthFill.style.background = "var(--danger)";
    strengthText.textContent = "Weak";
  } else if (score < 70) {
    strengthFill.style.background = "var(--warning)";
    strengthText.textContent = "Medium";
  } else {
    strengthFill.style.background = "var(--safe)";
    strengthText.textContent = "Strong";
  }
}


function updateSlider() {
  slider.value = state.length;
  lengthLabel.textContent = state.length;
}

slider.addEventListener("input", (e) => {
  state.length = Number(e.target.value);
  updateSlider();
});

generateBtn.addEventListener("click", () => {
  state.password = generatePassword();
  passwordField.value = state.password;
  updateStrength(calculateStrength());
});

copyBtn.addEventListener("click", async () => {
  if (!passwordField.value) return;

  await navigator.clipboard.writeText(passwordField.value);
  copyMsg.classList.add("active");

  setTimeout(() => copyMsg.classList.remove("active"), 1500);
});

presets.forEach((btn) => {
  btn.addEventListener("click", () => {
    const config = PRESET_CONFIG[btn.dataset.preset];

    state.length = config.length;
    Object.keys(checks).forEach(
      (key) => (checks[key].checked = config[key])
    );

    updateSlider();
  });
});
