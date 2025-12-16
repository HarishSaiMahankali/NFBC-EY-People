import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

type User = {
  id: string;
  name: string;
  email: string;
  pan?: string;
  isExistingCustomer: boolean;
  isAdmin?: boolean;
};

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  agent?: "master" | "kyc" | "credit" | "compliance" | "sanction";
  timestamp: Date;
  type?: "text" | "options" | "verification" | "offer" | "sanction" | "customization";
  options?: string[];
  data?: any;
};

type Payment = {
  id: string;
  loanId: string;
  amount: number;
  paymentType: string;
  status: string;
  createdAt: string;
};

type LoanApplication = {
  id: string;
  amount: number;
  purpose: string;
  tenure: number;
  status: "draft" | "kyc_pending" | "underwriting" | "approved" | "rejected" | "sanctioned";
  date: string;
  interestRate?: number;
  emi?: number;
};

type LoanContextType = {
  user: User | null;
  login: (email: string, password?: string, isMockAdmin?: boolean) => Promise<void>;
  logout: () => void;
  messages: Message[];
  addMessage: (msg: Omit<Message, "id" | "timestamp">) => void;
  activeAgent: string | null;
  setActiveAgent: (agent: string | null) => void;
  applications: LoanApplication[];
  payments: Payment[];
  createApplication: (data: any) => void;
  makePayment: (loanId: string, amount: number) => Promise<void>;
  completedAgents: string[];
  setCompletedAgents: React.Dispatch<React.SetStateAction<string[]>>;
};

const LoanContext = createContext<LoanContextType | undefined>(undefined);

export function LoanProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeAgent, setActiveAgent] = useState<string | null>("master");
  const [completedAgents, setCompletedAgents] = useState<string[]>([]);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const { toast } = useToast();

  const login = async (email: string, password?: string, isMockAdmin: boolean = false) => {
    if (isMockAdmin) {
      setUser({
        id: "admin-1",
        name: "Admin User",
        email,
        isExistingCustomer: true,
        isAdmin: true,
      });
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      // ... rest of function

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Login failed");
      }

      const userData = await res.json();
      setUser({
        ...userData,
        isExistingCustomer: true, // Defaulting for now as logic relies on it
      });

      // Initial greeting (restore functionality)
      setMessages([
        {
          id: "msg-1",
          sender: "bot",
          text: `Hello ${userData.name}! I'm your personal financial assistant. How can I help you today?`,
          agent: "master",
          timestamp: new Date(),
          type: "options",
          options: [
            "Check loan eligibility",
            "Apply for new loan",
            "View application status",
          ]
        }
      ]);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setMessages([]);
  };

  const addMessage = (msg: Omit<Message, "id" | "timestamp">) => {
    const newMessage = {
      ...msg,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // Fetch applications and payments when user logs in
  useEffect(() => {
    if (user?.id) {
      fetch(`/api/users/${user.id}/applications`)
        .then(res => res.json())
        .then(data => setApplications(data))
        .catch(err => console.error("Failed to load applications", err));

      fetch(`/api/users/${user.id}/payments`)
        .then(res => res.json())
        .then(data => {
          console.log("Fetched payments:", data);
          setPayments(data);
        })
        .catch(err => console.error("Failed to load payments", err));
    } else {
      setApplications([]);
      setPayments([]);
    }
  }, [user?.id]);

  const makePayment = async (loanId: string, amount: number) => {
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loanId,
          amount,
          paymentType: "emi", // or custom, but simplifying
          status: "success"
        })
      });

      if (res.ok) {
        const newPayment = await res.json();
        setPayments(prev => [newPayment, ...prev]);
        toast({ title: "Payment Successful", description: "Your payment has been recorded." });
      }
    } catch (error) {
      toast({ title: "Error", description: "Payment failed", variant: "destructive" });
    }
  };

  const createApplication = async (data: any) => {
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          amount: data.amount,
          purpose: data.purpose || "Personal Loan",
          tenure: data.tenure,
          interestRate: data.interestRate || 10.5,
          emi: data.emi || 0,
          status: "approved",
          date: new Date().toISOString().split('T')[0]
        }),
      });

      if (res.ok) {
        const newLoan = await res.json();
        setApplications((prev) => [newLoan, ...prev]);
        toast({ title: "Loan Application Submitted", description: "Your loan has been successfully recorded." });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit application", variant: "destructive" });
    }
  };

  return (
    <LoanContext.Provider
      value={{
        user,
        login,
        logout,
        messages,
        addMessage,
        activeAgent,
        setActiveAgent,
        applications,
        payments,
        createApplication,
        makePayment,
        completedAgents,
        setCompletedAgents,
      }}
    >
      {children}
    </LoanContext.Provider>
  );
}

export function useLoan() {
  const context = useContext(LoanContext);
  if (context === undefined) {
    throw new Error("useLoan must be used within a LoanProvider");
  }
  return context;
}
