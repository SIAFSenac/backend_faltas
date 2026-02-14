import { Student, Class } from "../../models";
import { Op } from "sequelize";

export class StudentService {

  async create(data: {
    name: string;
    registrationNumber: string;
    phone?: string;
    classId: number;
  }) {

    const classItem = await Class.findByPk(data.classId);

    if (!classItem) {
      throw new Error("Class not found.");
    }

    return Student.create(data);
  }

  async list() {
    return Student.findAll({
      where: {
        status: {
          [Op.ne]: "EVASION"
        }
      },
      include: [Class]
    });
  }

  // 🔥 Melhor ainda: listar por turma (ideal para instrutor)
  async listByClass(classId: number) {
    return Student.findAll({
      where: {
        classId,
        status: {
          [Op.ne]: "EVASION"
        }
      },
      include: [Class]
    });
  }
}
