import { Request, Response } from "express";

class TransactionsController {
  async create(req: Request, res: Response) {
    res.json("Teste");
  }
}

export { TransactionsController };
