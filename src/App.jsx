import { useState } from "react";
import "./styles.css";

// Improvement #2
function Square({ value, onSquareClick, highlight }) {
  return (
    <button
      className={`square ${highlight ? "highlight" : ""}`}
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    onPlay(nextSquares);
  }

  const winnerInfo = calculateWinner(squares); // Improvement #4
  const winner = winnerInfo ? winnerInfo.winner : null;
  const winningSquares = winnerInfo ? winnerInfo.line : [];

  const boardRows = [];
  for (let row = 0; row < 3; row++) {
    const rowSquares = [];
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      rowSquares.push(
        <Square
          key={idx}
          value={squares[idx]}
          onSquareClick={() => handleClick(idx)}
          highlight={winningSquares.includes(idx)}
        />
      );
    }
    boardRows.push(
      <div key={row} className="board-row">
        {rowSquares}
      </div>
    );
  }

  let status;
  if (winner) status = "Winner: " + winner;
  else if (!squares.includes(null)) status = "Draw!"; // Improvement #4
  else status = "Next player: " + (xIsNext ? "X" : "O");

  return (
    <>
      <div className="status">{status}</div>
      {boardRows}
    </>
  );
}

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAsc, setIsAsc] = useState(true); // Improvement #3
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  // Improvement #5
  const moves = history.map((squares, move) => {
    if (move === 0) return { description: "Go to game start", move, loc: null };
    const prevSquares = history[move - 1];
    const changedIdx = squares.findIndex((val, idx) => val !== prevSquares[idx]);
    const row = Math.floor(changedIdx / 3) + 1;
    const col = (changedIdx % 3) + 1;
    return {
      description: `Go to move #${move} (${row},${col})`,
      move,
      loc: { row, col },
    };
  });

  if (!isAsc) moves.reverse(); // Improvement #3

  const movesList = moves.map((item) => {
    if (item.move === currentMove) {
      return (
        <li key={item.move}>
          {/* Improvement #1 */}
          <span>You are at move #{item.move}</span>
        </li>
      );
    }
    return (
      <li key={item.move}>
        <button onClick={() => jumpTo(item.move)}>{item.description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <button onClick={() => setIsAsc(!isAsc)}>Toggle Move Order</button> {/* Improvement #3 */}
        <ol>{movesList}</ol>
      </div>
    </div>
  );
}

// Improvement #4
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}