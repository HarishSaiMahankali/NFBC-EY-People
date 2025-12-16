import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  users,
  loanApplications,
  payments,
  notifications,
  type User,
  type InsertUser,
  type LoanApplication,
  type InsertLoanApplication,
  type Payment,
  type InsertPayment,
  type Notification,
  type InsertNotification,
  bankAccounts,
  type BankAccount,
  type InsertBankAccount,
  documents,
  type Document,
  type InsertDocument,
} from "@shared/schema";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Loan operations
  createLoanApplication(loan: InsertLoanApplication): Promise<LoanApplication>;
  getLoanApplicationsByUserId(userId: string): Promise<LoanApplication[]>;
  getAllLoanApplications(): Promise<LoanApplication[]>;
  updateLoanStatus(id: string, status: string): Promise<LoanApplication | undefined>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsByLoanId(loanId: string): Promise<Payment[]>;
  getPaymentsByUserId(userId: string): Promise<Payment[]>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUserId(userId: string): Promise<Notification[]>;

  // Bank Account operations
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  getBankAccountsByUserId(userId: string): Promise<BankAccount[]>;
  deleteBankAccount(id: string): Promise<void>;

  // Document operations
  createDocument(doc: InsertDocument): Promise<Document>;
  getDocumentsByUserId(userId: string): Promise<Document[]>;
}

export class DbStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Loan operations
  async createLoanApplication(loan: InsertLoanApplication): Promise<LoanApplication> {
    const result = await db.insert(loanApplications).values(loan).returning();
    return result[0];
  }

  async getLoanApplicationsByUserId(userId: string): Promise<LoanApplication[]> {
    return db.select().from(loanApplications).where(eq(loanApplications.userId, userId)).orderBy(desc(loanApplications.createdAt));
  }

  async getAllLoanApplications(): Promise<LoanApplication[]> {
    return db.select().from(loanApplications).orderBy(desc(loanApplications.createdAt));
  }

  async updateLoanStatus(id: string, status: string): Promise<LoanApplication | undefined> {
    const result = await db.update(loanApplications)
      .set({ status, updatedAt: new Date() })
      .where(eq(loanApplications.id, id))
      .returning();
    return result[0];
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(payment).returning();
    return result[0];
  }

  async getPaymentsByLoanId(loanId: string): Promise<Payment[]> {
    return db.select().from(payments).where(eq(payments.loanId, loanId)).orderBy(desc(payments.createdAt));
  }

  async getPaymentsByUserId(userId: string): Promise<Payment[]> {
    // Join payments with loanApplications to filter by userId
    const result = await db.select({
      id: payments.id,
      loanId: payments.loanId,
      amount: payments.amount,
      paymentType: payments.paymentType,
      status: payments.status,
      createdAt: payments.createdAt
    })
      .from(payments)
      .innerJoin(loanApplications, eq(payments.loanId, loanApplications.id))
      .where(eq(loanApplications.userId, userId))
      .orderBy(desc(payments.createdAt));

    return result;
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async getNotificationsByUserId(userId: string): Promise<Notification[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  // Bank Account operations
  async createBankAccount(account: InsertBankAccount): Promise<BankAccount> {
    const result = await db.insert(bankAccounts).values(account).returning();
    return result[0];
  }

  async getBankAccountsByUserId(userId: string): Promise<BankAccount[]> {
    return db.select().from(bankAccounts).where(eq(bankAccounts.userId, userId)).orderBy(desc(bankAccounts.createdAt));
  }

  async deleteBankAccount(id: string): Promise<void> {
    await db.delete(bankAccounts).where(eq(bankAccounts.id, id));
  }

  // Document operations
  async createDocument(doc: InsertDocument): Promise<Document> {
    const result = await db.insert(documents).values(doc).returning();
    return result[0];
  }

  async getDocumentsByUserId(userId: string): Promise<Document[]> {
    return db.select().from(documents).where(eq(documents.userId, userId)).orderBy(desc(documents.createdAt));
  }
}

export const storage = new DbStorage();
