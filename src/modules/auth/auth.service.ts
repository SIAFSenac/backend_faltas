import { Instructor, InstructorAccess } from "../../models";
import bcrypt from "bcryptjs";
import { generateToken } from "../../shared/utils/jwt";

export class AuthService {
  async login(email: string, password: string) {
    const user = await Instructor.findOne({ where: { email } });

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      throw new Error("Invalid credentials");
    }

    await InstructorAccess.create({
      instructorId: user.id,
    });

    const token = generateToken({
      id: user.id,
      role: user.role,
      email: user.email
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role
      }
    };
  }
}
