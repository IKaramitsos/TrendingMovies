import {
  WINNER_INDEX,
  getRarity,
  getReelPoster,
} from "../../utils/surprise.js";

// The scrolling strip of posters. Motion is handled by useReelSpin through
// the two refs; this component only renders the markup.
const SurpriseReel = ({ plan, isRevealed, viewportRef, reelRef }) => (
  <div
    ref={viewportRef}
    className="surprise-viewport"
    data-revealed={isRevealed}
  >
    <ul ref={reelRef} className="surprise-reel" aria-hidden="true">
      {plan.reel.map((movie, index) => (
        <li
          key={`${movie.id}-${index}`}
          className="surprise-item"
          data-rarity={getRarity(movie.vote_average).key}
          data-winner={index === WINNER_INDEX}
        >
          <img
            src={getReelPoster(movie)}
            alt=""
            width="185"
            height="278"
            decoding="async"
          />
        </li>
      ))}
    </ul>

    <div className="surprise-marker" aria-hidden="true" />

    <div className="surprise-flash" aria-hidden="true" />

    {isRevealed && (
      <div className="surprise-confetti" aria-hidden="true">
        {plan.confetti.map((piece, index) => (
          <span
            key={index}
            style={{
              "--x": `${piece.x}px`,
              "--y": `${piece.y}px`,
              "--r": `${piece.r}deg`,
              "--delay": `${piece.delay}s`,
            }}
          />
        ))}
      </div>
    )}
  </div>
);

export default SurpriseReel;
