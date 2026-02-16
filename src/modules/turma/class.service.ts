import { Class, Instructor } from "../../models";

export class ClassService {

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

  async list() {
    return Class.findAll({
      include: [Instructor]
    });
  }

  
}
