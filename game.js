const GRID_WIDTH = 60,
  GRID_HEIGHT = 28;
const CELL_WIDTH = 14,
  CELL_HEIGHT = 20;
const HUD_HEIGHT = 120,
  HUD_LINE_HEIGHT = 22;
const GROUND_Y = GRID_HEIGHT - 1;
const ROOT_X = GRID_WIDTH >> 1;
const DIRECTION_COUNT = 8;
const MAX_SENTENCE_LENGTH = 6000;
const AXIOM = "FB";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = GRID_WIDTH * CELL_WIDTH;
canvas.height = GRID_HEIGHT * CELL_HEIGHT + HUD_HEIGHT;

const DIRECTIONS = [
  { dx: 0, dy: -1, char: "|" },
  { dx: 1, dy: -1, char: "/" },
  { dx: 1, dy: 0, char: "_" },
  { dx: 1, dy: 1, char: "\\" },
  { dx: 0, dy: 1, char: "|" },
  { dx: -1, dy: 1, char: "/" },
  { dx: -1, dy: 0, char: "_" },
  { dx: -1, dy: -1, char: "\\" },
];

const RULES = [
  { name: "Reach", rule: "FFB" },
  { name: "Fork", rule: "F[+B][-B]" },
  { name: "Trident", rule: "F[+B][B][-B]" },
];

let sentence = AXIOM,
  plant,
  generation = 0,
  choices,
  selected = 0;

const inGarden = (x, y) => x >= 0 && x < GRID_WIDTH && y >= 0 && y < GROUND_Y;

function tracePlant(text) {
  const grid = Array.from({ length: GROUND_Y }, () =>
    Array(GRID_WIDTH).fill(null),
  );
  const buds = [];
  const stack = [];
  let x = ROOT_X,
    y = GROUND_Y,
    direction = 0;

  for (const symbol of text) {
    if (symbol === "F") {
      x += DIRECTIONS[direction].dx;
      y += DIRECTIONS[direction].dy;
      if (inGarden(x, y) && !grid[y][x])
        grid[y][x] = { char: DIRECTIONS[direction].char, leaf: false };
    } else if (symbol === "B") {
      buds.push({
        x: x + DIRECTIONS[direction].dx,
        y: y + DIRECTIONS[direction].dy,
      });
    } else if (symbol === "+") {
      direction = (direction + 1) % DIRECTION_COUNT;
    } else if (symbol === "-") {
      direction = (direction + DIRECTION_COUNT - 1) % DIRECTION_COUNT;
    } else if (symbol === "[") {
      stack.push({ x, y, direction });
    } else if (symbol === "]") {
      ({ x, y, direction } = stack.pop());
    }
  }

  for (const bud of buds)
    if (inGarden(bud.x, bud.y) && !grid[bud.y][bud.x])
      grid[bud.y][bud.x] = { char: "*", leaf: true };

  const size = grid.flat().filter(Boolean).length;
  return { grid, size };
}

function makeChoice(name, rule) {
  const nextSentence = sentence.replaceAll("B", rule);
  const tooLarge = nextSentence.length > MAX_SENTENCE_LENGTH;
  return {
    name,
    rule,
    sentence: nextSentence,
    plant: tooLarge ? plant : tracePlant(nextSentence),
    tooLarge,
  };
}

function offerChoices() {
  choices = RULES.map((gene) => makeChoice(gene.name, gene.rule));
}

function grow() {
  const choice = choices[selected];
  if (choice.tooLarge) return;
  sentence = choice.sentence;
  plant = choice.plant;
  generation++;
  offerChoices();
}

function drawChar(char, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillText(
    char,
    x * CELL_WIDTH + CELL_WIDTH / 2,
    y * CELL_HEIGHT + CELL_HEIGHT / 2,
  );
}

function cellColor(cell, isNew) {
  if (isNew) return cell.leaf ? "#7a9" : "#576";
  return cell.leaf ? "#9f5" : "#a07a50";
}

function draw() {
  const preview = choices[selected].plant;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "18px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let x = 0; x < GRID_WIDTH; x++) {
    drawChar(x % 3 ? "=" : "~", x, GROUND_Y, "#4a3520");
    for (let y = 0; y < GROUND_Y; y++) {
      const cell = preview.grid[y][x];
      if (cell) drawChar(cell.char, x, y, cellColor(cell, !plant.grid[y][x]));
    }
  }

  ctx.textAlign = "left";
  ctx.font = "16px monospace";
  const top = GRID_HEIGHT * CELL_HEIGHT + 18;
  ctx.fillStyle = "#fff";
  ctx.fillText(
    `Generation ${generation}   Size ${plant.size}   1-3 preview, Enter to grow`,
    10,
    top,
  );
  choices.forEach((choice, index) => {
    const status = choice.tooLarge ? "too large" : `size ${choice.plant.size}`;
    ctx.fillStyle = index === selected ? "#ff0" : "#ccc";
    ctx.fillText(
      `${index === selected ? ">" : " "} ${index + 1} ${choice.name.padEnd(11)}${choice.rule.padEnd(22)}${status}`,
      10,
      top + HUD_LINE_HEIGHT * (index + 1),
    );
  });
}

addEventListener("keydown", (event) => {
  if (event.code.startsWith("Digit")) {
    const index = Number(event.code.slice(5)) - 1;
    if (choices[index]) selected = index;
  } else if (event.code === "Enter" || event.code === "Space") {
    event.preventDefault();
    grow();
  }
  draw();
});

plant = tracePlant(sentence);
offerChoices();
draw();
