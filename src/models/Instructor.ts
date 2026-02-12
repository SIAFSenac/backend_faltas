import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export class Instructor extends Model {}

Instructor.init(
  {
    name: DataTypes.STRING,
    email: { type: DataTypes.STRING, unique: true },
    password: DataTypes.STRING,
    role: DataTypes.ENUM("INSTRUCTOR", "COORDINATION"),
  },
  { sequelize, modelName: "instructor" }
);
