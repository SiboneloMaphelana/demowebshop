import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import ExcelJS from "exceljs";

export interface RegisteredUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const usersFilePath = resolve(__dirname, "../test-data/users.xlsx");

export async function saveRegisteredUser(user: RegisteredUser): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  if (existsSync(usersFilePath)) {
    await workbook.xlsx.readFile(usersFilePath);
  }

  const worksheet =
    workbook.getWorksheet("Users") ?? workbook.addWorksheet("Users");
  worksheet.columns = [
    { header: "First name", key: "firstName", width: 24 },
    { header: "Last name", key: "lastName", width: 24 },
    { header: "Email", key: "email", width: 32 },
    { header: "Password", key: "password", width: 24 },
  ];
  worksheet.addRow(user);

  await mkdir(dirname(usersFilePath), { recursive: true });
  await workbook.xlsx.writeFile(usersFilePath);
}

export async function readRegisteredUsers(): Promise<RegisteredUser[]> {
  if (!existsSync(usersFilePath)) {
    throw new Error(`Registered users workbook not found: ${usersFilePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(usersFilePath);
  const worksheet = workbook.getWorksheet("Users");
  if (!worksheet) {
    throw new Error('Registered users workbook is missing the "Users" sheet');
  }

  const users: RegisteredUser[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      users.push({
        firstName: row.getCell(1).text,
        lastName: row.getCell(2).text,
        email: row.getCell(3).text,
        password: row.getCell(4).text,
      });
    }
  });
  return users;
}
