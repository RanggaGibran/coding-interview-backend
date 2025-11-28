import { InMemoryUserRepository } from "../infra/InMemoryUserRepository";
import { InMemoryTodoRepository } from "../infra/InMemoryTodoRepository";
import { SimpleScheduler } from "../infra/SimpleScheduler";
import { TodoService } from "../core/TodoService";
import { ExpressHttpServer } from "../infra/ExpressHttpServer";

async function bootstrap() {
  // setup semua dependencies
  const userRepo = new InMemoryUserRepository();
  const todoRepo = new InMemoryTodoRepository();
  const scheduler = new SimpleScheduler();
  const todoService = new TodoService(todoRepo, userRepo);
  const httpServer = new ExpressHttpServer();

  // daftarin semua routes
  // buat user baru
  httpServer.registerRoute("POST", "/users", async (req, res) => {
    try {
      const { email, name } = req.body;
      if (!email || !name) {
        return res.status(400).json({ error: "Email and name are required" });
      }
      const user = await userRepo.create({ email, name });
      res.status(201).json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // bikin todo baru
  httpServer.registerRoute("POST", "/todos", async (req, res) => {
    try {
      const todo = await todoService.createTodo(req.body);
      res.status(201).json(todo);
    } catch (error: any) {
      if (error.message === "User not found" || error.message === "Title is required") {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });

  // ambil semua todo punya user tertentu
  httpServer.registerRoute("GET", "/users/:id/todos", async (req, res) => {
    try {
      const todos = await todoService.getTodosByUser(req.params.id);
      res.json(todos);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Tandain todo udah selesai
  httpServer.registerRoute("PATCH", "/todos/:id/complete", async (req, res) => {
    try {
      const todo = await todoService.completeTodo(req.params.id);
      res.json(todo);
    } catch (error: any) {
      if (error.message === "Not found") {
        res.status(404).json({ error: "Todo not found" });
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });

  // jalanin scheduler buat cek reminder tiap 60 detik
  scheduler.scheduleRecurring("reminder-check", 60000, () => 
    todoService.processReminders()
  );

  // start server
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
  await httpServer.listen(PORT);
  
  console.log("Todo Reminder Service - Bootstrap Complete");
  console.log("Repositories and services initialized.");
  console.log(`HTTP server running on port ${PORT}`);
  console.log("Scheduler running for reminder processing.");
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});

bootstrap().catch(console.error);
