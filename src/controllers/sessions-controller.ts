import { Request, Response } from "express";

class SessionsController {
  async create(req: Request, res: Response) {
    res.json("teste");
  }
}

export { SessionsController };
