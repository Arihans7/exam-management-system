// An exam hall seen from above: rows of desks, one of them yours.
const ROWS = 6;
const COLS = 8;
const AISLE_AFTER = 3;
const YOUR_SEAT = { row: 3, col: 5 };

function HallMotif() {
  const desks = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const mine = row === YOUR_SEAT.row && col === YOUR_SEAT.col;
      desks.push(
        <span
          key={`${row}-${col}`}
          className={`hall-desk ${mine ? "is-mine" : ""} ${col === AISLE_AFTER ? "before-aisle" : ""}`}
          style={{ "--i": row * COLS + col }}
        >
          {mine ? row * COLS + col + 1 : null}
        </span>
      );
    }
  }

  return (
    <div className="hall" aria-hidden="true">
      <div className="hall-board">
        <span />
      </div>
      <div className="hall-grid" style={{ "--cols": COLS }}>
        {desks}
      </div>
    </div>
  );
}

export default HallMotif;
