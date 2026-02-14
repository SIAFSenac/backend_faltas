import { Absence, Student, FollowUp } from "../../models";

export class AbsenceService {

  async registerAbsence(data: {
    studentId: number;
    instructorId: number;
    date: string; // DATEONLY
    reason?: string;
  }) {

    const absenceDate = data.date;

    const student = await Student.findByPk(data.studentId);

    if (!student) {
      throw new Error("Aluno não encontrado.");
    }

    // 🔒 Bloqueia aluno evadido
    if (student.status === "EVASION") {
      throw new Error("Aluno com evasão confirmada. Não é possível lançar faltas.");
    }

    // 🔒 Verifica duplicidade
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

    // 🔴 Ativa monitoramento sempre que atingir 5 faltas
    if (totalAbsences >= 5) {

      if (student.status !== "MONITORING") {
        await student.update({
          riskFlag: true,
          status: "MONITORING"
        });
      }

      // Verifica se já existe acompanhamento ativo
console.log("Total faltas:", totalAbsences);
console.log("Student status:", student.status);

const followUpExists = await FollowUp.findOne({
  where: {
    studentId: student.id,
    status: "IN_PROGRESS"
  }
});

console.log("FollowUp IN_PROGRESS encontrado:", followUpExists);


      if (!followUpExists) {
        console.log("CRIANDO NOVO FOLLOWUP");

      const newFollowUp =  await FollowUp.create({
          studentId: student.id
        });
        console.log("NOVO FOLLOWUP CRIADO:", newFollowUp.id);
      }

    }

    return {
      message: "Falta registrada com sucesso.",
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

    if (data.date) {

      const existing = await Absence.findOne({
        where: {
          studentId: absence.studentId,
          date: data.date
        }
      });

      if (existing && existing.id !== absence.id) {
        throw new Error("Já existe uma falta registrada nesta data.");
      }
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

    const totalAbsences = await Absence.count({
      where: { studentId }
    });

    const student = await Student.findByPk(studentId);

    if (student) {

      // 🔄 Se cair abaixo de 5 faltas, encerra monitoramento
      if (totalAbsences < 5 && student.status === "MONITORING") {

        await student.update({
          riskFlag: false,
          status: "ACTIVE"
        });

        const followUp = await FollowUp.findOne({
          where: {
            studentId,
            status: "IN_PROGRESS"
          }
        });

        if (followUp) {
          await followUp.update({
            status: "RESOLVED",
            closedAt: new Date()
          });
        }
      }
    }

    return { message: "Falta removida com sucesso." };
  }
}
