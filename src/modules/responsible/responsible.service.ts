import { Responsible, Student } from "../../models";

export class ResponsibleService {

  async create(data: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
    address?: string;
    primaryContact?: boolean;
    studentId: number;
  }) {

    const student = await Student.findByPk(data.studentId);

    if (!student) {
      throw new Error("Student not found.");
    }

    // 🔹 Se for contato principal, garantir que não exista outro
    if (data.primaryContact) {
      await Responsible.update(
        { primaryContact: false },
        { where: { studentId: data.studentId } }
      );
    }

    return Responsible.create(data);
  }

  async list() {
    return Responsible.findAll();
  }

  async listByStudent(studentId: number) {
    return Responsible.findAll({
      where: { studentId }
    });
  }

  async update(id: number, data: any) {

    const responsible = await Responsible.findByPk(id);

    if (!responsible) {
      throw new Error("Responsible not found.");
    }

    // 🔹 Se for definir como principal, remover dos outros
    if (data.primaryContact) {
      await Responsible.update(
        { primaryContact: false },
        { where: { studentId: responsible.studentId } }
      );
    }

    await responsible.update(data);

    return responsible;
  }

  async delete(id: number) {

    const responsible = await Responsible.findByPk(id);

    if (!responsible) {
      throw new Error("Responsible not found.");
    }

    await responsible.destroy();

    return { message: "Responsible deleted successfully" };
  }
}
