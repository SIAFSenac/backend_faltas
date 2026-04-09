import { Instructor, InstructorAccess } from "../../models";
import bcrypt from "bcryptjs";
import { fn, col, Op } from "sequelize";

export class InstructorService {
  private async attachAccessSummary(instructors: any[]) {
    if (instructors.length === 0) {
      return instructors;
    }

    const instructorIds = instructors.map((instructor) => Number(instructor.id));
    const accessSummaryRows = await InstructorAccess.findAll({
      where: {
        instructorId: {
          [Op.in]: instructorIds,
        },
      },
      attributes: [
        "instructorId",
        [fn("COUNT", col("id")), "accessCount"],
        [fn("MAX", col("loggedAt")), "lastAccessAt"],
      ],
      group: ["instructorId"],
      raw: true,
    });

    const accessSummaryMap = new Map(
      accessSummaryRows.map((row: any) => [
        Number(row.instructorId),
        {
          accessCount: Number(row.accessCount || 0),
          lastAccessAt: row.lastAccessAt || null,
        },
      ])
    );

    return instructors.map((instructor) => {
      const plain = typeof instructor.get === "function" ? instructor.get({ plain: true }) : instructor;
      const summary = accessSummaryMap.get(Number(plain.id));

      return {
        ...plain,
        accessCount: summary?.accessCount || 0,
        lastAccessAt: summary?.lastAccessAt || null,
      };
    });
  }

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

  async list(params: {
    page?: number;
    limit?: number;
    role?: "INSTRUCTOR" | "COORDINATION" | "SUPER_ADMIN";
    q?: string;
  }) {
    const where: any = {};

    if (params.role) {
      where.role = params.role;
    }

    if (params.q) {
      where.name = { [Op.like]: `%${params.q}%` };
    }

    const page = params.page;
    const limit = params.limit;

    if (!page && !limit) {
      const rows = await Instructor.findAll({
        where,
        attributes: { exclude: ["password"] },
        order: [["createdAt", "DESC"]],
      });

      return this.attachAccessSummary(rows as any[]);
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const offset = (safePage - 1) * safeLimit;

    const result = await Instructor.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
      limit: safeLimit,
      offset,
    });

    const data = await this.attachAccessSummary(result.rows as any[]);

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data,
    };
  }

  async listAccessLogs(params: {
    instructorId?: number;
    page?: number;
    limit?: number;
  }) {
    const where: any = {};

    if (params.instructorId) {
      where.instructorId = params.instructorId;
    }

    const safePage = Math.max(1, Number(params.page) || 1);
    const safeLimit = Math.max(1, Math.min(100, Number(params.limit) || 20));
    const offset = (safePage - 1) * safeLimit;

    const result = await InstructorAccess.findAndCountAll({
      where,
      include: [
        {
          model: Instructor,
          attributes: ["id", "name", "email", "role"],
        },
      ],
      order: [["loggedAt", "DESC"]],
      limit: safeLimit,
      offset,
    });

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data: result.rows,
    };
  }

  async update(id: number, data: {
    name?: string;
    role?: "INSTRUCTOR" | "COORDINATION";
  }) {
    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    await instructor.update(data);

    return instructor;
  }

  async resetPassword(id: number) {
    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    const defaultPassword = "senac@1234";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    await instructor.update({
       password: hashedPassword
    });

    return {
      message: "Senha redefinida para padrão: senac@1234"
    };
  }

  async delete(id: number) {
    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      throw new Error("Instrutor não encontrado.");
    }

    await instructor.destroy();

    return { message: "Instrutor removido com sucesso." };
  }

  async seed(){
     const data = {
          name:"instrutor",
          email:"instrutor@email.com",
          password:"senac@1234",
          role:"INSTRUCTOR",
     };

    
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
}
