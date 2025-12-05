let level = 1;
let totalLevels = 3;
let found = false;
let cols = 12;
let rows = 7; // but we’ll skip drawing emojis in first row
let cellSize;
let items = [];
let startTime = 0;
let fade = 0;
let wrongMsgTimer = 0;
let wrongMessage = "";
let floatOffset = 0;

// bg gradient
let gradients = [
  { c1: [246, 235, 255], c2: [220, 210, 255] },
  { c1: [235, 250, 240], c2: [205, 235, 225] },
  { c1: [255, 243, 230], c2: [240, 220, 190] },
];

// define levels
let levels = [
  {
    title: "Find the Drums (Expression)",
    target: "🥁",
    decoys: ["🎸", "🎷", "🎺", "🎻", "🎤", "🎧", "🎶", "🎵", "🪘", "🪇"],
    message:
      "Music and rhythm have long been part of caste identities — often silenced or appropriated.",
  },
  {
    title: "Find the School (Access and Education)",
    target: "🏫",
    decoys: ["📚", "🧮", "📓", "📖", "📐", "📏", "🖊️", "🧑‍🏫", "✏️", "📎"],
    message:
      "Access to education remains uneven — centuries of exclusion and systems built over it",
  },
  {
    title: "Find the Land (Capitalism and Ownership)",
    target: "🌾",
    decoys: ["🌻", "🌿", "🌴", "🍀", "🌳", "🍂", "🌺", "🪴", "🌱", "☘️"],
    message:
      "Land defines power. Generations were denied it, leaving deep-rooted inequalities.",
  },
];

// poetic wrong-answer prompts
let wrongPrompts = [
  "Not every visible symbol tells the full story.",
  "Look again — what’s missing in plain sight?",
  "Sometimes what’s silenced hides among what’s seen.",
  "Visibility doesn’t always mean equality.",
];

function setup() {
  createCanvas(900, 600);
  textAlign(CENTER, CENTER);
  cellSize = min(width / cols, height / rows);
  initLevel();
  startTime = millis();
}

function initLevel() {
  items = [];
  found = false;
  fade = 0;
  wrongMsgTimer = 0;
  floatOffset = random(1000);
  let { target, decoys } = levels[level - 1];

  let positions = [];
  for (let r = 1; r < rows; r++) { // start from row 1 (leaving row 0 empty)
    for (let c = 0; c < cols; c++) {
      positions.push({ c, r });
    }
  }
  shuffle(positions, true);

  let targetIndex = floor(random(positions.length));
  for (let i = 0; i < positions.length; i++) {
    let p = positions[i];
    let x = p.c * cellSize + cellSize / 2;
    let y = p.r * cellSize + cellSize / 2 + 40; // shift slightly downward for better spacing
    let obj = { x, y, emoji: "", isTarget: false };
    if (i === targetIndex) {
      obj.emoji = target;
      obj.isTarget = true;
    } else {
      obj.emoji = random(decoys);
    }
    items.push(obj);
  }
}

function draw() {
  drawGradientBackground();
  drawHeader();

  textSize(cellSize * 0.55);
  floatOffset += 0.01;
  for (let it of items) {
    let jitterX = (noise(it.x * 0.5, it.y * 0.5) - 0.5) * cellSize * 0.15;
    let floatY = sin(floatOffset + it.x * 0.5) * 3; // soft float motion
    text(it.emoji, it.x + jitterX, it.y + floatY);
  }

  if (wrongMsgTimer > 0) {
    wrongMsgTimer--;
    drawWrongPrompt();
  }

  if (found) {
    fade = min(fade + 10, 255);
    drawMessagePanel(fade);
  }

  fill(80);
  noStroke();
  textSize(14);
  let timeSec = floor((millis() - startTime) / 1000);
  text(`Level ${level} / ${totalLevels}    Time: ${timeSec}s`, width - 120, 22);
}

function drawGradientBackground() {
  let g = gradients[level - 1];
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(
      color(g.c1[0], g.c1[1], g.c1[2]),
      color(g.c2[0], g.c2[1], g.c2[2]),
      inter
    );
    stroke(c);
    line(0, y, width, y);
  }
}

function drawHeader() {
  fill(50, 40, 70);
  textSize(26);
  textFont("Arial");
  text(levels[level - 1].title, width / 2, 32);
  textSize(13);
  fill(80);
  text(
    "Each level represents a struggle for visibility within the caste system - in culture, education, or land.",
    width / 2,
    55
  );
}

function drawMessagePanel(alpha) {
  push();
  fill(0, 0, 0, map(alpha, 0, 255, 0, 160));
  rect(60, height / 4 - 20, width - 120, height / 2 + 40, 18);

  fill(255, alpha);
  textSize(22);
  text("You found it!", width / 2, height / 3);
  textSize(17);
  text(levels[level - 1].message, width / 2, height / 2);
  textSize(13);
  if (level < totalLevels) {
    text("Click anywhere to continue →", width / 2, height - height / 4 + 30);
  } else {
    text("You completed all levels. Click to restart ↻", width / 2, height - height / 4 + 30);
  }
  pop();
}

function drawWrongPrompt() {
  push();
  let alpha = map(wrongMsgTimer, 0, 120, 0, 255);
  fill(255, 220, 220, alpha);
  rect(width / 2 - 220, height - 70, 440, 45, 14);
  fill(120, 0, 0, alpha);
  textSize(14);
  text(wrongMessage, width / 2, height - 48);
  pop();
}

function mousePressed() {
  if (found) {
    level++;
    if (level > totalLevels) {
      level = 1;
    }
    initLevel();
    return;
  }

  let clickedWrong = true;
  for (let it of items) {
    let d = dist(mouseX, mouseY, it.x, it.y);
    if (d < cellSize * 0.6) {
      if (it.isTarget) {
        found = true;
        it.emoji = "✨" + it.emoji + "✨";
        clickedWrong = false;
      } else {
        flashWrong(it);
      }
      break;
    }
  }

  if (clickedWrong) {
    wrongMessage = random(wrongPrompts);
    wrongMsgTimer = 120;
  }
}

function flashWrong(item) {
  push();
  fill(255, 0, 0, 150);
  noStroke();
  ellipse(item.x, item.y, cellSize * 0.8);
  pop();
}

function keyPressed() {
  if (key === "r" || key === "R") {
    level = 1;
    initLevel();
  }
}