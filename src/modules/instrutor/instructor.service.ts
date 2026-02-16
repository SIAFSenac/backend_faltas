import { Instructor } from "../../models";
import bcrypt from "bcryptjs";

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

  async list() {
    return Instructor.findAll({
      attributes: { exclude: ["password"] }
    });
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
