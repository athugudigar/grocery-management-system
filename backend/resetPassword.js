const bcrypt = require("bcrypt");
const prisma = require("./src/config/prisma");

async function resetPassword() {
  try {
    const newPassword = "admin123";

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const user = await prisma.user.update({
      where: {
        email: "admin@grocery.com",
      },
      data: {
        password: hashedPassword,
      },
    });

    console.log("Password reset successfully!");
    console.log("Email:", user.email);
    console.log("Password:", newPassword);
  } catch (error) {
    console.error("ERROR:", error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();