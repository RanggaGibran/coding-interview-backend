import express, { Express, Request, Response } from "express";
import { IHttpServer, RouteHandler } from "./HttpServerShell";

export class ExpressHttpServer implements IHttpServer {
  private app: Express;
  private server: any;

  constructor() {
    this.app = express();
    this.app.use(express.json());
  }

  registerRoute(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    handler: RouteHandler
  ): void {
    const wrappedHandler = async (req: Request, res: Response) => {
      try {
        await handler(req, res);
      } catch (error) {
        console.error(`Error di ${method} ${path}:`, error);
        if (!res.headersSent) {
          res.status(500).json({ error: "Internal server error" });
        }
      }
    };

    switch (method) {
      case "GET":
        this.app.get(path, wrappedHandler);
        break;
      case "POST":
        this.app.post(path, wrappedHandler);
        break;
      case "PUT":
        this.app.put(path, wrappedHandler);
        break;
      case "PATCH":
        this.app.patch(path, wrappedHandler);
        break;
      case "DELETE":
        this.app.delete(path, wrappedHandler);
        break;
    }
  }

  async listen(port: number): Promise<void> {
    return new Promise((resolve) => {
      this.server = this.app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
        resolve();
      });
    });
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.server) {
        this.server.close((err: Error) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }
}
