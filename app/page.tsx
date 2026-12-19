import TaskDashboard from "../components/TaskDashboard";
import { prisma } from "../lib/prisma";
import { cacheTag } from "next/cache";

async function getTasks() {
  "use cache";

  cacheTag("tasks");

  return await prisma.task.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

export default async function Home() {
  const tasks = await getTasks();

  return <TaskDashboard initialTasks={tasks} />;
}