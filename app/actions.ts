"use server";

import { prisma } from "../lib/prisma";
import { revalidatePath, revalidateTag } from "next/cache";

export async function addTask(formData: FormData) {
  const taskName = formData.get("taskName");

  if (typeof taskName !== "string" || !taskName.trim()) {
    return { success: false, message: "Please enter a task!" };
  }

  try {
    const task = await prisma.task.create({
      data: { title: taskName.trim() },
    });

    revalidateTag("tasks", "max");
    revalidatePath("/");

    return { success: true, task };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Unable to add task." };
  }
}

export async function toggleTask(id: string) {
  try {
    const task = await prisma.task.findUnique({ where: { id } });

    if (!task) {
      return { success: false, message: "Task not found." };
    }

    await prisma.task.update({
      where: { id },
      data: { completed: !task.completed },
    });

    revalidateTag("tasks", "max");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Unable to update task." };
  }
}

export async function editTask(id: string, title: string) {
  if (!title.trim()) {
    return { success: false, message: "Task name cannot be empty." };
  }

  try {
    await prisma.task.update({
      where: { id },
      data: { title: title.trim() },
    });

    revalidateTag("tasks", "max");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Unable to edit task." };
  }
}

export async function deleteTask(id: string) {
  try {
    await prisma.task.delete({ where: { id } });

    revalidateTag("tasks", "max");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Unable to delete task." };
  }
}