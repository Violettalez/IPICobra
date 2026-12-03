import bcrypt from "bcrypt";
import db from "./config/db.js";

async function hashPasswords() {
  try {
    const [users] = await db.execute("SELECT id, password FROM users");

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 12);

      await db.execute("UPDATE users SET password = ? WHERE id = ?", [
        hashedPassword,
        user.id,
      ]);
    }

    console.log("Пароли успешно захешированы!");
  } catch (error) {
    console.error(error);
  } finally {
    await db.end();
  }
}

hashPasswords();
