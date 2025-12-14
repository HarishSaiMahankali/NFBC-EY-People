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
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUserId(userId: string): Promise<Notification[]>;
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

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async getNotificationsByUserId(userId: string): Promise<Notification[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }
}

export const storage = new DbStorage();
