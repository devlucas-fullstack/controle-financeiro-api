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
transactionsRoute.get(
  "/dashboard",
  allowRoles("user", "admin"),
  transactionsController.dashboard,
);
transactionsRoute.get(
  "/dashboard/admin",
  allowRoles("admin"),
  transactionsController.dashboardAdmin,
);
transactionsRoute.get(
  "/expense-chart",
  allowRoles("user"),
  transactionsController.expensesChart,
);
transactionsRoute.get(
  "/monthly-chart",
  allowRoles("user"),
  transactionsController.monthlyChart,
);
transactionsRoute.get(
  "/users-transaction",
  allowRoles("admin"),
  transactionsController.usersTransactions,
);

export { transactionsRoute };
