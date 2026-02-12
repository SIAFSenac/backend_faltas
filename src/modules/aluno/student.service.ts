import { Student, Class } from "../../models";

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
      include: [Class]
    });
  }
}
