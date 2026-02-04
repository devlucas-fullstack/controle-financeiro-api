import { Router } from "express";
import { usersRoute } from "./users-route";
import { sessionsRoute } from "./sessions-route";

const routes = Router();

routes.use("/users", usersRoute);
routes.use("/sessions", sessionsRoute);

export { routes };
