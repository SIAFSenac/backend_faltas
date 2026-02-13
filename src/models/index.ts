import { Instructor } from "./Instructor";
import { Class } from "./Class";
import { Student } from "./Student";
import { Absence } from "./Abstence";
import { FollowUp } from "./FollowUp";
import { Responsible } from "./Responsable";
import { ContactAttempt } from "./ContactAttempt";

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

Student.hasMany(Responsible);
Responsible.belongsTo(Student);


FollowUp.hasMany(ContactAttempt);
ContactAttempt.belongsTo(FollowUp);

Instructor.hasMany(ContactAttempt);
ContactAttempt.belongsTo(Instructor);



export { Instructor, Class, Student, Absence, FollowUp, Responsible };
