import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

type User = {
  id: string;
  name: string;
  email: string;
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

type LoanApplication = {
  id: string;
  amount: number;
  purpose: string;
  tenure: number;
  status: "draft" | "kyc_pending" | "underwriting" | "approved" | "rejected" | "sanctioned";
  date: string;
};

type LoanContextType = {
  user: User | null;
  login: (email: string, isAdmin?: boolean) => void;
  logout: () => void;
  messages: Message[];
  addMessage: (msg: Omit<Message, "id" | "timestamp">) => void;
  activeAgent: string | null;
  setActiveAgent: (agent: string | null) => void;
  applications: LoanApplication[];
  createApplication: (data: any) => void;
};

const LoanContext = createContext<LoanContextType | undefined>(undefined);

export function LoanProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeAgent, setActiveAgent] = useState<string | null>("master");
  const [applications, setApplications] = useState<LoanApplication[]>([
    {
      id: "LN-2024-001",
      amount: 500000,
      purpose: "Home Renovation",
      tenure: 24,
      status: "approved",
      date: "2024-10-15",
    },
  ]);
  const { toast } = useToast();

  const login = (email: string, isAdmin: boolean = false) => {
    // Mock login
    setUser({
      id: "1",
      name: isAdmin ? "Admin User" : "Rahul Sharma",
      email,
      isExistingCustomer: true,
      isAdmin,
    });
    
    // Initial greeting
    setMessages([
      {
        id: "msg-1",
        sender: "bot",
        text: "Hello Rahul! I'm your personal financial assistant. I see you're an existing customer with us. How can I help you today?",
        agent: "master",
        timestamp: new Date(),
        type: "options",
        options: [
          "Check loan eligibility",
          "Apply for new loan",
          "View application status", 
          "View sanction letter"
        ]
      }
    ]);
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

  const createApplication = (data: any) => {
    const newLoan: LoanApplication = {
      id: `LN-2025-${Math.floor(Math.random() * 1000)}`,
      amount: data.amount,
      purpose: data.purpose,
      tenure: data.tenure,
      status: "kyc_pending",
      date: new Date().toISOString().split('T')[0],
    };
    setApplications((prev) => [newLoan, ...prev]);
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
        createApplication,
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
