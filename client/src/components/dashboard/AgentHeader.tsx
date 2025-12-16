import { AgentCard } from "./AgentCard";
import { useLoan } from "@/context/LoanContext";

export function AgentHeader() {
    const { activeAgent, completedAgents } = useLoan();

    return (
        <div className="grid grid-cols-5 gap-2 md:gap-4 mb-6 pb-2 border-b border-dashed border-slate-200">
            {(["master", "kyc", "credit", "compliance", "sanction"] as const).map((agent) => (
                <AgentCard
                    key={agent}
                    type={agent}
                    isActive={activeAgent === agent}
                    status={
                        activeAgent === agent ? "working" :
                            completedAgents.includes(agent) ? "completed" : "idle"
                    }
                />
            ))}
        </div>
    );
}
