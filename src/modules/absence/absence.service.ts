import { Absence, Student, FollowUp } from "../../models";

export class AbsenceService {

  async registerAbsence(data: {
    studentId: number;
    instructorId: number;
    date: Date;
    reason?: string;
  }) {
    const existing = await Absence.findOne({
      where: {
        studentId: data.studentId,
        date: data.date
      }
    });

    if (existing) {
      throw new Error("Absence already registered for this date.");
    }
    await Absence.create(data);
    const totalAbsences = await Absence.count({
      where: { studentId: data.studentId }
    });
    const student = await Student.findByPk(data.studentId);
    if (!student) {
      throw new Error("Student not found.");
    }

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
      message: "Absence registered successfully",
      totalAbsences
    };
  }
}
