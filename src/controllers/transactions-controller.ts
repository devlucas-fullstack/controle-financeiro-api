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

  async dashboard(req: Request, res: Response) {
    const userId = req.user.id;

    const year = req.query.year
      ? Number(req.query.year)
      : new Date().getFullYear();
    const month = req.query.month ? Number(req.query.month) : undefined;

    let startDate: Date;
    let endDate: Date;

    if (month) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 1);
    } else {
      startDate = new Date(year, 0, 1);
      endDate = new Date(year + 1, 0, 1);
    }

    const income = await prisma.transactions.aggregate({
      where: {
        userId,
        type: "income",
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const expense = await prisma.transactions.aggregate({
      where: {
        userId,
        type: "expense",
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const incomeValue = income._sum.amount ?? 0;
    const expenseValue = expense._sum.amount ?? 0;

    const totalUsers = await Promise.all([
      prisma.users.count({ where: { role: "user" } }),
    ]);

    return res.json({
      income: incomeValue,
      expense: expenseValue,
      balance: incomeValue - expenseValue,
      totalUsers,
    });
  }

  async dashboardAdmin(req: Request, res: Response) {
    const income = await prisma.transactions.aggregate({
      where: { type: "income" },
      _sum: {
        amount: true,
      },
    });

    const expense = await prisma.transactions.aggregate({
      where: { type: "expense" },
      _sum: {
        amount: true,
      },
    });

    const totalUsers = await Promise.all([
      prisma.users.count({ where: { role: "user" } }),
    ]);

    const incomeValue = income._sum.amount ?? 0;
    const expenseValue = expense._sum.amount ?? 0;

    return res.json({
      income: incomeValue,
      expense: expenseValue,
      balance: incomeValue - expenseValue,
      totalUsers,
    });
  }

  async expensesChart(req: Request, res: Response) {
    const userId = req.user.id;

    const year = req.query.year
      ? Number(req.query.year)
      : new Date().getFullYear();
    const month = req.query.month ? Number(req.query.month) : undefined;

    let startDate: Date;
    let endDate: Date;

    if (month) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 1);
    } else {
      startDate = new Date(year, 0, 1);
      endDate = new Date(year + 1, 0, 1);
    }

    const expenses = await prisma.transactions.groupBy({
      by: ["category"],
      where: {
        userId,
        type: "expense",
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
      orderBy: {
        _sum: {
          amount: "desc",
        },
      },
    });

    const formatted = expenses.map((item) => ({
      name: item.category,
      value: Number(item._sum.amount),
    }));

    return res.json(formatted);
  }

  async monthlyChart(req: Request, res: Response) {
    const userId = req.user.id;

    const transactions = await prisma.transactions.findMany({
      where: { userId },
      select: {
        amount: true,
        type: true,
        createdAt: true,
      },
    });

    const months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];

    const chartData: Record<number, { receitas: number; despesas: number }> =
      {};

    transactions.forEach((t) => {
      const month = new Date(t.createdAt).getMonth();

      if (!chartData[month]) {
        chartData[month] = { receitas: 0, despesas: 0 };
      }

      if (t.type === "income") {
        chartData[month].receitas += Number(t.amount);
      }

      if (t.type === "expense") {
        chartData[month].despesas += Number(t.amount);
      }
    });

    const result = Object.keys(chartData).map((monthIndex) => ({
      month: months[Number(monthIndex)],
      receitas: chartData[Number(monthIndex)].receitas,
      despesas: chartData[Number(monthIndex)].despesas,
    }));

    return res.json(result);
  }

  async usersTransactions(req: Request, res: Response) {
    const users = await prisma.users.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const transactions = await prisma.transactions.groupBy({
      by: ["userId", "type"],
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    });

    const financialMap: Record<
      string,
      { income: number; expense: number; count: number }
    > = {};

    transactions.forEach((t) => {
      if (!financialMap[t.userId]) {
        financialMap[t.userId] = { income: 0, expense: 0, count: 0 };
      }

      if (t.type === "income") {
        financialMap[t.userId].income = Number(t._sum.amount ?? 0);
      }

      if (t.type === "expense") {
        financialMap[t.userId].expense = Number(t._sum.amount ?? 0);
      }

      financialMap[t.userId].count += t._count._all;
    });

    const result = users.map((user) => {
      const income = financialMap[user.id]?.income ?? 0;
      const expense = financialMap[user.id]?.expense ?? 0;
      const transactionsCount = financialMap[user.id]?.count ?? 0;

      return {
        user: user.name,
        role: user.role,
        email: user.email,
        transactionsCount,
        income,
        expense,
        balance: income - expense,
      };
    });

    return res.json(result);
  }
}

export { TransactionsController };
