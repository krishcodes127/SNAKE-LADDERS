import React, { useState } from "react";
import "./App.css";

const LADDERS = {
  4: 14,
  9: 17,
  20: 38,
  28: 60,
  40: 59,
  63: 81,
  71: 91,
};

const SNAKES = {
  17: 7,
  54: 34,
  64: 60,
  87: 36,
  95: 75,
  98: 79,
};

// generate board numbers in display order (top row first)
function buildBoardNumbers() {
  // We'll render rows top -> bottom, but numbers are from 100 down to 1
  // For visual layout we create rows that alternate direction
  const rows = [];
  let num = 100;
  for (let row = 0; row < 10; row++) {
    const rowNumbers = [];
    for (let col = 0; col < 10; col++) {
      rowNumbers.push(num);
      num--;
    }
    // For display, rows alternate direction visually. We'll transform when rendering.
    rows.push(rowNumbers);
  }
  return rows; // rows[0] contains [100 .. 91], rows[9] contains [10 .. 1]
}

export default function App() {
  const [p1Pos, setP1Pos] = useState(1);
  const [p2Pos, setP2Pos] = useState(1);
  const [isP1Turn, setIsP1Turn] = useState(true);
  const [dice, setDice] = useState(null);
  const [winner, setWinner] = useState(null);
  const boardRows = buildBoardNumbers();

  const rollDice = () => {
    if (winner) return; // no moves after game over

    const roll = Math.floor(Math.random() * 6) + 1;
    setDice(roll);

    // choose current player
    const player = isP1Turn ? "P1" : "P2";
    const oldPos = isP1Turn ? p1Pos : p2Pos;
    let newPos = oldPos + roll;

    // Exact 100 required: if > 100, do not move
    if (newPos > 100) {
      // no movement, just switch turn
      setIsP1Turn(!isP1Turn);
      return;
    }

    // If landed on ladder
    if (LADDERS[newPos]) {
      newPos = LADDERS[newPos];
    }
    // If landed on snake
    if (SNAKES[newPos]) {
      newPos = SNAKES[newPos];
    }

    // update player position
    if (player === "P1") {
      setP1Pos(newPos);
    } else {
      setP2Pos(newPos);
    }

    // check for winner
    if (newPos === 100) {
      setWinner(player); // P1 or P2
    } else {
      // switch turn
      setIsP1Turn(!isP1Turn);
    }
  };

  const handleReset = () => {
    setP1Pos(1);
    setP2Pos(1);
    setIsP1Turn(true);
    setDice(null);
    setWinner(null);
  };

  // helper to render small label for snake/ladder
  const renderMarker = (n) => {
    if (LADDERS[n]) {
      return <span className="marker ladder">L→{LADDERS[n]}</span>;
    }
    if (SNAKES[n]) {
      return <span className="marker snake">S→{SNAKES[n]}</span>;
    }
    return null;
  };

  // player tokens inside a cell
  const renderTokens = (n) => {
    const tokens = [];
    if (p1Pos === n) {
      tokens.push(
        <span key="p1" className="token token-p1" title="P1">
          P1
        </span>
      );
    }
    if (p2Pos === n) {
      tokens.push(
        <span key="p2" className="token token-p2" title="P2">
          P2
        </span>
      );
    }
    return <div className="tokens">{tokens}</div>;
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Snake &amp; Ladders</h1>

        <div className="top-row">
          <div className="turn">
            <div className="turn-label">Turn:</div>
            <div className={`turn-badge ${isP1Turn ? "p1" : "p2"}`}>
              {isP1Turn ? "P1" : "P2"}
            </div>
          </div>

          <div className="legend">
            <div className="legend-item">
              <span className="legend-dot p1" /> P1
            </div>
            <div className="legend-item">
              <span className="legend-dot p2" /> P2
            </div>
          </div>
        </div>

        <div className="board" role="grid">
          {boardRows.map((rowNums, rowIndex) => {
            // alternate rows visually: even index (0) should render left→right as in screenshot?
            // The screenshot shows top row numbers decreasing left→right (100..91).
            // We'll render cells left->right using rowNums as-is (which is 100..91 for rowIndex 0).
            const cells = rowNums.map((num) => {
              const n = num;
              return (
                <div key={n} className="cell" role="gridcell" data-cell={n}>
                  <div className="cell-number">{n}</div>
                  {renderMarker(n)}
                  {renderTokens(n)}
                </div>
              );
            });
            return (
              <div className="board-row" key={rowIndex}>
                {cells}
              </div>
            );
          })}
        </div>

        <div className="controls">
          <button className="roll" onClick={rollDice} disabled={!!winner}>
            🎲 Roll Dice {dice !== null ? `(${dice})` : ""}
          </button>
          <button className="reset" onClick={handleReset}>
            Reset
          </button>
        </div>

        <div className="footer">
          {winner ? (
            <div className="winner">
              🏆 {winner === "P1" ? "Player 1 wins!" : "Player 2 wins!"}{" "}
              <span className="loser">
                {winner === "P1" ? "Player 2 loses" : "Player 1 loses"}
              </span>
            </div>
          ) : null}
          <div className="note">
            Exact 100 is required to win. Land on a ladder to climb up, a snake to
            slide down.
          </div>
        </div>
      </div>
    </div>
  );
}
