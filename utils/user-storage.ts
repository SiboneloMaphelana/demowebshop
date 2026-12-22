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

export interface LoginTestCase {
  name: string;
  email: string;
  password: string;
}

export const REGISTERED_EMAIL_PLACEHOLDER = "{{registeredEmail}}";
export const REGISTERED_PASSWORD_PLACEHOLDER = "{{registeredPassword}}";

const usersFilePath = resolve(__dirname, "../test-data/users.xlsx");
const loginTestDataSheetName = "Login Test Data";
const defaultLoginTestCases: LoginTestCase[] = [
  {
    name: "incorrect email and valid password",
    email: "invalid-user-123456@example.com",
    password: REGISTERED_PASSWORD_PLACEHOLDER,
  },
  {
    name: "empty email and valid password",
    email: "",
    password: REGISTERED_PASSWORD_PLACEHOLDER,
  },
  {
    name: "valid email and incorrect password",
    email: REGISTERED_EMAIL_PLACEHOLDER,
    password: "incorrect-password",
  },
  {
    name: "valid email and empty password",
    email: REGISTERED_EMAIL_PLACEHOLDER,
    password: "",
  },
  {
    name: "both email and password incorrect",
    email: "invalid-user-123456@example.com",
    password: "incorrect-password",
  },
  {
    name: "incorrect email and empty password",
    email: "invalid-user-123456@example.com",
    password: "",
  },
  {
    name: "empty email and incorrect password",
    email: "",
    password: "incorrect-password",
  },
  { name: "both email and password empty", email: "", password: "" },
];

function ensureLoginTestDataSheet(workbook: ExcelJS.Workbook) {
  const existingWorksheet = workbook.getWorksheet(loginTestDataSheetName);
  if (existingWorksheet) {
    return { worksheet: existingWorksheet, created: false };
  }

  const worksheet = workbook.addWorksheet(loginTestDataSheetName);
  worksheet.columns = [
    { header: "Scenario", key: "name", width: 40 },
    { header: "Email", key: "email", width: 36 },
    { header: "Password", key: "password", width: 28 },
  ];
  worksheet.addRows(defaultLoginTestCases);
  return { worksheet, created: true };
}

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
  ensureLoginTestDataSheet(workbook);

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

export async function readLoginTestData(): Promise<LoginTestCase[]> {
  if (!existsSync(usersFilePath)) {
    throw new Error(`Registered users workbook not found: ${usersFilePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(usersFilePath);
  const { worksheet, created } = ensureLoginTestDataSheet(workbook);
  if (created) {
    await workbook.xlsx.writeFile(usersFilePath);
  }

  const testCases: LoginTestCase[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const name = row.getCell(1).text.trim();
    if (!name) {
      throw new Error(
        `Login test data contains a row without a scenario name (row ${rowNumber})`,
      );
    }
    testCases.push({
      name,
      email: row.getCell(2).text,
      password: row.getCell(3).text,
    });
  });

  if (testCases.length === 0) {
    throw new Error("The Login Test Data worksheet contains no scenarios");
  }
  return testCases;
}
