import { Layout } from "@/components/layout/Layout";
import { ChatInterface } from "@/components/dashboard/ChatInterface";

export default function Dashboard() {
  return (
    <Layout>
      <div className="h-full flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold font-heading text-slate-800 dark:text-white">Loan Assistant</h2>
          <p className="text-muted-foreground">Chat with our AI agents to apply for a loan instantly.</p>
        </div>
        <ChatInterface />
      </div>
    </Layout>
  );
}
