import { Request, Response } from "express";
import { AdminService } from "./admin.service";

const service = new AdminService();

export class AdminController {

  async createClass(req: Request, res: Response) {
    const result = await service.createClass(req.body);
    res.json(result);
  }

  async updateClass(req: Request, res: Response) {
    const result = await service.updateClass(Number(req.params.id), req.body);
    res.json(result);
  }

  async deleteClass(req: Request, res: Response) {
    const result = await service.deleteClass(Number(req.params.id));
    res.json(result);
  }

  async createStudent(req: Request, res: Response) {
    const result = await service.createStudent(req.body);
    res.json(result);
  }

  async updateStudent(req: Request, res: Response) {
    const result = await service.updateStudent(Number(req.params.id), req.body);
    res.json(result);
  }

  async deleteStudent(req: Request, res: Response) {
    const result = await service.deleteStudent(Number(req.params.id));
    res.json(result);
  }

  async createResponsible(req: Request, res: Response) {
    const result = await service.createResponsible(req.body);
    res.json(result);
  }

  async updateResponsible(req: Request, res: Response) {
    const result = await service.updateResponsible(Number(req.params.id), req.body);
    res.json(result);
  }

  async deleteResponsible(req: Request, res: Response) {
    const result = await service.deleteResponsible(Number(req.params.id));
    res.json(result);
  }

  async resetPassword(req: Request, res: Response) {
    const result = await service.resetPassword(Number(req.params.id));
    res.json(result);
  }
}
