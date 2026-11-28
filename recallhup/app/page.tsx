import Link from "next/link";
import {
  BookOpen,
  LayoutDashboard,
  Layers,
  BarChart3,
  Settings,
  Flame,
  Clock,
  Target,
  Plus,
  ArrowRight,
} from "lucide-react";

const stats = [
  { title: "Cards studied", value: "128", icon: BookOpen },
  { title: "Study streak", value: "7 days", icon: Flame },
  { title: "Study time", value: "2.5 hrs", icon: Clock },
  { title: "Accuracy", value: "86%", icon: Target },
];

const decks = [
  {
    title: "German B2 Vocabulary",
    description: "Advanced German words and expressions",
    cards: 120,
    progress: 68,
    color: "bg-blue-500",
  },
  {
    title: "Driving Theory",
    description: "German driving rules and road signs",
    cards: 85,
    progress: 42,
    color: "bg-emerald-500",
  },
  {
    title: "English Vocabulary",
    description: "Advanced English vocabulary",
    cards: 200,
    progress: 85,
    color: "bg-violet-500",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-slate-800 p-6">
        <h1 className="text-2xl font-bold mb-12">
          Recall<span className="text-blue-500">Hub.</span>
        </h1>

        <nav className="space-y-3">
          {[
            { name: "Dashboard", icon: LayoutDashboard },
            { name: "My Decks", icon: Layers },
            { name: "Study", icon: BookOpen },
            { name: "Statistics", icon: BarChart3 },
          ].map((item) => (
            <Link
  key={item.name}
 href={
  item.name === "Study"
    ? "/study"
    : item.name === "My Decks"
      ? "/decks"
      : "#"
}
  className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition"
>
  <item.icon size={20} />
  {item.name}
</Link>
          ))}
        </nav>

        <div className="mt-auto">
          <a href="#" className="flex items-center gap-3 p-3 text-slate-400">
            <Settings size={20} />
            Settings
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
        <header className="flex justify-between items-center mb-12">
          <div>
            <p className="text-slate-400 text-sm">Saturday, November 28, 2026</p>
            <h2 className="text-3xl font-bold mt-2">Welcome back 👋</h2>
            <p className="text-slate-400 mt-2">
              Ready to make today a productive learning day?
            </p>
          </div>

          <button className="bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-xl flex items-center gap-2 transition">
            <Plus size={20} />
            <span className="hidden sm:inline">Create deck</span>
          </button>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {stats.map((stat) => (
            <div key={stat.title} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <stat.icon className="text-blue-400 mb-4" size={24} />
              <p className="text-slate-400 text-sm">{stat.title}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          ))}
        </section>

        {/* Decks */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold">Your learning decks</h2>
              <p className="text-slate-400 text-sm mt-1">
                Continue where you left off
              </p>
            </div>
            <a href="#" className="text-blue-400 flex items-center gap-2 text-sm">
              View all <ArrowRight size={16} />
            </a>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {decks.map((deck) => (
              <div
                key={deck.title}
                className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-600 transition"
              >
                <div className="flex justify-between mb-5">
                  <div className="bg-slate-800 p-3 rounded-xl">
                    <Layers className="text-blue-400" size={22} />
                  </div>
                  <span className="text-xs text-slate-400">
                    {deck.cards} cards
                  </span>
                </div>

                <h3 className="font-semibold text-lg">{deck.title}</h3>
                <p className="text-slate-400 text-sm mt-2">
                  {deck.description}
                </p>

                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Progress</span>
                    <span>{deck.progress}%</span>
                  </div>

                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`${deck.color} h-full rounded-full`}
                      style={{ width: `${deck.progress}%` }}
                    />
                  </div>
                </div>
<Link
  href="/study"
  className="block w-full text-center mt-6 bg-slate-800 hover:bg-blue-600 py-3 rounded-xl transition text-sm font-medium"
>
  Start studying
</Link>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
