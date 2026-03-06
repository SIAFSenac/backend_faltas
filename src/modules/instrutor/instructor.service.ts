import { Instructor } from "../../models";
import bcrypt from "bcryptjs";
import { Op } from "sequelize";

export class InstructorService {

  async create(data: {
    name: string;
    email: string;
    password: string;
    role: "INSTRUCTOR" | "COORDINATION";
  }) {

    const existing = await Instructor.findOne({
      where: { email: data.email }
    });

    if (existing) {
      throw new Error("Email already exists.");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return Instructor.create({
      ...data,
      password: hashedPassword
    });
  }

  async list(params: {
    page?: number;
    limit?: number;
    role?: "INSTRUCTOR" | "COORDINATION" | "SUPER_ADMIN";
    q?: string;
  }) {
    const where: any = {};

    if (params.role) {
      where.role = params.role;
    }

    if (params.q) {
      where.name = { [Op.like]: `%${params.q}%` };
    }

    const page = params.page;
    const limit = params.limit;

    if (!page && !limit) {
      return Instructor.findAll({
        where,
        attributes: { exclude: ["password"] },
        order: [["createdAt", "DESC"]],
      });
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const offset = (safePage - 1) * safeLimit;

    const result = await Instructor.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
      limit: safeLimit,
      offset,
    });

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data: result.rows
    };
  }

  // 🆕 Atualizar nome e role
  async update(id: number, data: {
    name?: string;
    role?: "INSTRUCTOR" | "COORDINATION";
  }) {

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    await instructor.update(data);

    return instructor;
  }

  // 🆕 Resetar senha para padrão
  async resetPassword(id: number) {

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    const defaultPassword = "senac@1234";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    await instructor.update({
      password: hashedPassword
    });

    return {
      message: "Senha redefinida para padrão: senac@1234"
    };
  }

  // 🆕 Excluir instrutor
  async delete(id: number) {

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    await instructor.destroy();

    return { message: "Instrutor removido com sucesso." };
  }

}
