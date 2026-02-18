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

    // 🔹 Se for contato principal, remove flag dos outros
    if (data.primaryContact) {
      await Responsible.update(
        { primaryContact: false },
        { where: { studentId: data.studentId } }
      );
    }

    return Responsible.create(data);
  }

  // 🔥 Agora list traz o aluno vinculado (melhora admin)
  async list() {
    return Responsible.findAll({
      include: [
        {
          model: Student,
          attributes: ["id", "name"]
        }
      ]
    });
  }

  async listByStudent(studentId: number) {

    const student = await Student.findByPk(studentId);

    if (!student) {
      throw new Error("Student not found.");
    }

    return Responsible.findAll({
      where: { studentId }
    });
  }

  async update(id: number, data: any) {

    const responsible = await Responsible.findByPk(id);

    if (!responsible) {
      throw new Error("Responsible not found.");
    }

    // 🔹 Se estiver marcando como principal, remove dos outros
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

    const wasPrimary = responsible.primaryContact;
    const studentId = responsible.studentId;

    await responsible.destroy();

    // 🔹 Se apagou o contato principal, define outro automaticamente
    if (wasPrimary) {
      const nextResponsible = await Responsible.findOne({
        where: { studentId }
      });

      if (nextResponsible) {
        await nextResponsible.update({ primaryContact: true });
      }
    }

    return { message: "Responsible deleted successfully" };
  }
}
