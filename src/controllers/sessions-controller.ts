import { Request, Response } from "express";
import { z } from "zod";
import { compare } from "bcrypt";
import { AppError } from "@/utils/AppError";
import { prisma } from "@/database/prisma";
import { jwtConfig } from "@/configs/jwt";
import { sign } from "jsonwebtoken";

class SessionsController {
  async create(req: Request, res: Response) {
    const bodySchema = z.object({
      email: z.string().email({ message: "Informe um email válido!" }),
      password: z
        .string()
        .trim()
        .min(6, { message: "Informe uma senha com no mínimo 6 dígitos!" }),
    });

    const { email, password } = bodySchema.parse(req.body);

    const user = await prisma.users.findFirst({ where: { email } });

    if (!user) {
      throw new AppError("Email e/ou senha inválido!");
    }

    const matchedPassword = await compare(password, user.password);

    if (!matchedPassword) {
      throw new AppError("Email e/ou senha inválido!");
    }

    const { secret, expiresIn } = jwtConfig;
    const token = sign({ role: user.role }, secret, {
      expiresIn,
      subject: String(user.id),
    });

    res.status(201).json({ user, token });
  }
}

export { SessionsController };
