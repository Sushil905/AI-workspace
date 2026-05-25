import jwt from "jsonwebtoken";
import { databaseError, query } from "../config/database.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

function createToken(user) {
  return jwt.sign(
    { sub: user.email, id: user.id, role: user.role },
    process.env.JWT_SECRET || "development-secret",
    { expiresIn: "8h" }
  );
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function register(request, response) {
  const { name, email, password, role = "member" } = request.body || {};

  if (!name || !email || !password) {
    return response.status(400).json({ error: "Name, email, and password are required." });
  }

  const passwordHash = hashPassword(password);

  try {
    await query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :passwordHash, :role)",
      { name, email, passwordHash, role }
    );
    const [user] = await query("SELECT id, name, email, role FROM users WHERE email = :email", { email });
    const token = createToken(user);
    return response.status(201).json({ token, user: publicUser(user), source: "mysql" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return response.status(409).json({ error: "User already exists." });
    }
    return databaseError(response, error, "Register");
  }
}

export async function login(request, response) {
  const { email, password } = request.body || {};

  if (!email || !password) {
    return response.status(400).json({ error: "Email and password are required." });
  }

  try {
    let [dbUser] = await query("SELECT id, name, email, password_hash AS passwordHash, role FROM users WHERE email = :email", { email });

    if (!dbUser && email === "sushil@example.com" && password === "demo123") {
      await query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :passwordHash, 'admin')",
        { name: "Sushil Madne", email, passwordHash: hashPassword(password) }
      );
      [dbUser] = await query("SELECT id, name, email, password_hash AS passwordHash, role FROM users WHERE email = :email", { email });
    }

    if (dbUser && verifyPassword(password, dbUser.passwordHash)) {
      const token = createToken(dbUser);
      return response.json({ token, user: publicUser(dbUser), source: "mysql" });
    }
  } catch (error) {
    return databaseError(response, error, "Login");
  }

  return response.status(401).json({ error: "Invalid credentials." });
}

export function getSession(request, response) {
  response.json({ user: request.user });
}
