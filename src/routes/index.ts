import { Router } from "express";
import { usersRoute } from "./users-route";
import { sessionsRoute } from "./sessions-route";
import { transactionsRoute } from "./transactions-route";
import { ensureAuthenticated } from "@/middlewares/ensure-authenticated";

const routes = Router();

// Rotas públicas
routes.use("/users", usersRoute);
routes.use("/sessions", sessionsRoute);

// Rotas privadas
routes.use(ensureAuthenticated);
routes.use("/transactions", transactionsRoute);

export { routes };
