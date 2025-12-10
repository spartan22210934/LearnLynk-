// frontend/pages/dashboard/today.tsx

import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../lib/supabaseClient"; // assumes you have supabase client setup
import dayjs from "dayjs";

type Task = {
  id: string;
  type: "call" | "email" | "review";
  application_id: string;
  due_at: string;
  status: string;
};

export default function TodayTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    const start = dayjs().startOf("day").toISOString();
    const end = dayjs().endOf("day").toISOString();

    const { data, error } = await supabase
      .from("tasks")
      .select("id,type,application_id,due_at,status")
      .gte("due_at", start)
      .lte("due_at", end)
      .neq("status", "completed")
      .order("due_at", { ascending: true });

    if (error) {
      setError(error.message);
      setTasks([]);
    } else {
      setTasks(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const markComplete = async (id: string) => {
    const { error } = await supabase
      .from("tasks")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }
    setTasks((prev) => prev.filter((t: Task) => t.id !== id));
  };

  if (loading) return <div>Loading tasks due today...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Tasks Due Today</h1>
      {tasks.length === 0 ? (
        <p>No pending tasks due today.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tasks.map((task) => (
            <li
              key={task.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "1rem",
                marginBottom: "1rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div><strong>Type:</strong> {task.type}</div>
                <div><strong>Application:</strong> {task.application_id}</div>
                <div><strong>Due At:</strong> {dayjs(task.due_at).format("YYYY-MM-DD HH:mm")}</div>
                <div><strong>Status:</strong> {task.status}</div>
              </div>
              <button
                onClick={() => markComplete(task.id)}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Mark Complete
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        onClick={fetchTasks}
        style={{
          marginTop: "1rem",
          padding: "0.5rem 1rem",
          backgroundColor: "#3b82f6",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Refresh
      </button>
    </div>
  );
}
