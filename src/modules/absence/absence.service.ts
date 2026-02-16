import { Absence, Student, FollowUp } from "../../models";
import { Op } from "sequelize";


export class AbsenceService {


  private getWeekNumber(date: Date): number {

  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear =
    (date.getTime() - firstDayOfYear.getTime()) / 86400000;

  return Math.ceil(
    (pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7
  );
}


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

  console.log("Falta criada:", absenceDate);

  // 🔎 Busca último acompanhamento resolvido
  const lastResolvedFollowUp = await FollowUp.findOne({
    where: {
      studentId: student.id,
      status: "RESOLVED"
    },
    order: [["closedAt", "DESC"]]
  });

  console.log("Último RESOLVED:", lastResolvedFollowUp?.closedAt);

  // 🎯 Monta filtro dinâmico
  const absenceFilter: any = {
    studentId: student.id
  };

  if (lastResolvedFollowUp?.closedAt) {
    absenceFilter.date = {
      [Op.gt]: lastResolvedFollowUp.closedAt
    };
  }

  // 🔎 Busca faltas do ciclo atual
  const absences = await Absence.findAll({
    where: absenceFilter,
    order: [["date", "ASC"]]
  });

  console.log("Faltas consideradas no ciclo:", absences.map(a => a.date));

  // 📅 Agrupar por semana
  const weekMap: Record<string, number> = {};

  for (const absence of absences) {

    const dateObj = new Date(absence.date);

    const year = dateObj.getFullYear();
    const week = this.getWeekNumber(dateObj);

    const key = `${year}-${week}`;

    weekMap[key] = (weekMap[key] || 0) + 1;
  }

  console.log("WeekMap:", weekMap);

  // 🔴 Verifica se alguma semana tem 2 ou mais faltas
  const hasRisk = Object.values(weekMap).some(count => count >= 2);

  console.log("Entrar em risco?", hasRisk);

  if (hasRisk) {

    if (student.status !== "MONITORING") {

      console.log("Atualizando aluno para MONITORING");

      await student.update({
        riskFlag: true,
        status: "MONITORING"
      });
    }

    const followUpExists = await FollowUp.findOne({
      where: {
        studentId: student.id,
        status: "IN_PROGRESS"
      }
    });

    console.log("FollowUp IN_PROGRESS encontrado:", followUpExists?.id);

    if (!followUpExists) {

      console.log("Criando novo FollowUp");

      await FollowUp.create({
        studentId: student.id
      });
    }
  }

  return {
    message: "Falta registrada com sucesso.",
    weeks: weekMap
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
