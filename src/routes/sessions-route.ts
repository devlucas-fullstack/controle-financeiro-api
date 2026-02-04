import { Router } from "express";
import { SessionsController } from "@/controllers/sessions-controller";

const sessionsRoute = Router();
const sessionsController = new SessionsController();

sessionsRoute.post("/", sessionsController.create);

export { sessionsRoute };
