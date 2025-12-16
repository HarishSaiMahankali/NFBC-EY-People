import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Bot, ShieldCheck, Banknote, Scale, FileSignature, Check } from "lucide-react";

const agentIcons = {
  master: Bot,
  kyc: ShieldCheck,
  credit: Banknote,
  compliance: Scale,
  sanction: FileSignature
};

const agentNames: Record<string, string> = {
  master: "Master",
  kyc: "KYC",
  credit: "Credit",
  compliance: "Legal",
  sanction: "Sanction"
};

interface AgentCardProps {
  type: "master" | "kyc" | "credit" | "compliance" | "sanction";
  isActive: boolean;
  status: "idle" | "working" | "completed" | "error";
}

export function AgentCard({ type, isActive, status }: AgentCardProps) {
  const isCompleted = status === "completed";
  const Icon = agentIcons[type];

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0.5 }}
      animate={{
        scale: isActive ? 1.1 : 1,
        opacity: isActive || isCompleted ? 1 : 0.6,
        y: isActive ? -2 : 0
      }}
      className={cn(
        "relative flex flex-col items-center justify-center p-1 transition-all duration-300",
        isActive ? "text-primary" : isCompleted ? "text-green-600" : "text-muted-foreground"
      )}
    >
      <div className={cn(
        "relative h-10 w-10 mb-1.5 rounded-full flex items-center justify-center border-2 transition-colors duration-300",
        isActive ? "bg-primary/5 border-primary text-primary shadow-[0_0_10px_rgba(59,130,246,0.3)]" :
          isCompleted ? "bg-green-100 border-green-500 text-green-600" :
            "bg-slate-50 border-slate-200 text-slate-400"
      )}>
        <Icon className="h-5 w-5" />

        {status === "working" && (
          <div className="absolute inset-0 border-2 border-primary rounded-full border-t-transparent animate-spin" />
        )}

        {isCompleted && (
          <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white">
            <Check className="h-2 w-2" />
          </div>
        )}
      </div>

      <h3 className="text-[9px] font-bold text-center uppercase tracking-wider">
        {agentNames[type]}
      </h3>
    </motion.div>
  );
}
