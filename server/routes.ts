import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import express from "express";

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(process.cwd(), "server/uploads"));
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, phone, pan } = req.body;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const newUser = await storage.createUser({
        name,
        email,
        password, // Note: In production, hash this password!
        phone,
        pan,
        isAdmin: false,
      });

      res.status(201).json(newUser);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);

      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      res.json(user);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  // Loan Application Routes
  app.get("/api/users/:userId/applications", async (req, res) => {
    try {
      const applications = await storage.getLoanApplicationsByUserId(req.params.userId);
      res.json(applications);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });



  // Payment Routes
  app.get("/api/users/:userId/payments", async (req, res) => {
    try {
      const payments = await storage.getPaymentsByUserId(req.params.userId);
      res.json(payments);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const payment = await storage.createPayment(req.body);
      res.json(payment);
    } catch (err) {
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.post("/api/applications", async (req, res) => {
    try {
      const application = await storage.createLoanApplication(req.body);
      res.json(application);
    } catch (err) {
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  // application routes
  // prefix all routes with /api

  // Bank Accounts API
  app.get("/api/users/:userId/bank-accounts", async (req, res) => {
    try {
      const accounts = await storage.getBankAccountsByUserId(req.params.userId);
      res.json(accounts);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  app.post("/api/bank-accounts", async (req, res) => {
    try {
      const account = await storage.createBankAccount(req.body);
      res.json(account);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  app.delete("/api/bank-accounts/:id", async (req, res) => {
    try {
      await storage.deleteBankAccount(req.params.id);
      res.status(204).send();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  // Document Routes
  app.post("/api/users/:userId/documents", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const document = await storage.createDocument({
        userId: req.params.userId,
        type: "payslip", // Defaulting to payslip for this feature
        filePath: `uploads/${req.file.filename}`,
        originalName: req.file.originalname,
      });

      res.status(201).json(document);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal Server Error";
      res.status(500).json({ message });
    }
  });

  app.get("/api/users/:userId/documents", async (req, res) => {
    try {
      const documents = await storage.getDocumentsByUserId(req.params.userId);
      res.json(documents);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Serve uploaded files
  app.use("/uploads", express.static(path.join(process.cwd(), "server/uploads")));

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}
