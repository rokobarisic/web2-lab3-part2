const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const FPS = 120;
const SPEED_MODIFIER = 1.1;

const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const BRICK_WIDTH = 60;
const BRICK_HEIGHT = 20;
const BRICK_GAP_X = 30;
const BRICK_GAP_Y = 15;
const BRICK_COLORS = [
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)",
];

const PADDLE_COLOR = "rgb(192, 192, 192)";
const PADDLE_WIDTH = 150;
const PADDLE_HEIGHT = 15;
const PADDLE_OFFSET_Y = 20;
const PADDLE_SPEED = 5;

const BALL_COLOR = "rgb(255,255,255)";
const BALL_SIZE = 15;
const BALL_SPEED = 2;

const GAME_STATE = {
  START: "START",
  PLAYING: "PLAYING",
  GAME_OVER: "GAME_OVER",
  WIN: "WIN",
};

let bricks = [];
let gameState = GAME_STATE.START;
let score = 0;
let pressedLeft = false;
let pressedRight = false;

// objekt koji predstavlja palicu
const paddle = {
  x: (canvas.width - PADDLE_WIDTH) / 2, // lijeva strana palice na x-osi
  y: canvas.height - PADDLE_OFFSET_Y - PADDLE_HEIGHT, // gornja strana palice na y-osi
  width: PADDLE_WIDTH, // širina
  height: PADDLE_HEIGHT, // visina
  vx: 0, // pomak (brzina) na x-osi
  // getteri za stranice palice
  get left() {
    return this.x;
  },
  get right() {
    return this.x + this.width;
  },
  get top() {
    return this.y;
  },
  get bottom() {
    return this.y + this.height;
  },
};

// objekt koji predstavlja lopticu
const ball = {
  x: 0, // lijeva strana loptice na x-osi
  y: 0, // gornja strana loptice na y-osi
  size: BALL_SIZE, // veličina stranica loptice (loptica je kvadrat)
  vx: 0, // pomak (brzina) na x-osi
  vy: 0, // pomak (brzina) na y-osi
  prevX: 0, // lijeva strana loptice na x-osi u prijašnjem frameu
  prevY: 0, // gornja strana loptice na y-osi u prijašnjem frameu
  // getteri za stranice loptice
  get left() {
    return this.x;
  },
  get right() {
    return this.x + this.size;
  },
  get top() {
    return this.y;
  },
  get bottom() {
    return this.y + this.size;
  },
  // getteri za stranice loptice u prijašnjem frameu
  get prevLeft() {
    return this.prevX;
  },
  get prevRight() {
    return this.prevX + this.size;
  },
  get prevTop() {
    return this.prevY;
  },
  get prevBottom() {
    return this.prevY + this.size;
  },
};

// funkcija koja stvara polje cigala
function createBricks() {
  bricks = [];

  const width = BRICK_COLUMNS * BRICK_WIDTH + (BRICK_COLUMNS - 1) * BRICK_GAP_X; // širina polja cigala
  const offsetX = (canvas.width - width) / 2; // koliko je gornja lijeva cigla pomaknuta od lijevog ruba canvasa
  const offsetY = 50; // koliko je gornja lijeva cigla pomaknuta od gornjeg ruba canvasa

  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let column = 0; column < BRICK_COLUMNS; column++) {
      bricks.push({
        // objekt koji predstavlja pojedinačnu ciglu
        x: offsetX + column * (BRICK_WIDTH + BRICK_GAP_X), // lijeva strana cigle na x-osi
        y: offsetY + row * (BRICK_HEIGHT + BRICK_GAP_Y), // gornja strana cigle na y-osi
        width: BRICK_WIDTH, // širina cigle
        height: BRICK_HEIGHT, // visina cigle
        color: BRICK_COLORS[row], // boja cigle (ovisno o redu)
        hit: false, // je li cigla već pogođena
        // getteri za stranice cigle
        get left() {
          return this.x;
        },
        get right() {
          return this.x + this.width;
        },
        get top() {
          return this.y;
        },
        get bottom() {
          return this.y + this.height;
        },
      });
    }
  }
}

// funkcija za obradu udarca loptice u ciglu
function hitBricks() {
  for (const brick of bricks) {
    if (brick.hit) continue; // ako je cigla već bila pogođena, preskačemo ju
    if (
      !(
        ball.right >= brick.left &&
        ball.left <= brick.right &&
        ball.bottom >= brick.top &&
        ball.top <= brick.bottom
      )
    )
      continue; // ako cigla ni sad nije pogođena, preskačemo ju

    brick.hit = true;
    score++;
    if (
      !localStorage.getItem("highscore") ||
      score > Number(localStorage.getItem("highscore"))
    )
      localStorage.setItem("highscore", score); // ako je trenutni rezultat veći od dosad najvećeg, spremamo ga
    if (score === BRICK_ROWS * BRICK_COLUMNS) gameState = GAME_STATE.WIN; // ako je rezultat jednak ukupnom broju cigala (sve su pogođene), igrač je pobijedio

    const hitFromAbove =
      ball.prevBottom <= brick.top && ball.bottom >= brick.top; // je li cigla pogođena odozgo
    const hitFromUnderneath =
      ball.prevTop >= brick.bottom && ball.top <= brick.bottom; // je li cigla pogođena odozdo
    const hitFromLeft =
      ball.prevRight <= brick.left && ball.right >= brick.left; // je li cigla pogođena slijeva
    const hitFromRight =
      ball.prevLeft >= brick.right && ball.left <= brick.right; // je li cigla pogođena zdesna

    // ako je loptica pogodila u kut cigle, brzina se množi sa SPEED_MODIFIER i dijagonalno mijenja smjer
    // ako ju je pogodila u neku stranu, odbija se u suprotnom smjeru
    if (hitFromAbove && hitFromLeft) {
      console.log("GORNJI LIJEVI KUT");
      const oldSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      ball.vy *= -SPEED_MODIFIER;
      ball.vx *= -SPEED_MODIFIER;
      const newSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      console.log(`Brzina povećana s ${oldSpeed} na ${newSpeed}.`);
    } else if (hitFromAbove && hitFromRight) {
      console.log("GORNJI DESNI KUT");
      const oldSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      ball.vy *= -SPEED_MODIFIER;
      ball.vx *= -SPEED_MODIFIER;
      const newSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      console.log(`Brzina povećana s ${oldSpeed} na ${newSpeed}.`);
    } else if (hitFromUnderneath && hitFromLeft) {
      console.log("DONJI LIJEVI KUT");
      const oldSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      ball.vy *= -SPEED_MODIFIER;
      ball.vx *= -SPEED_MODIFIER;
      const newSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      console.log(`Brzina povećana s ${oldSpeed} na ${newSpeed}.`);
    } else if (hitFromUnderneath && hitFromRight) {
      console.log("DONJI DESNI KUT");
      const oldSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      ball.vy *= -SPEED_MODIFIER;
      ball.vx *= -SPEED_MODIFIER;
      const newSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      console.log(`Brzina povećana s ${oldSpeed} na ${newSpeed}.`);
    } else if (hitFromAbove || hitFromUnderneath) {
      // odozgo ili odozdo
      console.log("UDARAC ODOZGO ILI ODOZDO");
      ball.vy *= -1;
    } else if (hitFromLeft || hitFromRight) {
      // slijeva ili zdesna
      console.log("UDARAC SLIJEVA ILI ZDESNA");
      ball.vx *= -1;
    }
  }
}

// funkcija za obradu udarca loptice o palicu
function hitPaddle() {
  if (
    ball.bottom >= paddle.top &&
    ball.top <= paddle.bottom &&
    ball.right >= paddle.left &&
    ball.left <= paddle.right
  ) {
    if (ball.prevBottom <= paddle.top) {
      // udarac odozgo
      const ballCenter = ball.x + ball.size / 2;
      const paddleCenter = paddle.x + paddle.width / 2;
      const offset = (ballCenter - paddleCenter) / (paddle.width / 2);
      const offsetNormalized = Math.min(1, Math.max(-1, offset)); // offset normaliziran na [-1,1]

      const maxAngle = (60 * Math.PI) / 180; // formula za pretvaranje kuta iz stupnjeva u radijane; 60 je neki razuman kut da loptica ne ide prehorizontalno
      const angle = offsetNormalized * maxAngle; // kut odbijanja loptice

      const speed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
      ball.vx = speed * Math.sin(angle); // izračun horizontalne komponente brzine
      ball.vy = -speed * Math.cos(angle); // izračun vertikalne komponente brzine; okrećemo smjer prema gore

      ball.y = paddle.top - ball.size;
    } else if (ball.prevRight <= paddle.left) {
      // udarac slijeva, loptica se odbije ulijevo
      ball.vx *= -1;
      ball.x = paddle.left - ball.size;
    } else if (ball.prevLeft >= paddle.right) {
      // udarac zdesna, loptica se odbije udesno
      ball.vx *= -1;
      ball.x = paddle.right;
    } else {
      ball.vy = -Math.abs(ball.vy);
      ball.y = paddle.top - ball.size;
    }
  }
}

// funkcija za obradu udarca loptice o rubove canvasa
function hitCanvas() {
  // detekcija udarca u gornji rub canvasa; odbija se prema dolje
  if (ball.top <= 0) {
    ball.y = 0;
    ball.vy *= -1;
  }

  // detekcija udarca u donji rub canvasa; loptica izašla izvan ruba -> igrač je izgubio
  if (ball.top > canvas.height) {
    gameState = GAME_STATE.GAME_OVER;
  }

  // detekcija udarca u desni rub canvasa; odbija se ulijevo
  if (ball.right >= canvas.width) {
    ball.x = canvas.width - ball.size;
    ball.vx *= -1;
  }

  // detekcija udarca u lijevi rub canvasa; odbija se udesno
  if (ball.left <= 0) {
    ball.x = 0;
    ball.vx *= -1;
  }
}

// funkcija za iscrtavanje cigala
function drawBricks() {
  for (const brick of bricks) {
    if (brick.hit) continue; // ako je cigla pogođena, ne crtamo ju

    // boja cigle ovisna o redu; siva sjena
    ctx.shadowBlur = 15;
    ctx.shadowColor = "grey";
    ctx.fillStyle = brick.color;
    ctx.fillRect(brick.x, brick.y, brick.width, brick.height);

    // "3d dizajn" cigle
    // svijetli rub (gore i lijevo)
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.fillRect(brick.x, brick.y, brick.width, 2); // gore
    ctx.fillRect(brick.x, brick.y, 2, brick.height); // lijevo

    // tamni rub (dolje i desno)
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(brick.x, brick.y + brick.height - 2, brick.width, 2); // dolje
    ctx.fillRect(brick.x + brick.width - 2, brick.y, 2, brick.height); // desno
  }
}

// funkcija za iscrtavanje palice
function drawPaddle() {
  // boja palice definirana u konstantama; siva sjena
  ctx.shadowBlur = 15;
  ctx.shadowColor = "grey";
  ctx.fillStyle = PADDLE_COLOR;
  ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

  // "3d dizajn" palice
  // svijetli rub (gore i lijevo)
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.fillRect(paddle.x, paddle.y, paddle.width, 2); // gore
  ctx.fillRect(paddle.x, paddle.y, 2, paddle.height); // lijevo

  // tamni rub (dolje i desno)
  ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
  ctx.fillRect(paddle.x, paddle.y + paddle.height - 2, paddle.width, 2); // dolje
  ctx.fillRect(paddle.x + paddle.width - 2, paddle.y, 2, paddle.height); // desno
}

// funkcija za iscrtavanje loptice
function drawBall() {
  // boja loptice definirana u konstantama; siva sjena
  ctx.shadowBlur = 15;
  ctx.shadowColor = "grey";
  ctx.fillStyle = BALL_COLOR;
  ctx.fillRect(ball.x, ball.y, ball.size, ball.size);

  // "3d dizajn" loptice
  // svijetli rub (gore i lijevo)
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.fillRect(ball.x, ball.y, ball.size, 1); // gore
  ctx.fillRect(ball.x, ball.y, 1, ball.size); // lijevo

  // tamni rub (dolje i desno)
  ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
  ctx.fillRect(ball.x, ball.y + ball.size - 1, ball.size, 1); // dolje
  ctx.fillRect(ball.x + ball.size - 1, ball.y, 1, ball.size); // desno
}

// funkcija za iscrtavanje početnog ekrana
// na sredini ekrana (vertikalno i horizontalno) piše "BREAKOUT" (bijela boja, 36px, bold, Helvetica, Verdana)
// 10 px niže piše "Press SPACE to begin" (bijela boja, 18px, bold, italic, Helvetica, Verdana)
function drawStartScreen() {
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "bold 36px Helvetica, Verdana";
  ctx.fillText("BREAKOUT", canvas.width / 2, canvas.height / 2);

  ctx.font = "bold italic 18px Helvetica, Verdana";
  ctx.fillText(
    "Press SPACE to begin",
    canvas.width / 2,
    canvas.height / 2 + 36 / 2 + 10 + 18 / 2,
  );
}

// funkcija za iscrtavanje ekrana u slučaju gubitka
// na sredini ekrana (vertikalno i horizontalno) piše "GAME OVER" (žuta boja, 40px, bold, Helvetica, Verdana)
// 10 px niže piše igračev broj bodova (žuta boja, 20px, bold, Helvetica, Verdana)
// 10 px niže piše "Press SPACE to play again" (žuta boja, 18px, italic, Helvetica, Verdana)
function drawGameOver() {
  ctx.fillStyle = "yellow";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "bold 40px Helvetica, Verdana";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);

  ctx.font = "bold 20px Helvetica, Verdana";
  ctx.fillText(
    `Your score: ${score}`,
    canvas.width / 2,
    canvas.height / 2 + 40 / 2 + 10 + 20 / 2,
  );

  ctx.font = "italic 18px Helvetica, Verdana";
  ctx.fillText(
    `Press SPACE to play again`,
    canvas.width / 2,
    canvas.height / 2 + 40 / 2 + 10 + 20 + 10 + 18 / 2,
  );
}

// funkcija za iscrtavanje ekrana u slučaju pobjede
// na sredini ekrana (vertikalno i horizontalno) piše "CONGRATULATIONS! YOU WON!" (žuta boja, 40px, bold, Helvetica, Verdana)
// 10 px niže piše "Press SPACE to play again" (žuta boja, 18px, italic, Helvetica, Verdana)
function drawWin() {
  ctx.fillStyle = "yellow";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "bold 40px Helvetica, Verdana";
  ctx.fillText(
    "CONGRATULATIONS! YOU WON!",
    canvas.width / 2,
    canvas.height / 2,
  );

  ctx.font = "italic 18px Helvetica, Verdana";
  ctx.fillText(
    `Press SPACE to play again`,
    canvas.width / 2,
    canvas.height / 2 + 40 / 2 + 10 + 18 / 2,
  );
}

// funkcija za iscrtavanje trenutnog rezultata
// tekst udaljen 20 px od gornjeg i 20 px od lijevog ruba canvasa
// bijela boja, bold, 18px, Helvetica, Verdana
function drawCurrScore() {
  ctx.fillStyle = "white";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = "bold 18px Helvetica, Verdana";
  ctx.fillText(`Current score: ${score}`, 20, 20);
}

// funkcija za iscrtavanje najboljeg rezultata
// tekst udaljen 20 px od gornjeg i 100 px od desnog ruba canvasa
// bijela boja, bold, 18 px, Helvetica, Verdana
function drawHighscore() {
  ctx.fillStyle = "white";
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.font = "bold 18px Helvetica, Verdana";
  ctx.fillText(
    `Highscore: ${localStorage.getItem("highscore") ?? 0}`,
    canvas.width - 100,
    20,
  );
}

// funkcija za iscrtavanje cijelog canvasa
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "black"; // crna pozadina
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (gameState === GAME_STATE.START) drawStartScreen();
  else if (gameState === GAME_STATE.GAME_OVER) drawGameOver();
  else if (gameState === GAME_STATE.WIN) drawWin();
  else {
    drawBricks();
    drawPaddle();
    drawBall();
    drawCurrScore();
    drawHighscore();
  }
}

// funkcija za resetiranje loptice
function resetBall() {
  ball.x = paddle.x + paddle.width / 2 - ball.size / 2;
  ball.y = paddle.y - ball.size;
  const direction = Math.random() < 0.5 ? -1 : 1; // loptica kreće pod kutom od 45° ili gore desno (direction = 1) ili gore lijevo (direction = -1)
  ball.vx = direction * BALL_SPEED;
  ball.vy = -BALL_SPEED;
}

// funkcija za resetiranje palice, postavlja ju na početnu poziciju
function resetPaddle() {
  paddle.x = (canvas.width - PADDLE_WIDTH) / 2;
  paddle.vx = 0;
}

// funkcija za postavljanje svih objekata igre na početne vrijednosti
function resetGame() {
  score = 0;
  createBricks();
  resetPaddle();
  resetBall();
}

// funkcija za pomicanje palice
function updatePaddle() {
  if (pressedLeft) paddle.x -= PADDLE_SPEED;
  if (pressedRight) paddle.x += PADDLE_SPEED;
  // ne može izaći van canvasa
  if (paddle.left < 0) paddle.x = 0;
  if (paddle.right > canvas.width) paddle.x = canvas.width - paddle.width;
}

// funkcija za pomicanje loptice i obradu njenih udaraca o ciglu, palicu ili rub canvasa
function updateBall() {
  ball.prevX = ball.x;
  ball.prevY = ball.y;
  ball.x += ball.vx;
  ball.y += ball.vy;

  hitBricks();
  hitPaddle();
  hitCanvas();
}

// petlja koja se ponavlja za svaki frame
function loop() {
  // ako je igra u tijeku, ažuriraj pozicije loptice i palice
  if (gameState === GAME_STATE.PLAYING) {
    updateBall();
    updatePaddle();
  }

  draw();
}

// event listeneri
document.addEventListener("keydown", function (event) {
  // obrada pritiska na tipku Space, ako igra nije u tijeku, započni ju
  if (event.code === "Space") {
    event.preventDefault();
    if (
      gameState === GAME_STATE.START ||
      gameState === GAME_STATE.GAME_OVER ||
      gameState === GAME_STATE.WIN
    ) {
      gameState = GAME_STATE.PLAYING;
      resetGame();
    }
  }

  // obrada pritiska na lijevu strelicu ili tipku A, pomicanje palice ulijevo
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    event.preventDefault();
    pressedLeft = true;
  }
  // obrada pritiska na desnu strelicu ili tipku D, pomicanje palice udesno
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    event.preventDefault();
    pressedRight = true;
  }
});

document.addEventListener("keyup", function (event) {
  if (event.code === "ArrowLeft" || event.code === "KeyA") pressedLeft = false;
  if (event.code === "ArrowRight" || event.code === "KeyD")
    pressedRight = false;
});

// svakih 1000/FPS milisekundi poziva se loop funkcija
setInterval(loop, 1000 / FPS);
