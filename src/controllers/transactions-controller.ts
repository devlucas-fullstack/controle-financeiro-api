import { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "@/utils/AppError";
import { prisma } from "@/database/prisma";

class TransactionsController {
  async create(req: Request, res: Response) {
    const bodySchema = z.object({
      type: z.enum(["income", "expense"]),
      description: z.string().min(3, {
        message: "Informe uma descrição com no mínimo 3 caractéres!",
      }),
      amount: z.number().positive(),
      category: z.enum([
        "food",
        "transport",
        "others",
        "accommodation",
        "health",
        "education",
        "leisure",
        "shopping",
        "accounts",
        "bonus",
        "salary",
        "investments",
        "freelance",
      ]),
      date: z.string().min(1, { message: "Informe uma data!" }),
    });

    const { type, description, amount, category, date } = bodySchema.parse(
      req.body,
    );

    if (!req.user.id) {
      throw new AppError("Não autorizado!", 401);
    }

    await prisma.transactions.create({
      data: {
        type,
        description,
        amount,
        category,
        date: new Date(date),
        userId: req.user.id,
      },
    });

    return res.status(201).json();
  }

  async index(req: Request, res: Response) {
    if (!req.user.id) {
      throw new AppError("Não autorizado!", 401);
    }

    const { role, id: userId } = req.user;
    const where: any = {};

    if (role === "user") {
      where.userId = userId;
    }

    const transactions = await prisma.transactions.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.json(transactions);
  }

  async remove(req: Request, res: Response) {
    const paramsSchema = z.object({
      id: z.string().uuid(),
    });

    const { id } = paramsSchema.parse(req.params);

    await prisma.transactions.delete({
      where: { id },
    });

    return res.json();
  }
}

export { TransactionsController };
