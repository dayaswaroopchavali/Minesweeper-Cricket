<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Cricket Minesweeper</title>
  <style>
    body { font-family: Arial, sans-serif; text-align: center; background: #f5f5f5; }
    h1 { color: #2c3e50; }
    #game { display: grid; grid-template-columns: repeat(8, 50px); grid-gap: 4px; justify-content: center; margin-top: 20px; }
    .cell { width: 50px; height: 50px; background: #3498db; border-radius: 8px; cursor: pointer;
            display: flex; align-items: center; justify-content: center; font-size: 20px; color: white; transition: 0.2s; }
    .cell:hover { background: #2980b9; }
    .revealed { background: #ecf0f1; color: #2c3e50; cursor: default; }
    #score { margin-top: 20px; font-size: 20px; }
    #message { margin-top: 10px; font-size: 18px; font-weight: bold; color: #e74c3c; }
    #controls { margin-top: 15px; }
    button { padding: 8px 16px; font-size: 16px; border: none; border-radius: 8px; cursor: pointer; background: #27ae60; color: white; }
    button:hover { background: #1e8449; }
  </style>
</head>
<body>
  <h1>🏏 Cricket Minesweeper</h1>
  <div id="game"></div>
  <div id="score">Score: 0</div>
  <div id="message"></div>
  <div id="controls">
    <button onclick="init()">Restart Game</button>
  </div>

  <script>
    const rows = 8, cols = 8, mines = 10;
    const dismissals = ["Bowled", "Caught", "Run Out", "LBW"];
    const icons = { dot: "⚾", run: "🏃", bat: "🏏", wicket: "🥅", four: "4️⃣", six: "6️⃣" };

    let board = [];
    let score = 0;
    let revealedCount = 0;

    // Mapping from minesweeper count to cricket runs
    const cricketMap = [0,1,2,3,4,6,6,6,6];

    function init() {
      board = Array.from({length: rows}, () => Array(cols).fill({}));
      score = 0;
      revealedCount = 0;
      document.getElementById("score").textContent = "Score: 0";
      document.getElementById("message").textContent = "";
      document.getElementById("game").style.pointerEvents = "auto";

      // Place mines
      let placed = 0;
      while (placed < mines) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);
        if (!board[r][c].mine) {
          board[r][c] = { mine: true, dismissal: dismissals[Math.floor(Math.random()*dismissals.length)] };
          placed++;
        }
      }

      // Fill others
      for (let r=0; r<rows; r++) {
        for (let c=0; c<cols; c++) {
          if (!board[r][c].mine) {
            board[r][c] = { mine: false, revealed: false };
          }
        }
      }

      render();
    }

    function countMines(r,c) {
      let count = 0;
      for (let dr=-1; dr<=1; dr++) {
        for (let dc=-1; dc<=1; dc++) {
          if (dr===0 && dc===0) continue;
          let nr = r+dr, nc = c+dc;
          if (nr>=0 && nr<rows && nc>=0 && nc<cols && board[nr][nc].mine) {
            count++;
          }
        }
      }
      return count;
    }

    function render() {
      const game = document.getElementById("game");
      game.innerHTML = "";
      for (let r=0; r<rows; r++) {
        for (let c=0; c<cols; c++) {
          const cell = document.createElement("div");
          cell.classList.add("cell");
          cell.dataset.row = r;
          cell.dataset.col = c;
          if (board[r][c].revealed) {
            cell.classList.add("revealed");
            if (board[r][c].mine) {
              cell.textContent = icons.wicket;
            } else {
              let adj = countMines(r,c);
              let cricketRuns = cricketMap[adj];
              if (cricketRuns === 0) {
                cell.textContent = icons.dot;
              } else if (cricketRuns === 4) {
                cell.textContent = icons.four;
              } else if (cricketRuns === 6) {
                cell.textContent = icons.six;
              } else {
                cell.textContent = cricketRuns + icons.run;
              }
            }
          }
          cell.addEventListener("click", () => reveal(r,c));
          game.appendChild(cell);
        }
      }
    }

    function reveal(r,c) {
      if (board[r][c].revealed) return;
      board[r][c].revealed = true;
      if (board[r][c].mine) {
        document.getElementById("message").textContent = "Out! " + board[r][c].dismissal;
        document.getElementById("game").style.pointerEvents = "none";
      } else {
        let adj = countMines(r,c);
        let cricketRuns = cricketMap[adj];
        revealedCount++;
        score += cricketRuns;
        document.getElementById("score").textContent = "Score: " + score;
        if (cricketRuns === 0) {
          document.getElementById("message").textContent = "Dot ball " + icons.dot;
        } else if (cricketRuns === 4) {
          document.getElementById("message").textContent = "Boundary! 4 runs " + icons.four;
        } else if (cricketRuns === 6) {
          document.getElementById("message").textContent = "SIX! " + icons.six;
        } else {
          document.getElementById("message").textContent = cricketRuns + " run(s) " + icons.bat;
        }

        // Check win condition
        if (revealedCount === rows * cols - mines) {
          document.getElementById("message").textContent = "🏆 You Win! Final Score: " + score;
          document.getElementById("game").style.pointerEvents = "none";
        }
      }
      render();
    }

    init();
  </script>
</body>
</html>
