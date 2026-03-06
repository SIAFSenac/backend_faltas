import { Request, Response } from "express";
import { StudentService } from "./student.service";
import { AuthRequest } from "../../shared/middlewares/auth.middleware";
import { Class } from "../../models";

export class StudentController {
  private service = new StudentService();

  // ✅ Criar aluno
  async create(req: Request, res: Response) {
    try {
      const student = await this.service.create(req.body);
      return res.status(201).json(student);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  // ✅ Listar todos
  async list(req: Request, res: Response) {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await this.service.listPaginated(page, limit);

    return res.json(result);
  }

  // ✅ Listar por turma
  async listByClass(req: AuthRequest, res: Response) {
    try {
      const classId = Number(req.params.classId);
      if (req.user?.role === "INSTRUCTOR") {
        const ownClass = await Class.findOne({
          where: {
            id: classId,
            instructorId: Number(req.user.id),
          },
        });

        if (!ownClass) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const hasPagination =
        req.query.page !== undefined || req.query.limit !== undefined;
      const page = hasPagination ? Number(req.query.page) || 1 : undefined;
      const limit = hasPagination ? Number(req.query.limit) || 10 : undefined;
      const students = await this.service.listByClass(classId, page, limit);
      return res.json(students);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  // ✅ Buscar por ID
  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const student = await this.service.getById(id);
      return res.json(student);
    } catch (error: any) {
      return res.status(404).json({ error: error.message });
    }
  }

  // ✅ Atualizar
  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const student = await this.service.update(id, req.body);
      return res.json(student);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  // ✅ Deletar
  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const result = await this.service.delete(id);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  // ✅ Resetar status (opcional)
  async resetStatus(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const result = await this.service.resetStatus(id);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
