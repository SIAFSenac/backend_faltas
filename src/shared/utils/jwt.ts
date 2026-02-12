import jwt from "jsonwebtoken";

const SECRET = "super_secret_key"; // depois coloque no .env

export function generateToken(payload: object) {
  return jwt.sign(payload, SECRET, { expiresIn: "1d" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}
