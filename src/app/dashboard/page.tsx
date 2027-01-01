"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";

interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
}

interface TaskItem {
  _id: string;
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const redirectToLogin = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }, [router]);

  const fetchProtectedTasks = useCallback(
    async (token: string) => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401) {
          redirectToLogin();
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch tasks");
        }

        setTasks(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load protected tasks");
      } finally {
        setLoading(false);
      }
    },
    [redirectToLogin]
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      redirectToLogin();
      return;
    }

    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      try {
        setUser(JSON.parse(rawUser));
      } catch {
        setUser(null);
      }
    }

    fetchProtectedTasks(token);
  }, [fetchProtectedTasks, redirectToLogin]);

  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      redirectToLogin();
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, priority })
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const created = await response.json();
      if (!response.ok) {
        throw new Error(created.error || "Could not create task");
      }

      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    taskId: string,
    status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE"
  ) {
    const token = localStorage.getItem("token");
    if (!token) {
      redirectToLogin();
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const updated = await response.json();
      if (!response.ok) {
        throw new Error(updated.error || "Update failed");
      }

      setTasks((prev) => prev.map((item) => (item._id === taskId ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update task");
    }
  }

  async function handleDeleteTask(taskId: string) {
    const token = localStorage.getItem("token");
    if (!token) {
      redirectToLogin();
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Delete failed");
      }

      setTasks((prev) => prev.filter((item) => item._id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete task");
    }
  }

  if (loading && !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-slate-600">Verifying session...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">TaskMatrix Dashboard</h1>
          {user && (
            <p className="text-sm text-slate-600">
              Signed in as {user.name} ({user.email}) &middot; Role: {user.role}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={redirectToLogin}
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Sign Out
        </button>
      </header>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Create Task (JWT Protected)
        </h2>
        <form onSubmit={handleAddTask} className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            className="rounded border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as "LOW" | "MEDIUM" | "HIGH")
            }
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Add Task"}
          </button>
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short description (optional)"
            className="rounded border border-slate-300 px-3 py-2 text-sm sm:col-span-4"
          />
        </form>
      </section>

      <section className="mt-6">
        <h2 className="text-base font-semibold text-slate-900">
          Your Tasks ({tasks.length})
        </h2>

        {loading ? (
          <p className="mt-3 text-sm text-slate-600">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="mt-3 rounded border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
            No tasks yet. Add one above to test the JWT-protected API.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="font-medium text-slate-900">{task.title}</p>
                  {task.description && (
                    <p className="text-sm text-slate-600">{task.description}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">Priority: {task.priority}</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(event) =>
                      handleStatusChange(
                        task._id,
                        event.target.value as
                          | "TODO"
                          | "IN_PROGRESS"
                          | "IN_REVIEW"
                          | "DONE"
                      )
                    }
                    className="rounded border border-slate-300 px-2 py-1 text-xs"
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="DONE">Done</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task._id)}
                    className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
