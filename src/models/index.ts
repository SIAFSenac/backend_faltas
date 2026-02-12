import { Instructor } from "./Instructor";
import { Class } from "./Class";
import { Student } from "./Student";
import { Absence } from "./Abstence";
import { FollowUp } from "./FollowUp";

Instructor.hasMany(Class);
Class.belongsTo(Instructor);

Class.hasMany(Student);
Student.belongsTo(Class);

Student.hasMany(Absence);
Absence.belongsTo(Student);

Instructor.hasMany(Absence);
Absence.belongsTo(Instructor);

Student.hasOne(FollowUp);
FollowUp.belongsTo(Student);

export { Instructor, Class, Student, Absence, FollowUp };
