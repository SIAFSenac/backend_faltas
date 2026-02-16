import bcrypt from "bcrypt";
import { Class, Student, Responsible, Instructor } from "../../models";

export class AdminService {

  async createClass(data: any) {
    return Class.create(data);
  }

  async updateClass(id: number, data: any) {
    const item = await Class.findByPk(id);
    if (!item) throw new Error("Turma não encontrada.");
    return item.update(data);
  }

  async deleteClass(id: number) {
    const item = await Class.findByPk(id);
    if (!item) throw new Error("Turma não encontrada.");
    await item.destroy();
    return { message: "Turma removida." };
  }

  async createStudent(data: any) {
    return Student.create(data);
  }

  async updateStudent(id: number, data: any) {
    const item = await Student.findByPk(id);
    if (!item) throw new Error("Aluno não encontrado.");
    return item.update(data);
  }

  async deleteStudent(id: number) {
    const item = await Student.findByPk(id);
    if (!item) throw new Error("Aluno não encontrado.");
    await item.destroy();
    return { message: "Aluno removido." };
  }

  async createResponsible(data: any) {
    return Responsible.create(data);
  }

  async updateResponsible(id: number, data: any) {
    const item = await Responsible.findByPk(id);
    if (!item) throw new Error("Responsável não encontrado.");
    return item.update(data);
  }

  async deleteResponsible(id: number) {
    const item = await Responsible.findByPk(id);
    if (!item) throw new Error("Responsável não encontrado.");
    await item.destroy();
    return { message: "Responsável removido." };
  }

  async resetPassword(userId: number) {

    const user = await Instructor.findByPk(userId);

    if (!user) throw new Error("Usuário não encontrado.");

    const defaultPassword = "123456";

    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    await user.update({
      password: hashedPassword
    });

    return { message: "Senha redefinida para padrão." };
  }
}
