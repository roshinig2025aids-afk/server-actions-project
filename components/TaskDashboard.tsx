"use client";

import { useState, useOptimistic, useTransition } from "react";
import {
  addTask,
  toggleTask,
  editTask,
  deleteTask,
} from "../app/actions";

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date | string;
};

type Operation =
  | { type: "add"; task: Task }
  | { type: "toggle"; id: string }
  | { type: "edit"; id: string; title: string }
  | { type: "delete"; id: string };

export default function TaskDashboard({
  initialTasks,
}: {
  initialTasks: Task[];
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const [optimisticTasks, updateOptimistic] = useOptimistic(
    tasks,
    (current: Task[], operation: Operation): Task[] => {
      switch (operation.type) {
        case "add":
          return [...current, operation.task];

        case "toggle":
          return current.map((task) =>
            task.id === operation.id
              ? { ...task, completed: !task.completed }
              : task
          );

        case "edit":
          return current.map((task) =>
            task.id === operation.id
              ? { ...task, title: operation.title }
              : task
          );

        case "delete":
          return current.filter((task) => task.id !== operation.id);

        default:
          return current;
      }
    }
  );

  const total = optimisticTasks.length;
  const completed = optimisticTasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTask.trim();

    if (!title) {
      setError("Please enter a task.");
      return;
    }

    setError("");

    const formData = new FormData();
    formData.set("taskName", title);

    const temporaryTask: Task = {
      id: `temporary-${Date.now()}`,
      title,
      completed: false,
      createdAt: new Date(),
    };

    startTransition(async () => {
      updateOptimistic({
        type: "add",
        task: temporaryTask,
      });

      const result = await addTask(formData);

      if (result.success && result.task) {
        setTasks((current) => [...current, result.task]);
        setNewTask("");
      } else {
        setError(
          result.message ?? "Unable to add task. Please try again."
        );
      }
    });
  }

  function handleToggle(task: Task) {
    setError("");

    startTransition(async () => {
      updateOptimistic({
        type: "toggle",
        id: task.id,
      });

      const result = await toggleTask(task.id);

      if (result.success) {
        setTasks((current) =>
          current.map((item) =>
            item.id === task.id
              ? { ...item, completed: !item.completed }
              : item
          )
        );
      } else {
        setError(
          result.message ?? "Unable to update task. Please try again."
        );
      }
    });
  }

  function handleEdit(id: string) {
    const title = editTitle.trim();

    if (!title) {
      setError("Task name cannot be empty.");
      return;
    }

    setError("");

    startTransition(async () => {
      updateOptimistic({
        type: "edit",
        id,
        title,
      });

      const result = await editTask(id, title);

      if (result.success) {
        setTasks((current) =>
          current.map((task) =>
            task.id === id
              ? { ...task, title }
              : task
          )
        );

        setEditingId(null);
        setEditTitle("");
      } else {
        setError(
          result.message ?? "Unable to edit task. Please try again."
        );
      }
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setError("");

    startTransition(async () => {
      updateOptimistic({
        type: "delete",
        id,
      });

      const result = await deleteTask(id);

      if (result.success) {
        setTasks((current) =>
          current.filter((task) => task.id !== id)
        );
      } else {
        setError(
          result.message ?? "Unable to delete task. Please try again."
        );
      }
    });
  }

  return (
    <main className="dashboard">
      <style jsx>{`
        .dashboard {
          min-height: 100vh;
          background: #f4f1ff;
          padding: 35px 18px;
          color: #292344;
          font-family: Arial, sans-serif;
        }

        .container {
          max-width: 950px;
          margin: auto;
        }

        .hero {
          padding: 35px;
          border-radius: 22px;
          color: white;
          background: linear-gradient(120deg, #5735bd, #9274ef);
          margin-bottom: 24px;
          box-shadow: 0 12px 30px #5735bd30;
        }

        .hero h1 {
          margin: 0 0 10px;
          font-size: 30px;
        }

        .hero p {
          margin: 0;
          opacity: 0.9;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 22px;
        }

        .card {
          background: white;
          border-radius: 17px;
          padding: 23px;
          margin-bottom: 20px;
          box-shadow: 0 5px 20px #2923440c;
        }

        .stats .card {
          margin: 0;
        }

        .stats span {
          color: #817b96;
          font-size: 14px;
        }

        .stats h2 {
          color: #6947d1;
          font-size: 30px;
          margin: 10px 0 0;
        }

        .bar {
          height: 11px;
          background: #eee9fc;
          border-radius: 20px;
          overflow: hidden;
          margin-top: 14px;
        }

        .fill {
          height: 100%;
          background: linear-gradient(90deg, #6745ce, #a28af5);
          transition: width 0.3s;
        }

        .form {
          display: flex;
          gap: 10px;
        }

        .form input,
        .editInput {
          flex: 1;
          min-width: 0;
          padding: 14px;
          border: 1px solid #e4def4;
          border-radius: 10px;
          font-size: 15px;
        }

        button {
          cursor: pointer;
          border: none;
          border-radius: 9px;
          padding: 11px 15px;
          font-weight: 600;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .addButton {
          color: white;
          background: #6845d0;
        }

        .task {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 17px 0;
          border-bottom: 1px solid #eeeaf5;
        }

        .task:last-child {
          border-bottom: none;
        }

        .task input[type="checkbox"] {
          width: 19px;
          height: 19px;
          accent-color: #6845d0;
        }

        .taskTitle {
          flex: 1;
          overflow-wrap: anywhere;
        }

        .done {
          text-decoration: line-through;
          color: #9993aa;
        }

        .actions {
          display: flex;
          gap: 7px;
        }

        .editButton {
          color: #6040c5;
          background: #eeeafd;
        }

        .deleteButton {
          color: #d64a4a;
          background: #fff0f0;
        }

        .error {
          color: #c62828;
          background: #fff0f0;
          padding: 12px;
          border-radius: 9px;
        }

        .empty {
          text-align: center;
          padding: 30px;
          color: #918ba3;
        }

        .editForm {
          display: flex;
          gap: 8px;
          flex: 1;
        }

        @media (max-width: 600px) {
          .stats {
            grid-template-columns: 1fr;
          }

          .task {
            flex-wrap: wrap;
          }

          .actions {
            margin-left: 30px;
          }

          .form {
            flex-direction: column;
          }

          .hero {
            padding: 25px;
          }
        }
      `}</style>

      <div className="container">
        <header className="hero">
          <h1>✦ My Task Dashboard</h1>
          <p>Plan your day. Stay focused. Achieve more.</p>
        </header>

        <section className="stats">
          <div className="card">
            <span>Total Tasks</span>
            <h2>{total}</h2>
          </div>

          <div className="card">
            <span>Completed</span>
            <h2>{completed}</h2>
          </div>

          <div className="card">
            <span>Pending</span>
            <h2>{pending}</h2>
          </div>
        </section>

        <section className="card">
          <h2>Your Progress</h2>
          <strong>{progress}% completed</strong>

          <div className="bar">
            <div
              className="fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="card">
          <h2>＋ Add a New Task</h2>

          <form className="form" onSubmit={handleAdd}>
            <input
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="What do you need to do?"
            />

            <button
              type="submit"
              className="addButton"
              disabled={isPending}
            >
              + Add Task
            </button>
          </form>
        </section>

        <section className="card">
          <h2>☑ My Tasks</h2>

          {error && <p className="error">{error}</p>}

          {optimisticTasks.length === 0 ? (
            <div className="empty">
              <h3>No tasks yet!</h3>
              <p>Add your first task and get started.</p>
            </div>
          ) : (
            optimisticTasks.map((task) => (
              <div className="task" key={task.id}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task)}
                  disabled={isPending}
                  aria-label={`Complete ${task.title}`}
                />

                {editingId === task.id ? (
                  <div className="editForm">
                    <input
                      className="editInput"
                      value={editTitle}
                      onChange={(event) =>
                        setEditTitle(event.target.value)
                      }
                    />

                    <button
                      type="button"
                      className="editButton"
                      disabled={isPending}
                      onClick={() => handleEdit(task.id)}
                    >
                      Save
                    </button>

                    <button
                      type="button"
                      className="deleteButton"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <span
                      className={`taskTitle ${
                        task.completed ? "done" : ""
                      }`}
                    >
                      {task.title}
                    </span>

                    <div className="actions">
                      <button
                        type="button"
                        className="editButton"
                        disabled={isPending}
                        onClick={() => {
                          setEditingId(task.id);
                          setEditTitle(task.title);
                        }}
                      >
                        ✎ Edit
                      </button>

                      <button
                        type="button"
                        className="deleteButton"
                        disabled={isPending}
                        onClick={() => handleDelete(task.id)}
                      >
                        ✕ Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}