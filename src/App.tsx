import { useEffect, useState } from "react";
import { Link, Route, HashRouter, Routes, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import { HomeHero, DemoBanner, HomeIdentity, BoardSection } from "./components/Homepage";
import PostTask from "./pages/PostTask";
import TaskDetail from "./pages/TaskDetail";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import { useIdentity } from "./lib/useIdentity";
import { useCollection } from "./lib/useDb";
import { seedDemoTasks, taskPath, type TaskRecord, type TaskValue } from "./lib/tasks";

function HomePage() {
  const identity = useIdentity();
  // The board is readable before sign-in, so the examples are there on the first visit.
  const tasks = useCollection<TaskValue>("tasks", { orderBy: "createdAt", dir: "asc" });
  const [seeded, setSeeded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (tasks.loading || tasks.error || seeded) return;
    void seedDemoTasks(tasks)
      .then(() => setSeeded(true))
      .catch(() => setSeeded(true));
    // Runs once the first read lands; the seed writes tell the list to fetch again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks.loading, tasks.error]);

  /** Accepting takes the task on and opens it, so the worker can send the work straight away. */
  async function accept(record: TaskRecord) {
    if (!identity.hasPick) await identity.pickDemoProfile();
    const name = identity.name || identity.profileName === "newcomer" ? "Newcomer" : identity.name;
    await tasks.put(record.key, {
      ...record.value,
      worker: record.value.worker || name,
      workerName: record.value.workerName || name,
      status: "taken",
      acceptedAt: record.value.acceptedAt || new Date().toISOString(),
    });
    navigate(taskPath(record.key));
  }

  return (
    <>
      <HomeHero />
      <DemoBanner />
      <HomeIdentity />
      <BoardSection
        tasks={tasks.records}
        loading={identity.loading || tasks.loading}
        error={tasks.error}
        hasPick={identity.hasPick}
        identityName={identity.name}
        onAccept={accept}
        accepting={false}
      />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="post" element={<PostTask />} />
          <Route path="task/:key" element={<TaskDetail />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export { Link };
