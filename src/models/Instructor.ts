import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface InstructorAttributes {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "INSTRUCTOR" | "COORDINATION";
}

interface InstructorCreationAttributes
  extends Optional<InstructorAttributes, "id"> {}

export class Instructor
  extends Model<InstructorAttributes, InstructorCreationAttributes>
  implements InstructorAttributes
{
  public id!: number;
  public name!: string;
  public email!: string;
  public password!: string;
  public role!: "INSTRUCTOR" | "COORDINATION";
}

Instructor.init(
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
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("INSTRUCTOR", "COORDINATION","SUPER_ADMIN"),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "instructor",
    timestamps: true,
  }
);
