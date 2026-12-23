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

export interface ProductTestCase {
  id: string;
  scenario: string;
  priority: string;
  categoryPath: string;
  productPath: string;
  expectedProductName: string;
  expectedPrice: string;
  expectedImageSrc: string;
  expectedAvailability: string;
  pageOneProductName: string;
  pageTwoPath: string;
  pageTwoProductName: string;
}

export const REGISTERED_EMAIL_PLACEHOLDER = "{{registeredEmail}}";
export const REGISTERED_PASSWORD_PLACEHOLDER = "{{registeredPassword}}";

const testDataFilePath = resolve(__dirname, "../test-data/TEST-DATA.xlsx");
const loginTestDataSheetName = "Login Test Data";
const productTestDataSheetName = "Product Test Data";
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

const defaultProductTestCases: ProductTestCase[] = [
  {
    id: "PROD-001",
    scenario: "View product catalogue",
    priority: "High",
    categoryPath: "/books",
    productPath: "",
    expectedProductName: "Computing and Internet",
    expectedPrice: "",
    expectedImageSrc: "",
    expectedAvailability: "",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-002",
    scenario: "Open a product",
    priority: "High",
    categoryPath: "",
    productPath: "/141-inch-laptop",
    expectedProductName: "14.1-inch Laptop",
    expectedPrice: "1590.00",
    expectedImageSrc: "",
    expectedAvailability: "In stock",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-003",
    scenario: "Verify product name",
    priority: "Medium",
    categoryPath: "",
    productPath: "/141-inch-laptop",
    expectedProductName: "14.1-inch Laptop",
    expectedPrice: "",
    expectedImageSrc: "",
    expectedAvailability: "",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-004",
    scenario: "Verify product price",
    priority: "High",
    categoryPath: "",
    productPath: "/141-inch-laptop",
    expectedProductName: "",
    expectedPrice: "1590.00",
    expectedImageSrc: "",
    expectedAvailability: "",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-005",
    scenario: "Verify product image",
    priority: "Medium",
    categoryPath: "",
    productPath: "/141-inch-laptop",
    expectedProductName: "14.1-inch Laptop",
    expectedPrice: "",
    expectedImageSrc:
      "https://demowebshop.tricentis.com/content/images/thumbs/0000224_141-inch-laptop_300.png",
    expectedAvailability: "",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-006",
    scenario: "View unavailable/out-of-stock product",
    priority: "High",
    categoryPath: "",
    productPath: "/sunglasses",
    expectedProductName: "Sunglasses",
    expectedPrice: "",
    expectedImageSrc: "",
    expectedAvailability: "Out of stock",
    pageOneProductName: "",
    pageTwoPath: "",
    pageTwoProductName: "",
  },
  {
    id: "PROD-007",
    scenario: "Navigate between catalogue pages",
    priority: "Medium",
    categoryPath: "/apparel-shoes",
    productPath: "",
    expectedProductName: "",
    expectedPrice: "",
    expectedImageSrc: "",
    expectedAvailability: "",
    pageOneProductName: "50's Rockabilly Polka Dot Top JR Plus Size",
    pageTwoPath: "/apparel-shoes?pagenumber=2",
    pageTwoProductName: "Men's Wrinkle Free Long Sleeve",
  },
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

function ensureProductTestDataSheet(workbook: ExcelJS.Workbook) {
  const existingWorksheet = workbook.getWorksheet(productTestDataSheetName);
  if (existingWorksheet) {
    return { worksheet: existingWorksheet, created: false };
  }

  const worksheet = workbook.addWorksheet(productTestDataSheetName);
  worksheet.columns = [
    { header: "ID", key: "id", width: 14 },
    { header: "Test scenario", key: "scenario", width: 38 },
    { header: "Priority", key: "priority", width: 14 },
    { header: "Category path", key: "categoryPath", width: 28 },
    { header: "Product path", key: "productPath", width: 30 },
    { header: "Expected product name", key: "expectedProductName", width: 42 },
    { header: "Expected price", key: "expectedPrice", width: 18 },
    { header: "Expected image src", key: "expectedImageSrc", width: 88 },
    { header: "Expected availability", key: "expectedAvailability", width: 24 },
    { header: "Page one product name", key: "pageOneProductName", width: 42 },
    { header: "Page two path", key: "pageTwoPath", width: 38 },
    { header: "Page two product name", key: "pageTwoProductName", width: 42 },
  ];
  worksheet.addRows(defaultProductTestCases);
  return { worksheet, created: true };
}

export async function saveRegisteredUser(user: RegisteredUser): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  if (existsSync(testDataFilePath)) {
    await workbook.xlsx.readFile(testDataFilePath);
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
  ensureProductTestDataSheet(workbook);

  await mkdir(dirname(testDataFilePath), { recursive: true });
  await workbook.xlsx.writeFile(testDataFilePath);
}

export async function readRegisteredUsers(): Promise<RegisteredUser[]> {
  if (!existsSync(testDataFilePath)) {
    throw new Error(`Test data workbook not found: ${testDataFilePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(testDataFilePath);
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
  if (!existsSync(testDataFilePath)) {
    throw new Error(`Test data workbook not found: ${testDataFilePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(testDataFilePath);
  const { worksheet, created } = ensureLoginTestDataSheet(workbook);
  if (created) {
    await workbook.xlsx.writeFile(testDataFilePath);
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

export async function readProductTestData(): Promise<ProductTestCase[]> {
  if (!existsSync(testDataFilePath)) {
    throw new Error(`Test data workbook not found: ${testDataFilePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(testDataFilePath);
  const { worksheet, created } = ensureProductTestDataSheet(workbook);
  if (created) {
    await workbook.xlsx.writeFile(testDataFilePath);
  }

  const testCases: ProductTestCase[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const id = row.getCell(1).text.trim();
    const scenario = row.getCell(2).text.trim();
    if (!id || !scenario) {
      throw new Error(
        `Product test data contains a row without an ID or scenario (row ${rowNumber})`,
      );
    }
    testCases.push({
      id,
      scenario,
      priority: row.getCell(3).text.trim(),
      categoryPath: row.getCell(4).text.trim(),
      productPath: row.getCell(5).text.trim(),
      expectedProductName: row.getCell(6).text.trim(),
      expectedPrice: row.getCell(7).text.trim(),
      expectedImageSrc: row.getCell(8).text.trim(),
      expectedAvailability: row.getCell(9).text.trim(),
      pageOneProductName: row.getCell(10).text.trim(),
      pageTwoPath: row.getCell(11).text.trim(),
      pageTwoProductName: row.getCell(12).text.trim(),
    });
  });

  if (testCases.length === 0) {
    throw new Error("The Product Test Data worksheet contains no scenarios");
  }
  return testCases;
}
