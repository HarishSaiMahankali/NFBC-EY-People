import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useLoan } from "@/context/LoanContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Upload, CheckCircle2, Clock, FileText, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AgentHeader } from "./AgentHeader";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CustomizeLoan } from "./CustomizeLoan";
import { SanctionLetterPreview } from "./SanctionLetterPreview";

export function ChatInterface() {
  const { messages, addMessage, activeAgent, setActiveAgent, user, applications, createApplication, payments, setCompletedAgents } = useLoan();
  const [inputValue, setInputValue] = useState("");
  const [currentOffer, setCurrentOffer] = useState<{ amount: number, rate: number, tenure: number, emi: number } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    addMessage({
      sender: "user",
      text: inputValue,
    });

    setInputValue("");

    // Simulation logic would go here, but for now we'll mock responses based on input
    processUserMessage(inputValue);
  };

  const processUserMessage = async (text: string) => {
    // Mock Agent Orchestration
    setActiveAgent("master");

    setTimeout(() => {
      if (text.toLowerCase().includes("customize")) {
        addMessage({
          sender: "bot",
          text: "Sure, you can customize the loan amount and tenure below.",
          agent: "credit",
          type: "customization",
          data: { amount: 500000, rate: 10.5, tenure: 36 }
        });
      } else if (text.toLowerCase().includes("eligibility") || text.toLowerCase().includes("loan")) {
        addMessage({
          sender: "bot",
          text: "I can certainly help with that. To get started, I'll need to verify your current employment and income details. Shall we proceed with the verification?",
          agent: "master",
          type: "options",
          options: ["Yes, proceed", "Not right now"]
        });
        setCompletedAgents((prev) => [...prev, "master"]);
      } else if (text.toLowerCase().includes("yes") || text.toLowerCase().includes("proceed")) {
        setActiveAgent("kyc");
        addMessage({
          sender: "bot",
          text: "Activating KYC & Verification Agent...",
          agent: "master",
        });

        setTimeout(() => {
          addMessage({
            sender: "bot",
            text: "I've fetched your documents from the central registry. Please confirm this PAN card details match.",
            agent: "kyc",
            type: "verification",
            data: { docType: "PAN Card", number: user?.pan || "PENDING", status: "Verified" }
          });

          setTimeout(() => {
            setActiveAgent("credit");
            addMessage({
              sender: "bot",
              text: "KYC Verified. Now handing over to Credit Scoring Agent to assess your eligibility.",
              agent: "master"
            });
            setCompletedAgents((prev) => [...prev, "kyc"]);

            setTimeout(() => {
              const offerData = { amount: 500000, rate: 10.5, tenure: 36, emi: 16250 };
              setCurrentOffer(offerData);
              addMessage({
                sender: "bot",
                text: "Based on your credit history and income, you are eligible for a loan up to ₹5,00,000 at 10.5% p.a.",
                agent: "credit",
                type: "offer",
                data: offerData
              });
              setActiveAgent("master");
              setCompletedAgents((prev) => [...prev, "credit"]);
            }, 3000);
          }, 2000);
        }, 1500);
      } else if (text.toLowerCase().includes("accept")) {
        if (currentOffer) {
          createApplication({
            amount: currentOffer.amount,
            tenure: currentOffer.tenure,
            purpose: "Personal Loan (Chat)",
            interestRate: currentOffer.rate,
            emi: currentOffer.emi
          });
        }

        setActiveAgent("compliance");
        addMessage({
          sender: "bot",
          text: "Great! I'm running final compliance checks on your application...",
          agent: "compliance"
        });

        setTimeout(() => {
          setActiveAgent("sanction");
          addMessage({
            sender: "bot",
            text: "Compliance cleared. Generating your sanction letter now.",
            agent: "master"
          });
          setCompletedAgents((prev) => [...prev, "compliance"]);

          setTimeout(() => {
            addMessage({
              sender: "bot",
              text: "Congratulations! Your loan has been sanctioned. Here is your sanction letter.",
              agent: "sanction",
              type: "sanction",
              data: { id: "SAN-2024-987" }
            });
            setActiveAgent("master");
            setCompletedAgents((prev) => [...prev, "sanction"]);
          }, 2500);
        }, 2000);
      } else if (text.toLowerCase().includes("view application") || text.toLowerCase().includes("status") || text.toLowerCase().includes("my applications")) {
        addMessage({
          sender: "bot",
          text: "Redirecting you to the Applications dashboard...",
          agent: "master"
        });
        setTimeout(() => setLocation("/applications"), 1000);
      } else {
        // Default / Fallback response (Handles "hi" and generic text)
        addMessage({
          sender: "bot",
          text: "Hello! I'm your personal financial assistant. How can I help you today?",
          agent: "master",
          type: "options",
          options: [
            "Check loan eligibility",
            "Apply for new loan",
            "View application status",
          ]
        });
      }
    }, 1000);
  };

  const handleOptionClick = (option: string) => {
    addMessage({ sender: "user", text: option });
    processUserMessage(option);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      const formData = new FormData();
      formData.append("file", file);

      addMessage({ sender: "user", text: `Uploading document: ${file.name}...` });

      const res = await fetch(`/api/users/${user.id}/documents`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const doc = await res.json();

      addMessage({
        sender: "bot",
        text: `I've received your document: ${file.name}. I'll declare it verified for now.`,
        agent: "kyc",
        type: "verification",
        data: { docType: "Document", number: file.name, status: "Uploaded" }
      });
      setActiveAgent("master");

    } catch (error) {
      toast({ title: "Upload Failed", description: "Could not upload document.", variant: "destructive" });
      addMessage({ sender: "bot", text: "I encountered an error uploading your document. Please try again.", agent: "master" });
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
      {/* Chat Area */}
      <Card className="flex-1 overflow-hidden flex flex-col shadow-xl border-slate-200 dark:border-slate-800 bg-white/50 backdrop-blur-sm">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 max-w-3xl mx-auto">
            {/* Agents Visualization Header - Now inside scroll area */}
            <AgentHeader />

            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex w-full gap-3",
                  msg.sender === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.sender === "bot" && (
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold border border-primary/20 flex-shrink-0">
                    AI
                  </div>
                )}

                <div className="flex flex-col gap-2 max-w-[80%]">
                  <div
                    className={cn(
                      "p-3 rounded-2xl text-sm shadow-sm",
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none"
                        : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-none"
                    )}
                  >
                    {msg.text}
                  </div>

                  {msg.type === "options" && msg.options && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {msg.options.map((opt) => (
                        <Button
                          key={opt}
                          variant="outline"
                          size="sm"
                          className="bg-white hover:bg-slate-50 border-primary text-primary hover:text-primary-foreground hover:bg-primary font-medium transition-colors"
                          onClick={() => handleOptionClick(opt)}
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                  )}

                  {msg.type === "verification" && msg.data && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900 rounded-xl p-3 flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <div className="text-xs">
                        <div className="font-semibold text-green-900 dark:text-green-100">{msg.data.docType} Verified</div>
                        <div className="text-green-700 dark:text-green-300">ID: {msg.data.number}</div>
                      </div>
                    </div>
                  )}

                  {msg.type === "offer" && msg.data && (
                    <Card className="p-4 border-accent/20 bg-accent/5">
                      <h4 className="font-heading font-semibold text-lg text-primary mb-2">Loan Offer</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-muted-foreground">Amount</p>
                          <p className="font-bold text-lg">₹{msg.data.amount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Interest Rate</p>
                          <p className="font-bold text-lg text-green-600">{msg.data.rate}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Tenure</p>
                          <p className="font-bold">{msg.data.tenure} Months</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">EMI</p>
                          <p className="font-bold">₹{msg.data.emi.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button className="flex-1 bg-accent text-white hover:bg-accent/90" onClick={() => handleOptionClick("Accept Offer")}>Accept</Button>
                        <Button variant="outline" className="flex-1" onClick={() => handleOptionClick("Customize Loan")}>Customize</Button>
                      </div>
                    </Card>
                  )}

                  {msg.type === "customization" && msg.data && (
                    <CustomizeLoan
                      initialAmount={msg.data.amount}
                      initialTenure={msg.data.tenure}
                      interestRate={msg.data.rate}
                      onConfirm={(amount, tenure, emi) => {
                        // Check Credit Limit
                        const MAX_LIMIT = 500000;
                        const totalLoanAmount = applications.reduce((sum, app) =>
                          (app.status.toLowerCase() === "approved" || app.status.toLowerCase() === "sanctioned") ? sum + app.amount : sum, 0);
                        const totalPaid = payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
                        const totalUtilized = Math.max(0, totalLoanAmount - totalPaid);

                        if (totalUtilized + amount > MAX_LIMIT) {
                          addMessage({
                            sender: "user",
                            text: `I'd like to proceed with ₹${amount.toLocaleString()}.`
                          });
                          setTimeout(() => {
                            addMessage({
                              sender: "bot",
                              text: `I'm sorry, but this loan request exceeds your maximum credit limit of ₹5,00,000. Your utilized amount is ₹${totalUtilized.toLocaleString()}. You can borrow up to ₹${(MAX_LIMIT - totalUtilized).toLocaleString()}.`,
                              agent: "credit",
                              type: "text"
                            });
                          }, 500);
                          return;
                        }

                        addMessage({
                          sender: "user",
                          text: `I'd like to proceed with ₹${amount.toLocaleString()} for ${tenure} months.`
                        });

                        const newOffer = { amount, rate: msg.data.rate, tenure, emi };
                        setCurrentOffer(newOffer);

                        setTimeout(() => {
                          addMessage({
                            sender: "bot",
                            text: "I've updated your loan offer based on your preferences. Please review and accept to proceed.",
                            agent: "credit",
                            type: "offer",
                            data: newOffer
                          });
                        }, 1000);
                      }}
                    />
                  )}

                  {msg.type === "sanction" && msg.data && (
                    <Card className="p-4 border-indigo-200 bg-indigo-50 dark:bg-indigo-900/20">
                      <div className="flex items-center gap-3 mb-3">
                        <FileText className="h-8 w-8 text-indigo-600" />
                        <div>
                          <h4 className="font-bold text-indigo-900 dark:text-indigo-100">Sanction Letter Generated</h4>
                          <p className="text-xs text-indigo-600 dark:text-indigo-300">Ref: {msg.data.id}</p>
                        </div>
                      </div>
                      <SanctionLetterPreview
                        customerName={user?.name || "Customer"}
                        amount={500000}
                        id={msg.data.id}
                        date={new Date().toLocaleDateString()}
                      />
                    </Card>
                  )}
                </div>
              </motion.div>
            ))}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-white dark:bg-slate-900">
          <div className="max-w-3xl mx-auto flex gap-2">
            <Button variant="outline" size="icon" className="shrink-0" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
            </Button>
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,image/*"
            />
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus-visible:ring-accent"
            />
            <Button onClick={handleSendMessage} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
