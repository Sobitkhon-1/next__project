
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  BookOpen,
  X,
  Search,
} from "lucide-react";

type Deck = {
  id: string;
  title: string;
  description: string;
  cards: number;
  color: string;
};

type Flashcard = {
  id: string;
  front: string;
  back: string;
  example: string;
};

function DeckDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const deckId = params.id as string;

  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [example, setExample] = useState("");
  const [search, setSearch] = useState("");

  const storageKey = `recallhub-cards-${deckId}`;

  useEffect(() => {
    const savedDecks = localStorage.getItem("recallhub-decks");

    if (savedDecks) {
      try {
        const parsedDecks: Deck[] = JSON.parse(savedDecks);
        const selectedDeck = parsedDecks.find(
          (item) => item.id === deckId
        );

        if (selectedDeck) {
          setDeck(selectedDeck);
        }
      } catch {
        console.error("Could not load decks");
      }
    }

    const savedCards = localStorage.getItem(storageKey);

    if (savedCards) {
      try {
        setCards(JSON.parse(savedCards));
      } catch {
        console.error("Could not load flashcards");
      }
    }

    setLoading(false);
  }, [deckId, storageKey]);

  function persistCards(updatedCards: Flashcard[]) {
    setCards(updatedCards);
    localStorage.setItem(storageKey, JSON.stringify(updatedCards));
  }

  function openCreateModal() {
    setEditingId(null);
    setFront("");
    setBack("");
    setExample("");
    setModalOpen(true);
  }

  function openEditModal(card: Flashcard) {
    setEditingId(card.id);
    setFront(card.front);
    setBack(card.back);
    setExample(card.example);
    setModalOpen(true);
  }

  function saveCard() {
    if (!front.trim() || !back.trim()) return;

    let updatedCards: Flashcard[];

    if (editingId) {
      updatedCards = cards.map((card) =>
        card.id === editingId
          ? {
              ...card,
              front: front.trim(),
              back: back.trim(),
              example: example.trim(),
            }
          : card
      );
    } else {
      const newCard: Flashcard = {
        id: crypto.randomUUID(),
        front: front.trim(),
        back: back.trim(),
        example: example.trim(),
      };

      updatedCards = [...cards, newCard];
    }

    persistCards(updatedCards);
    setModalOpen(false);
  }

  function deleteCard(id: string) {
    if (!window.confirm("Delete this flashcard?")) return;

    const updatedCards = cards.filter((card) => card.id !== id);
    persistCards(updatedCards);
  }

  const filteredCards = cards.filter((card) =>
    `${card.front} ${card.back}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading deck...
      </main>
    );
  }

  if (!deck) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-10">
        <h1 className="text-2xl font-bold">Deck not found</h1>
        <Link href="/decks" className="text-blue-400 mt-4 block">
          Back to decks
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <Link
          href="/decks"
          className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8"
        >
          <ArrowLeft size={17} />
          Back to decks
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
          <div>
            <p className="text-blue-400 text-xs font-semibold tracking-wider mb-2">
              FLASHCARD MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold">{deck.title}</h1>

            <p className="text-slate-400 mt-2">
              {deck.description}
            </p>

            <p className="text-sm text-slate-500 mt-3">
              {cards.length} flashcards
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <Plus size={19} />
            Add flashcard
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            size={19}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vocabulary..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        {/* Flashcards */}
        <div className="space-y-3">
          {filteredCards.length > 0 ? (
            filteredCards.map((card) => (
              <div
                key={card.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg">
                    {card.front}
                  </h3>

                  <p className="text-blue-400 mt-1">
                    {card.back}
                  </p>

                  {card.example && (
                    <p className="text-slate-500 text-sm mt-2">
                      {card.example}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(card)}
                    className="p-3 bg-slate-800 hover:bg-slate-700 rounded-lg"
                    title="Edit flashcard"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => deleteCard(card.id)}
                    className="p-3 bg-slate-800 hover:bg-red-600 rounded-lg"
                    title="Delete flashcard"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl">
              <BookOpen
                size={36}
                className="mx-auto text-slate-500 mb-4"
              />

              <h3 className="font-semibold">
                {search ? "No matching flashcards" : "No flashcards yet"}
              </h3>

              <p className="text-slate-400 text-sm mt-2">
                {search
                  ? "Try a different search."
                  : "Start building your vocabulary by adding your first card."}
              </p>

              {!search && (
                <button
                  onClick={openCreateModal}
                  className="mt-5 text-blue-400 hover:text-blue-300"
                >
                  + Add your first flashcard
                </button>
              )}
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg">

              <div className="flex justify-between items-center mb-7">
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit flashcard" : "New flashcard"}
                </h2>

                <button onClick={() => setModalOpen(false)}>
                  <X className="text-slate-400 hover:text-white" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveCard();
                }}
                className="space-y-5"
              >
                <div>
                  <label className="text-sm text-slate-300">
                    Front (German word)
                  </label>

                  <input
                    value={front}
                    onChange={(e) => setFront(e.target.value)}
                    placeholder="Die Herausforderung"
                    required
                    autoFocus
                    className="w-full mt-2 bg-slate-950 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Back (Translation)
                  </label>

                  <input
                    value={back}
                    onChange={(e) => setBack(e.target.value)}
                    placeholder="The challenge"
                    required
                    className="w-full mt-2 bg-slate-950 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Example sentence (Optional)
                  </label>

                  <textarea
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    placeholder="Diese Aufgabe ist eine große Herausforderung."
                    rows={3}
                    className="w-full mt-2 bg-slate-950 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-lg"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={!front.trim() || !back.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 py-3 rounded-lg font-semibold"
                  >
                    {editingId ? "Save changes" : "Add flashcard"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
export default function DeckDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          Loading deck...
        </main>
      }
    >
      <DeckDetailsContent />
    </Suspense>
  );
}