import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLoan } from "@/context/LoanContext";
import { FileText, Calendar, DollarSign, Clock } from "lucide-react";

export default function ApplicationsPage() {
  const { applications } = useLoan();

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
