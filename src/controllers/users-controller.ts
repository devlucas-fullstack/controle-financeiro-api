import { Request, Response } from "express";
import { z } from "zod";
import { hash } from "bcrypt";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";

class UsersController {
  async create(req: Request, res: Response) {
    const bodySchema = z.object({
      name: z.string().min(3, { message: "Informe um nome válido!" }),
      email: z.string().email({ message: "Informe um email válido!" }),
      password: z
        .string()
        .min(6, { message: "Informe uma senha com no mínimo 6 dígitos!" }),
      role: z.enum(["user", "admin"]).default("user"),
    });

    const { name, email, password, role } = bodySchema.parse(req.body);

    const hashedPassword = await hash(password, 8);

    const user = await prisma.users.findFirst({ where: { email } });

    if (user) {
      throw new AppError("Usuário existente!");
    }

    await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });

    res.status(201).json();
  }
}

export { UsersController };
