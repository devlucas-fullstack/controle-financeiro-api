import { Router } from "express";
import { TransactionsController } from "@/controllers/transactions-controller";
import { allowRoles } from "@/middlewares/allow-roles";

const transactionsRoute = Router();
const transactionsController = new TransactionsController();

transactionsRoute.post("/", allowRoles("user"), transactionsController.create);
transactionsRoute.get(
  "/",
  allowRoles("user", "admin"),
  transactionsController.index,
);
transactionsRoute.delete(
  "/:id",
  allowRoles("user"),
  transactionsController.remove,
);

export { transactionsRoute };
