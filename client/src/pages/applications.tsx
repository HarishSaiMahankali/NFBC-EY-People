import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AgentHeader } from "@/components/dashboard/AgentHeader";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLoan } from "@/context/LoanContext";
import { FileText, Calendar, DollarSign, Clock, AlertTriangle, ShieldCheck } from "lucide-react";


export default function ApplicationsPage() {
  const { applications, payments } = useLoan();


  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-green-100 text-green-800 border-green-200";
      case "rejected": return "bg-red-100 text-red-800 border-red-200";
      case "underwriting": return "bg-amber-100 text-amber-800 border-amber-200";
      case "kyc_pending": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-heading">My Applications</h2>
          <p className="text-muted-foreground">Track the status of your personal loan requests</p>
        </div>

        {/* Global Agent Status */}
        <AgentHeader />

        {/* Credit Limit Summary */}
        <div className="grid gap-4 md:grid-cols-1">
          <Card className="bg-gradient-to-r from-slate-900 to-slate-800 text-white border-none">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-green-400" /> Credit Limit Status
                  </CardTitle>
                  <CardDescription className="text-slate-300">
                    Maximum borrowable amount across all loans
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-400">Total Limit</div>
                  <div className="text-2xl font-bold">₹5,00,000</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(() => {
                  const MAX_LIMIT = 500000;
                  const totalLoanAmount = applications.reduce((sum, app) =>
                    ["approved", "sanctioned", "active"].includes(app.status?.toLowerCase()?.trim()) ? sum + (Number(app.amount) || 0) : sum, 0);

                  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
                  const totalUtilized = Math.max(0, totalLoanAmount - totalPaid);
                  const available = Math.max(0, MAX_LIMIT - totalUtilized);
                  const percentage = Math.min(100, (totalUtilized / MAX_LIMIT) * 100);

                  return (
                    <>
                      <div className="flex justify-between text-sm mb-2">
                        <div>
                          <span className="text-slate-300">Utilized: </span>
                          <span className="font-semibold text-white">₹{totalUtilized.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-300">Available: </span>
                          <span className="font-semibold text-green-400">₹{available.toLocaleString()}</span>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-3 bg-slate-700" indicatorClassName={percentage > 90 ? "bg-red-500" : "bg-green-500"} />
                      <div className="flex items-start gap-2 mt-4 text-xs text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                        <p>You can request new loans up to the <strong>Available</strong> limit. Requests exceeding this amount may be rejected.</p>
                      </div>
                    </>
                  );
                })()}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {applications.map((app) => (
            <Card key={app.id} className="hover:shadow-lg transition-shadow duration-300 border-t-4 border-t-primary">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-heading">{app.purpose}</CardTitle>
                    <CardDescription className="text-xs font-mono mt-1">{app.id}</CardDescription>
                  </div>
                  <Badge variant="outline" className={getStatusColor(app.status)}>
                    {app.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-muted-foreground gap-2">
                      <DollarSign className="h-4 w-4" /> Amount
                    </span>
                    <span className="font-semibold">₹{app.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-muted-foreground gap-2">
                      <Clock className="h-4 w-4" /> Tenure
                    </span>
                    <span className="font-semibold">{app.tenure} Months</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-muted-foreground gap-2">
                      <Calendar className="h-4 w-4" /> Date
                    </span>
                    <span className="font-semibold">{app.date}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
