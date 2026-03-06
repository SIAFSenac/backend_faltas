import { Student, Class, FollowUp } from "../../models";
import { Op } from "sequelize";

export class StudentService {

  // ✅ CREATE (mantido)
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

  // ✅ LIST (mantido)
  async list() {
    return Student.findAll({
      where: {
        status: {
          [Op.ne]: "EVASION"
        }
      },
      include: [Class],
      order: [["name", "ASC"]]
    });
  }

  // ✅ LIST BY CLASS (mantido)
  async listByClass(classId: number, page?: number, limit?: number) {
    if (!page && !limit) {
      return Student.findAll({
        where: {
          classId,
          status: {
            [Op.ne]: "EVASION"
          }
        },
        include: [Class],
        order: [["name", "ASC"]]
      });
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const offset = (safePage - 1) * safeLimit;

    const result = await Student.findAndCountAll({
      where: {
        classId,
        status: {
          [Op.ne]: "EVASION"
        }
      },
      include: [Class],
      limit: safeLimit,
      offset,
      order: [["name", "ASC"]]
    });

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data: result.rows
    };
  }

  // ✅ GET BY ID
  async getById(id: number) {

    const student = await Student.findByPk(id, {
      include: [Class]
    });

    if (!student) {
      throw new Error("Student not found.");
    }

    return student;
  }

  // ✅ UPDATE
  async update(id: number, data: {
    name?: string;
    registrationNumber?: string;
    phone?: string;
    classId?: number;
  }) {

    const student = await Student.findByPk(id);

    if (!student) {
      throw new Error("Student not found.");
    }

    // Se mudar turma, validar
    if (data.classId) {
      const classItem = await Class.findByPk(data.classId);
      if (!classItem) {
        throw new Error("Class not found.");
      }
    }

    await student.update(data);

    return student;
  }

  // ✅ DELETE (com proteção)
  async delete(id: number) {

    const student = await Student.findByPk(id);

    if (!student) {
      throw new Error("Student not found.");
    }

    // 🔒 Não permitir excluir se estiver em acompanhamento ativo
    const followUp = await FollowUp.findOne({
      where: {
        studentId: id,
        status: "IN_PROGRESS"
      }
    });

    if (followUp) {
      throw new Error("Cannot delete student with active monitoring.");
    }

    await student.destroy();

    return { message: "Student deleted successfully." };
  }

  // ✅ (Opcional) Resetar status manualmente
  async resetStatus(id: number) {

    const student = await Student.findByPk(id);

    if (!student) {
      throw new Error("Student not found.");
    }

    await student.update({
      status: "ACTIVE",
      riskFlag: false
    });

    return { message: "Student status reset." };
  }

  async listPaginated(page = 1, limit = 10) {

  const offset = (page - 1) * limit;

  const result = await Student.findAndCountAll({
    where: {
      status: {
        [Op.ne]: "EVASION"
      }
    },
    include: [Class],
    limit,
    offset,
    order: [["name", "ASC"]]
  });

  return {
    total: result.count,
    page,
    totalPages: Math.ceil(result.count / limit),
    data: result.rows
  };
}

}
