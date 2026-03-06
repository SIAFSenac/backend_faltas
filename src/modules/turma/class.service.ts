import { Class, Instructor, Student } from "../../models";
import { Op, WhereOptions } from "sequelize";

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
  async list(page?: number, limit?: number, instructorId?: number, q?: string) {
    const where: WhereOptions = {};
    if (instructorId) {
      (where as any).instructorId = instructorId;
    }
    if (q) {
      (where as any)[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { course: { [Op.like]: `%${q}%` } }
      ];
    }

    if (!page && !limit) {
      return Class.findAll({
        where,
        include: [
          {
            model: Instructor,
            attributes: ["id", "name", "email"]
          }
        ],
        order: [["createdAt", "DESC"]]
      });
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const offset = (safePage - 1) * safeLimit;

    const result = await Class.findAndCountAll({
      where,
      include: [
        {
          model: Instructor,
          attributes: ["id", "name", "email"]
        }
      ],
      limit: safeLimit,
      offset,
      order: [["createdAt", "DESC"]]
    });

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data: result.rows
    };
  }

  // ✅ GET BY ID
  async getById(id: number, instructorId?: number) {

    const turma = await Class.findOne({
      where: {
        id,
        ...(instructorId ? { instructorId } : {})
      },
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
