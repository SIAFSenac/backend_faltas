import { Instructor } from "./Instructor";
import { Class } from "./Class";
import { Student } from "./Student";
import { Absence } from "./Abstence";
import { FollowUp } from "./FollowUp";
import { Responsible } from "./Responsable";
import { ContactAttempt } from "./ContactAttempt";
import { FollowUpHistory } from "./FollowUpHistory";
import { InstructorAccess } from "./InstructorAccess";

/* ===========================
   RELACIONAMENTOS
=========================== */

// Instructor -> Class
Instructor.hasMany(Class, { as: "classes" });
Class.belongsTo(Instructor);

// Class -> Student
Class.hasMany(Student, { as: "students" });
Student.belongsTo(Class);

// Student -> Absence
Student.hasMany(Absence, { as: "absences" });
Absence.belongsTo(Student);

// Instructor -> Absence
Instructor.hasMany(Absence, { as: "absences" });
Absence.belongsTo(Instructor);

// Student -> FollowUp
Student.hasMany(FollowUp, { foreignKey: "studentId", as: "followUps" });
FollowUp.belongsTo(Student, { foreignKey: "studentId" });

// Student -> Responsible
Student.hasMany(Responsible, { as: "responsibles" });
Responsible.belongsTo(Student);

// FollowUp -> ContactAttempt
FollowUp.hasMany(ContactAttempt, { as: "contactAttempts" });
ContactAttempt.belongsTo(FollowUp);

// Instructor -> ContactAttempt
Instructor.hasMany(ContactAttempt);
ContactAttempt.belongsTo(Instructor);

// Instructor -> InstructorAccess
Instructor.hasMany(InstructorAccess, { as: "accesses", foreignKey: "instructorId" });
InstructorAccess.belongsTo(Instructor, { foreignKey: "instructorId" });

// FollowUp -> FollowUpHistory
FollowUp.hasMany(FollowUpHistory, { as: "history", foreignKey: "followUpId" });
FollowUpHistory.belongsTo(FollowUp, { foreignKey: "followUpId" });

export {
  Instructor,
  Class,
  Student,
  Absence,
  FollowUp,
  Responsible,
  ContactAttempt,
  FollowUpHistory,
  InstructorAccess
};
