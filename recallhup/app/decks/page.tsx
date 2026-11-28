
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layers,
  Plus,
  Search,
  Trash2,
  Pencil,
  BookOpen,
  X,
  ArrowLeft,
} from "lucide-react";

type Deck = {
  id: string;
  title: string;
  description: string;
  color: string;
  cards: number;
};

const defaultDecks: Deck[] = [
  {
    id: "german",
    title: "German B2 Vocabulary",
    description: "Advanced German words and expressions",
    color: "bg-blue-500",
    cards: 120,
  },
  {
    id: "driving",
    title: "Driving Theory",
    description: "German driving rules and road signs",
    color: "bg-emerald-500",
    cards: 85,
  },
  {
    id: "english",
    title: "English Vocabulary",
    description: "Advanced English vocabulary",
    color: "bg-violet-500",
    cards: 200,
  },
];

export default function DecksPage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("recallhub-decks");

    if (saved) {
      try {
        setDecks(JSON.parse(saved));
      } catch {
        setDecks(defaultDecks);
      }
    } else {
      setDecks(defaultDecks);
    }
  }, []);

  useEffect(() => {
    if (decks.length > 0) {
      localStorage.setItem("recallhub-decks", JSON.stringify(decks));
    }
  }, [decks]);

  function openCreateModal() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setModalOpen(true);
  }

  function openEditModal(deck: Deck) {
    setEditingId(deck.id);
    setTitle(deck.title);
    setDescription(deck.description);
    setModalOpen(true);
  }

  function saveDeck() {
    if (!title.trim()) return;

    if (editingId) {
      setDecks((previous) =>
        previous.map((deck) =>
          deck.id === editingId
            ? {
                ...deck,
                title: title.trim(),
                description: description.trim(),
              }
            : deck
        )
      );
    } else {
      const newDeck: Deck = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        color: "bg-blue-500",
        cards: 0,
      };

      setDecks((previous) => [...previous, newDeck]);
    }

    setModalOpen(false);
    setTitle("");
    setDescription("");
  }

  function deleteDeck(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deck?"
    );

    if (confirmed) {
      setDecks((previous) =>
        previous.filter((deck) => deck.id !== id)
      );
    }
  }

  const filteredDecks = decks.filter((deck) =>
    deck.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <Link
              href="/"
              className="text-sm text-slate-400 hover:text-white flex items-center gap-2 mb-5"
            >
              <ArrowLeft size={16} />
              Dashboard
            </Link>

            <h1 className="text-3xl font-bold">My Decks</h1>

            <p className="text-slate-400 mt-2">
              Organize your learning materials.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-3 rounded-xl flex items-center gap-2 transition"
          >
            <Plus size={19} />
            <span className="hidden sm:inline">Create deck</span>
          </button>
        </header>

        {/* Search */}
        <div className="relative mb-8">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            size={20}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your decks..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        {/* Deck count */}
        <div className="flex justify-between mb-5">
          <h2 className="font-semibold">All decks</h2>

          <span className="text-sm text-slate-400">
            {filteredDecks.length} decks
          </span>
        </div>

        {/* Deck grid */}
        {filteredDecks.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDecks.map((deck) => (
              <div
                key={deck.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-600 transition"
              >
                <div className="flex justify-between items-center mb-5">
                  <div className={`${deck.color} bg-opacity-15 p-3 rounded-xl`}>
                    <Layers className="text-blue-400" size={23} />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(deck)}
                      title="Edit deck"
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => deleteDeck(deck.id)}
                      title="Delete deck"
                      className="p-2 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-lg">
                  {deck.title}
                </h3>

                <p className="text-sm text-slate-400 mt-2 min-h-10">
                  {deck.description}
                </p>

                <div className="flex items-center gap-2 text-sm text-slate-400 mt-5">
                  <BookOpen size={16} />
                  {deck.cards} flashcards
                </div>
<Link
  href={`/decks/${deck.id}`}
  className="block text-center bg-blue-600 hover:bg-blue-500 py-3 rounded-xl mt-4 transition text-sm font-medium"
>
  Manage flashcards
</Link>
                <Link
                  href={`/study?deck=${deck.id}`}
                  className="block text-center bg-slate-800 hover:bg-blue-600 py-3 rounded-xl mt-6 transition text-sm font-medium"
                >
                  Study deck
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-900 rounded-2xl border border-slate-800">
            <Layers className="mx-auto text-slate-500 mb-4" size={35} />
            <h3 className="font-semibold">No decks found</h3>
            <p className="text-slate-400 text-sm mt-2">
              Try another search or create a new deck.
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit deck" : "Create new deck"}
              </h2>

              <button onClick={() => setModalOpen(false)}>
                <X className="text-slate-400 hover:text-white" />
              </button>
            </div>

            <label className="text-sm text-slate-300">
              Deck title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. German B2 Vocabulary"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 mt-2 mb-5 outline-none focus:border-blue-500"
              autoFocus
            />

            <label className="text-sm text-slate-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will you learn in this deck?"
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 mt-2 mb-6 outline-none focus:border-blue-500 resize-none"
            />

            <div className="flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={saveDeck}
                disabled={!title.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 py-3 rounded-lg font-semibold"
              >
                {editingId ? "Save changes" : "Create deck"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
