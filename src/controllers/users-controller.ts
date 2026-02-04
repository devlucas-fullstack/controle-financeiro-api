import { Request, Response } from "express";

class UsersController {
  async create(req: Request, res: Response) {
    res.json("teste");
  }
}

export { UsersController };
