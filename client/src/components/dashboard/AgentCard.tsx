import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

import masterIcon from "@assets/generated_images/3d_glowing_blue_orb_master_agent.png";
import kycIcon from "@assets/generated_images/3d_green_shield_digital_scan_lines.png";
import creditIcon from "@assets/generated_images/3d_financial_analysis_graph_gold_blue.png";
import complianceIcon from "@assets/generated_images/3d_digital_balance_scale_purple_blue.png";
import sanctionIcon from "@assets/generated_images/3d_digital_document_approval_glowing_white.png";

const agentIcons: Record<string, string> = {
  master: masterIcon,
  kyc: kycIcon,
  credit: creditIcon,
  compliance: complianceIcon,
  sanction: sanctionIcon
};

const agentNames: Record<string, string> = {
  master: "Master Agent",
  kyc: "KYC & Verification",
  credit: "Credit Scoring",
  compliance: "Compliance Policy",
  sanction: "Sanction Generator"
};

const agentColors: Record<string, string> = {
  master: "border-blue-500 shadow-blue-500/20",
  kyc: "border-green-500 shadow-green-500/20",
  credit: "border-amber-500 shadow-amber-500/20",
  compliance: "border-purple-500 shadow-purple-500/20",
  sanction: "border-indigo-500 shadow-indigo-500/20"
};

interface AgentCardProps {
  type: "master" | "kyc" | "credit" | "compliance" | "sanction";
  isActive: boolean;
  status: "idle" | "working" | "completed" | "error";
}

export function AgentCard({ type, isActive, status }: AgentCardProps) {
  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0.5 }}
      animate={{ 
        scale: isActive ? 1.05 : 1, 
        opacity: isActive ? 1 : 0.7,
        y: isActive ? -5 : 0
      }}
      className={cn(
        "relative flex flex-col items-center justify-center p-4 rounded-xl border bg-card transition-all duration-300 w-full aspect-square md:aspect-[4/3]",
        isActive ? `ring-2 ring-offset-2 ${agentColors[type]} shadow-lg` : "border-border grayscale-[0.5]"
      )}
    >
      {isActive && (
        <span className="absolute top-2 right-2 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
        </span>
      )}
      
      <div className="relative h-16 w-16 mb-3 rounded-full overflow-hidden bg-black/5 p-1">
         <img src={agentIcons[type]} alt={type} className="h-full w-full object-cover rounded-full" />
         {status === "working" && (
           <div className="absolute inset-0 border-2 border-accent rounded-full border-t-transparent animate-spin" />
         )}
      </div>

      <h3 className="text-sm font-semibold text-center font-heading leading-tight">
        {agentNames[type]}
      </h3>
      
      <div className="mt-2 text-xs font-mono text-muted-foreground uppercase tracking-wider">
        {status}
      </div>
    </motion.div>
  );
}
