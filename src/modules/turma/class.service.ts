import { Class, Instructor, Student } from "../../models";

export class ClassService {

  // ✅ CREATE (já existia - mantido)
  async create(data: {
    name: string;
    course: string;
    instructorId: number;
  }) {

    const instructor = await Instructor.findByPk(data.instructorId);

    if (!instructor) {
      throw new Error("Instructor not found.");
    }

    return Class.create(data);
  }

  // ✅ LIST (já existia - mantido)
  async list() {
    return Class.findAll({
      include: [
        {
          model: Instructor,
          attributes: ["id", "name", "email"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });
  }

  // ✅ GET BY ID
  async getById(id: number) {

    const turma = await Class.findByPk(id, {
      include: [
        {
          model: Instructor,
          attributes: ["id", "name", "email"]
        }
      ]
    });

    if (!turma) {
      throw new Error("Class not found.");
    }

    return turma;
  }

  // ✅ UPDATE
  async update(id: number, data: {
    name?: string;
    course?: string;
    instructorId?: number;
  }) {

    const turma = await Class.findByPk(id);

    if (!turma) {
      throw new Error("Class not found.");
    }

    // Se trocar instrutor, validar
    if (data.instructorId) {
      const instructor = await Instructor.findByPk(data.instructorId);
      if (!instructor) {
        throw new Error("Instructor not found.");
      }
    }

    await turma.update(data);

    return turma;
  }

  // ✅ DELETE (com proteção)
  async delete(id: number) {

    const turma = await Class.findByPk(id);

    if (!turma) {
      throw new Error("Class not found.");
    }

    // 🔒 Verifica se existem alunos vinculados
    const studentsCount = await Student.count({
      where: { classId: id }
    });

    if (studentsCount > 0) {
      throw new Error("Cannot delete class with students enrolled.");
    }

    await turma.destroy();

    return { message: "Class deleted successfully." };
  }
}
