const GRID_WIDTH = 60,
  GRID_HEIGHT = 28;
const CELL_WIDTH = 14,
  CELL_HEIGHT = 20;
const GROUND_Y = GRID_HEIGHT - 1;
const ROOT_X = GRID_WIDTH >> 1;
const DIRECTION_COUNT = 8;
const AXIOM = "FFFF[+FFFF[+FF][-FF]][-FFFF[+FF][-FF]]FFFF[+FFF][-FFF]FF";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = GRID_WIDTH * CELL_WIDTH;
canvas.height = GRID_HEIGHT * CELL_HEIGHT;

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

const inGarden = (x, y) => x >= 0 && x < GRID_WIDTH && y >= 0 && y < GROUND_Y;

function tracePlant(text) {
  const grid = Array.from({ length: GROUND_Y }, () =>
    Array(GRID_WIDTH).fill(null),
  );
  const stack = [];
  let x = ROOT_X,
    y = GROUND_Y,
    direction = 0;

  for (const symbol of text) {
    if (symbol === "F") {
      x += DIRECTIONS[direction].dx;
      y += DIRECTIONS[direction].dy;
      if (inGarden(x, y) && !grid[y][x])
        grid[y][x] = { char: DIRECTIONS[direction].char };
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
  return { grid };
}

function drawChar(char, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillText(
    char,
    x * CELL_WIDTH + CELL_WIDTH / 2,
    y * CELL_HEIGHT + CELL_HEIGHT / 2,
  );
}

function draw(plant) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "18px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let x = 0; x < GRID_WIDTH; x++) {
    drawChar(x % 3 ? "=" : "~", x, GROUND_Y, "#4a3520");
    for (let y = 0; y < GROUND_Y; y++) {
      const cell = plant.grid[y][x];
      if (cell) drawChar(cell.char, x, y, "#a07a50");
    }
  }
}

draw(tracePlant(AXIOM));
