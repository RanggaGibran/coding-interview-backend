import { Todo } from "../domain/Todo";
import { ITodoRepository } from "../core/ITodoRepository";

export class InMemoryTodoRepository implements ITodoRepository {
  private todos: Todo[] = [];

  async create(
    todoData: Omit<Todo, "id" | "createdAt" | "updatedAt">
  ): Promise<Todo> {
    const id = `todo-${Math.floor(Math.random() * 1000000)}`;
    const now = new Date();

    const todo: Todo = {
      ...todoData,
      id,
      createdAt: now,
      updatedAt: now,
    };

    this.todos.push(todo);
    return { ...todo }; // balikin copy biar ga kena mutasi
  }

  async update(
    id: string,
    updates: Partial<Omit<Todo, "id" | "userId" | "createdAt">>
  ): Promise<Todo | null> {
    const index = this.todos.findIndex((t) => t.id === id);

    if (index === -1) {
      return null;
    }

    // bikin updatedAt minimal 1ms lebih baru dari sebelumnya
    const currentUpdatedAt = this.todos[index].updatedAt.getTime();
    const now = Date.now();
    const newUpdatedAt = new Date(Math.max(now, currentUpdatedAt + 1));

    this.todos[index] = {
      ...this.todos[index],
      ...updates,
      updatedAt: newUpdatedAt,
    };

    return { ...this.todos[index] }; // Return copy juga
  }

  async findById(id: string): Promise<Todo | null> {
    const todo = this.todos.find((t) => t.id === id);
    return todo || null;
  }

  async findByUserId(userId: string): Promise<Todo[]> {
    return this.todos.filter((t) => t.userId === userId);
  }

  async findDueReminders(currentTime: Date): Promise<Todo[]> {
    return this.todos.filter((t) => t.remindAt && t.remindAt <= currentTime && t.status === "PENDING");
  }
}
