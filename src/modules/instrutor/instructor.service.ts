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
}
