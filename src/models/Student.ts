import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

export type StudentStatus = "ACTIVE" | "MONITORING" | "EVASION";

interface StudentAttributes {
  id: number;
  name: string;
  registrationNumber: string;
  phone?: string;
  riskFlag: boolean;
  status: StudentStatus;
  classId: number;
}

interface StudentCreationAttributes
  extends Optional<StudentAttributes, "id" | "riskFlag" | "status"> {}

export class Student
  extends Model<StudentAttributes, StudentCreationAttributes>
  implements StudentAttributes
{
  public id!: number;
  public name!: string;
  public registrationNumber!: string;
  public phone?: string;
  public riskFlag!: boolean;
  public status!: StudentStatus;
  public classId!: number;
}

Student.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    registrationNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    riskFlag: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    classId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("ACTIVE", "MONITORING", "EVASION"),
      defaultValue: "ACTIVE",
    },
  },
  {
    sequelize,
    modelName: "student",
  }
);
