import { Router } from "express";
import { TransactionsController } from "@/controllers/transactions-controller";

const transactionsRoute = Router();
const transactionsController = new TransactionsController();

transactionsRoute.post("/", transactionsController.create);

export { transactionsRoute };
