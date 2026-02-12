import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface StudentAttributes {
  id: number;
  name: string;
  registrationNumber: string;
  phone?: string;
  riskFlag: boolean;
  classId: number;
}

interface StudentCreationAttributes
  extends Optional<StudentAttributes, "id" | "riskFlag"> {}

export class Student
  extends Model<StudentAttributes, StudentCreationAttributes>
  implements StudentAttributes
{
  public id!: number;
  public name!: string;
  public registrationNumber!: string;
  public phone?: string;
  public riskFlag!: boolean;
  public classId!: number;
}

Student.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: DataTypes.STRING,
    registrationNumber: DataTypes.STRING,
    phone: DataTypes.STRING,
    riskFlag: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    classId: DataTypes.INTEGER,
  },
  {
    sequelize,
    modelName: "student",
  }
);
