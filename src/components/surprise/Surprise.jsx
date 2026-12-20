import { useRef, useState } from "react";

import SurpriseBanner from "./SurpriseBanner.jsx";
import SurpriseCase from "./SurpriseCase.jsx";

import "./Surprise.css";

/**
 * "Surprise me" feature entry point: the banner with its button, plus the
 * case-opening dialog. App only needs to give it the current filters, the
 * movies on screen (used as a fallback) and a way to open a movie's details.
 */
const Surprise = ({ filters, fallbackMovies, onSelectMovie }) => {
  const [isOpen, setIsOpen] = useState(false);

  const buttonRef = useRef(null);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleViewDetails = (movie) => {
    setIsOpen(false);

    // The button is the trigger, so focus returns to it afterwards.
    onSelectMovie(movie, buttonRef.current);
  };

  return (
    <>
      <SurpriseBanner buttonRef={buttonRef} onOpen={() => setIsOpen(true)} />

      {isOpen && (
        <SurpriseCase
          filters={filters}
          fallbackMovies={fallbackMovies}
          onClose={handleClose}
          onViewDetails={handleViewDetails}
        />
      )}
    </>
  );
};

export default Surprise;
