"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Priority = "low" | "medium" | "high";
type Category = "personal" | "work" | "study";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  createdAt: string;
  completedAt?: string;
};

const STORAGE_KEY = "premium-todos";

const priorityStyle: Record<Priority, string> = {
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-rose-100 text-rose-700",
};

const categoryStyle: Record<Category, string> = {
  personal: "bg-violet-100 text-violet-700",
  work: "bg-sky-100 text-sky-700",
  study: "bg-orange-100 text-orange-700",
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState<Category>("personal");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const savedTodos = localStorage.getItem(STORAGE_KEY);
    if (!savedTodos) return;

    try {
      const parsedTodos = JSON.parse(savedTodos) as Partial<Todo>[];

      const fixedTodos: Todo[] = parsedTodos.map((todo) => ({
        id: todo.id || crypto.randomUUID(),
        text: todo.text || "Untitled task",
        completed: Boolean(todo.completed),
        priority: todo.priority || "medium",
        category: todo.category || "personal",
        createdAt: todo.createdAt || new Date().toISOString(),
        completedAt: todo.completed
          ? todo.completedAt || new Date().toISOString()
          : undefined,
      }));

      setTodos(fixedTodos);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const completedCount = todos.filter((todo) => todo.completed).length;
  const pendingCount = todos.length - completedCount;
  const progress = todos.length
    ? Math.round((completedCount / todos.length) * 100)
    : 0;

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) =>
      todo.text.toLowerCase().includes(search.toLowerCase())
    );
  }, [todos, search]);

  const groupedTodos = useMemo(() => {
    return {
      pending: filteredTodos
        .filter((todo) => !todo.completed)
        .sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),

      completed: filteredTodos
        .filter((todo) => todo.completed)
        .sort(
          (a, b) =>
            getTime(b.completedAt || b.createdAt) -
            getTime(a.completedAt || a.createdAt)
        ),
    };
  }, [filteredTodos]);

  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!text.trim()) return;

    const now = new Date().toISOString();

    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text: text.trim(),
        completed: false,
        priority,
        category,
        createdAt: now,
      },
      ...prev,
    ]);

    setText("");
    setPriority("medium");
    setCategory("personal");
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id !== id) return todo;

        const isCompleting = !todo.completed;

        return {
          ...todo,
          completed: isCompleting,
          completedAt: isCompleting ? new Date().toISOString() : undefined,
        };
      })
    );
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F3EA] text-[#1F2933]">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-200/60 blur-3xl" />
        <div className="absolute right-0 top-32 h-96 w-96 rounded-full bg-rose-200/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-yellow-200/50 blur-3xl" />
      </div>

      <section className="relative mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[320px_1fr] lg:px-8">
        <aside className="rounded-[2rem] border border-black/5 bg-white/70 p-5 shadow-xl backdrop-blur-xl lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <div className="mb-8">
            <div className="mb-5 grid size-14 place-items-center rounded-3xl bg-[#1F2933] text-2xl text-white shadow-lg">
              ✦
            </div>

            <p className="mb-2 text-sm font-bold uppercase tracking-[0.25em] text-orange-600">
              Todo Studio
            </p>

            <h1 className="text-4xl font-black leading-tight">
              Design your day with clarity.
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              A warm, premium task manager with time tracking, priority labels
              and sorted progress.
            </p>
          </div>

          <div className="rounded-[1.5rem] bg-[#F8F3EA] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-600">Progress</span>
              <span className="text-2xl font-black">{progress}%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 via-rose-400 to-yellow-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Stat label="Total" value={todos.length} />
              <Stat label="Done" value={completedCount} />
              <Stat label="Left" value={pendingCount} />
            </div>
          </div>
        </aside>

        <section className="flex flex-col">
          <header className="mb-6 rounded-[2rem] border border-black/5 bg-white/60 p-5 shadow-xl backdrop-blur-xl">
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.25em] text-rose-500">
              Daily Planner
            </p>

            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
                  What&apos;s next?
                </h2>
                <p className="mt-2 text-slate-600">
                  New tasks appear first. Completed tasks are sorted by latest
                  completion time.
                </p>
              </div>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                className="min-h-12 w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-400 lg:w-72"
              />
            </div>
          </header>

          <form
            onSubmit={addTodo}
            className="mb-6 grid gap-3 rounded-[2rem] border border-black/5 bg-white/70 p-3 shadow-xl backdrop-blur-xl xl:grid-cols-[1fr_auto_auto_auto]"
          >
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Add a meaningful task..."
              className="min-h-14 rounded-3xl border border-black/10 bg-white/80 px-5 text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-400"
            />

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className="min-h-14 rounded-3xl border border-black/10 bg-white/80 px-5 text-slate-900 outline-none focus:border-orange-400"
            >
              <option value="personal">Personal</option>
              <option value="work">Work</option>
              <option value="study">Study</option>
            </select>

            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value as Priority)}
              className="min-h-14 rounded-3xl border border-black/10 bg-white/80 px-5 text-slate-900 outline-none focus:border-orange-400"
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>

            <button className="min-h-14 rounded-3xl bg-[#1F2933] px-8 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-black active:scale-95">
              Add Task
            </button>
          </form>

          <div className="grid flex-1 gap-6 xl:grid-cols-2">
            <Column title="In Progress" count={groupedTodos.pending.length}>
              {groupedTodos.pending.map((todo) => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                />
              ))}
            </Column>

            <Column title="Completed" count={groupedTodos.completed.length}>
              {groupedTodos.completed.map((todo) => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                />
              ))}
            </Column>
          </div>
        </section>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/70 p-3 shadow-sm">
      <p className="text-xl font-black">{value}</p>
      <p className="text-xs font-bold text-slate-500">{label}</p>
    </div>
  );
}

function Column({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-black/5 bg-white/60 p-4 shadow-xl backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between px-2">
        <h2 className="text-xl font-black">{title}</h2>
        <span className="rounded-full bg-[#F8F3EA] px-3 py-1 text-sm font-bold text-slate-600">
          {count}
        </span>
      </div>

      <div className="space-y-3">
        {count === 0 ? (
          <div className="rounded-3xl border border-dashed border-black/10 bg-white/50 p-8 text-center">
            <p className="text-3xl">☕</p>
            <p className="mt-2 font-bold text-slate-600">Nothing here yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Add a task or complete one to fill this space.
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function TodoCard({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <article className="group rounded-3xl border border-black/5 bg-white/85 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-black capitalize ${
              priorityStyle[todo.priority]
            }`}
          >
            {todo.priority}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-black capitalize ${
              categoryStyle[todo.category]
            }`}
          >
            {todo.category}
          </span>
        </div>

        <button
          onClick={() => onDelete(todo.id)}
          className="rounded-full px-3 py-1 text-sm font-bold text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100"
        >
          Delete
        </button>
      </div>

      <button
        onClick={() => onToggle(todo.id)}
        className="flex w-full items-start gap-3 text-left"
      >
        <span
          className={`mt-1 grid size-7 shrink-0 place-items-center rounded-full border text-sm font-black transition ${
            todo.completed
              ? "border-orange-400 bg-orange-400 text-white"
              : "border-slate-300 bg-white"
          }`}
        >
          {todo.completed ? "✓" : ""}
        </span>

        <div>
          <p
            className={`text-lg font-bold leading-snug ${
              todo.completed ? "text-slate-400 line-through" : "text-slate-800"
            }`}
          >
            {todo.text}
          </p>

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-full bg-[#F8F3EA] px-3 py-1">
              Added: {formatDateTime(todo.createdAt)}
            </span>

            {todo.completedAt && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                Completed: {formatDateTime(todo.completedAt)}
              </span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}

function getTime(date?: string) {
  if (!date) return 0;

  const parsedDate = new Date(date);
  const time = parsedDate.getTime();

  return Number.isNaN(time) ? 0 : time;
}

function formatDateTime(date?: string) {
  if (!date) return "Unknown time";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown time";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}