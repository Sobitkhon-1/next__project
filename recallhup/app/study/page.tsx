
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Flashcard = {
  id: number;
  front: string;
  back: string;
  example: string;
  repetitions: number;
  interval: number;
  easeFactor: number;
};

type Rating = "Again" | "Hard" | "Good" | "Easy";

const initialCards: Flashcard[] = [
  {
    id: 1,
    front: "Die Herausforderung",
    back: "The challenge",
    example: "Diese Aufgabe ist eine große Herausforderung.",
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
  },
  {
    id: 2,
    front: "Die Voraussetzung",
    back: "The requirement / prerequisite",
    example: "Gute Deutschkenntnisse sind eine Voraussetzung.",
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
  },
  {
    id: 3,
    front: "Berücksichtigen",
    back: "To take into consideration",
    example: "Wir müssen alle Faktoren berücksichtigen.",
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
  },
  {
    id: 4,
    front: "Zuverlässig",
    back: "Reliable",
    example: "Er ist ein zuverlässiger Mitarbeiter.",
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
  },
  {
    id: 5,
    front: "Die Fähigkeit",
    back: "The ability / skill",
    example: "Kommunikation ist eine wichtige Fähigkeit.",
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
  },
];

// First version of the SM-2 algorithm
function calculateSM2(card: Flashcard, rating: Rating) {
  const grades: Record<Rating, number> = {
    Again: 0,
    Hard: 3,
    Good: 4,
    Easy: 5,
  };

  const grade = grades[rating];

  let repetitions = card.repetitions;
  let interval = card.interval;
  let easeFactor = card.easeFactor;

  if (grade < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }

    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor +
      (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
  );

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    repetitions,
    interval,
    easeFactor,
    nextReview,
  };
}

export default function StudyPage() {
  const [cards, setCards] = useState(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [lastReview, setLastReview] = useState<string | null>(null);

  const currentCard = cards[currentIndex];
  const totalCards = cards.length;
  const progress = (completed / totalCards) * 100;
  const [loading, setLoading] = useState(true);
  const [deckTitle, setDeckTitle] = useState("German B2 Vocabulary");
  useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const deckId = params.get("deck");

  // If no deck was selected, use demonstration cards.
  if (!deckId) {
    setCards(initialCards);
    setLoading(false);
    return;
  }

  // Load the selected deck's information.
  const savedDecks = localStorage.getItem("recallhub-decks");

  if (savedDecks) {
    const decks = JSON.parse(savedDecks);
    const selectedDeck = decks.find(
      (deck: { id: string; title: string }) => deck.id === deckId
    );

    if (selectedDeck) {
      setDeckTitle(selectedDeck.title);
    }
  }

  // Load the actual flashcards.
  const savedCards = localStorage.getItem(
    `recallhub-cards-${deckId}`
  );

  if (savedCards) {
    const parsedCards = JSON.parse(savedCards);

    const formattedCards: Flashcard[] = parsedCards.map(
      (card: {
        id: string;
        front: string;
        back: string;
        example: string;
      }) => ({
        ...card,
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
      })
    );

    setCards(formattedCards);
  } else {
    setCards([]);
  }

  setLoading(false);
}, []);
  function speakWord() {  
    if (!currentCard || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      currentCard.front
    );

    utterance.lang = "de-DE";
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  function handleRating(rating: Rating) {
    if (!currentCard) return;

    const result = calculateSM2(currentCard, rating);

    setCards((previousCards) =>
      previousCards.map((card, index) =>
        index === currentIndex
          ? { ...card, ...result }
          : card
      )
    );

    setLastReview(
      `${rating} · Next review in ${result.interval} day(s)`
    );

    setCompleted((previous) => previous + 1);
    setFlipped(false);
    setCurrentIndex((previous) => previous + 1);
  }

  function restartSession() {
    setCards(initialCards);
    setCurrentIndex(0);
    setCompleted(0);
    setFlipped(false);
    setLastReview(null);
  }

  if (completed === totalCards) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <div className="text-5xl mb-5">🎉</div>

          <h1 className="text-2xl font-bold mb-3">
            Session completed!
          </h1>

          <p className="text-slate-400 mb-6">
            You reviewed all {totalCards} flashcards.
            Keep practicing to improve your memory.
          </p>

          <button
            onClick={restartSession}
            className="w-full bg-blue-600 hover:bg-blue-500 rounded-lg py-3 font-medium mb-3"
          >
            Study again
          </button>

          <Link
            href="/"
            className="block text-slate-400 hover:text-white py-2"
          >
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

      {/* Header */}
      <div className="max-w-3xl mx-auto">

        <div className="flex items-center justify-between mb-10">
          <Link
            href="/"
            className="text-slate-400 hover:text-white text-sm"
          >
            ← Back to dashboard
          </Link>

          <span className="text-sm font-semibold">
            Recall<span className="text-blue-500">Hub.</span>
          </span>
        </div>

        {/* Deck information */}
        <div className="mb-8">
          <p className="text-blue-400 text-xs font-semibold tracking-wider mb-2">
            GERMAN B2 VOCABULARY
          </p>

          <h1 className="text-2xl font-bold">
            Daily review
          </h1>

          <p className="text-slate-400 text-sm mt-2">
            Focus on remembering, not just recognizing.
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-slate-400">
              Session progress
            </span>

            <span className="font-medium">
              {completed} / {totalCards}
            </span>
          </div>

          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div
          onClick={() => setFlipped(!flipped)}
          className="min-h-[300px] md:min-h-[350px] bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl flex flex-col items-center justify-center p-8 cursor-pointer transition text-center"
        >
          <p className="text-xs tracking-widest text-slate-500 mb-8">
            {flipped ? "ENGLISH TRANSLATION" : "GERMAN VOCABULARY"}
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {flipped ? currentCard.back : currentCard.front}
          </h2>

          {flipped && (
            <p className="text-slate-400 text-sm max-w-md">
              {currentCard.example}
            </p>
          )}

          <p className="text-slate-500 text-xs mt-10">
            Click card to {flipped ? "see question" : "reveal answer"}
          </p>
        </div>

        {/* Card controls */}
        <div className="flex justify-between items-center mt-5 mb-8">
          <span className="text-slate-400 text-sm">
            Card {currentIndex + 1} of {totalCards}
          </span>

          <button
            onClick={speakWord}
            className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm transition"
          >
            🔊 Pronounce
          </button>
        </div>

        {/* Rating buttons */}
        {flipped ? (
          <div>
            <p className="text-center text-slate-400 text-sm mb-4">
              How well did you remember?
            </p>

            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ["Again", "bg-red-600 hover:bg-red-500"],
                  ["Hard", "bg-orange-600 hover:bg-orange-500"],
                  ["Good", "bg-emerald-600 hover:bg-emerald-500"],
                  ["Easy", "bg-blue-600 hover:bg-blue-500"],
                ] as const
              ).map(([rating, color]) => (
                <button
                  key={rating}
                  onClick={() => handleRating(rating)}
                  className={`${color} py-3 rounded-lg text-sm font-semibold transition`}
                >
                  {rating}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            onClick={() => setFlipped(true)}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-semibold transition"
          >
            Show answer
          </button>
        )}

        {lastReview && (
          <p className="text-center text-slate-500 text-xs mt-5">
            Previous rating: {lastReview}
          </p>
        )}
      </div>
    </main>
  );
}
