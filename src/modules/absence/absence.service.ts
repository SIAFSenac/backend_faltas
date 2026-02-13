import { Absence, Student, FollowUp } from "../../models";

export class AbsenceService {

  async registerAbsence(data: {
    studentId: number;
    instructorId: number;
    date: Date;
    reason?: string;
  }) {

    const absenceDate = new Date(data.date);

    const existing = await Absence.findOne({
      where: {
        studentId: data.studentId,
        date: absenceDate
      }
    });

    if (existing) {
      throw new Error("Este aluno já possui uma falta registrada nesta data.");
    }

    await Absence.create({
      ...data,
      date: absenceDate
    });

    const totalAbsences = await Absence.count({
      where: { studentId: data.studentId }
    });

    const student = await Student.findByPk(data.studentId);

    if (!student) {
      throw new Error("Aluno não encontrado.");
    }

    // 🔴 Ativa risco na 5ª falta
    if (totalAbsences >= 5 && !student.riskFlag) {

      await student.update({ riskFlag: true });

      const followUpExists = await FollowUp.findOne({
        where: { studentId: student.id }
      });

      if (!followUpExists) {
        await FollowUp.create({
          studentId: student.id,
          status: "NEW"
        });
      }
    }

    return {
      message: "Falta registrada com sucesso",
      totalAbsences
    };
  }

  // 📄 Listar faltas por aluno
  async listByStudent(studentId: number) {
    return Absence.findAll({
      where: { studentId },
      order: [["date", "DESC"]]
    });
  }

  // ✏️ Atualizar falta
async update(id: number, data: any) {

  const absence = await Absence.findByPk(id);

  if (!absence) {
    throw new Error("Falta não encontrada.");
  }

  // 🔒 Verificar duplicidade de data
  if (data.date) {

    const newDate = new Date(data.date);

    const existing = await Absence.findOne({
      where: {
        studentId: absence.studentId,
        date: newDate
      }
    });

    if (existing && existing.id !== absence.id) {
      throw new Error("Já existe uma falta registrada nesta data.");
    }

    data.date = newDate;
  }

  await absence.update(data);

  return absence;
}


  // 🗑 Excluir falta
  async delete(id: number) {

    const absence = await Absence.findByPk(id);

    if (!absence) {
      throw new Error("Falta não encontrada.");
    }

    const studentId = absence.studentId;

    await absence.destroy();

    // 🔄 Recalcular risco após exclusão
    const totalAbsences = await Absence.count({
      where: { studentId }
    });

    const student = await Student.findByPk(studentId);

    if (student && totalAbsences < 5 && student.riskFlag) {
      await student.update({ riskFlag: false });
    }

    return { message: "Falta removida com sucesso" };
  }
}
