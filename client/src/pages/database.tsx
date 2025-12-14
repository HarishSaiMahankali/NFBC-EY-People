import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, Download, CheckCircle, XCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

export default function DatabasePage() {
  // Mock data for the database view
  const [loans, setLoans] = useState([
    { id: "LN-2024-001", user: "Rahul Sharma", amount: 500000, tenure: 24, status: "approved", date: "2024-03-15" },
    { id: "LN-2024-002", user: "Priya Patel", amount: 1200000, tenure: 48, status: "underwriting", date: "2024-03-14" },
    { id: "LN-2024-003", user: "Amit Kumar", amount: 200000, tenure: 12, status: "rejected", date: "2024-03-12" },
    { id: "LN-2024-004", user: "Sneha Gupta", amount: 750000, tenure: 36, status: "kyc_pending", date: "2024-03-10" },
    { id: "LN-2024-005", user: "Vikram Singh", amount: 3000000, tenure: 60, status: "approved", date: "2024-03-08" },
    { id: "LN-2024-006", user: "Anjali Desai", amount: 450000, tenure: 24, status: "approved", date: "2024-03-05" },
    { id: "LN-2024-007", user: "Mohammed Ali", amount: 800000, tenure: 36, status: "underwriting", date: "2024-03-01" },
  ]);

  const handleApprove = (id: string, userName: string) => {
    setLoans(loans.map(loan => 
      loan.id === id ? { ...loan, status: "approved" } : loan
    ));
    
    toast({
      title: "Loan Approved",
      description: `Automated Email & SMS sent to ${userName}: Your loan application ${id} has been approved successfully.`,
      duration: 5000,
    });
  };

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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-heading">Loan Database</h2>
            <p className="text-muted-foreground">Admin view of all loan applications and records</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button>
              <Filter className="mr-2 h-4 w-4" /> Filter
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search by name, ID or status..." className="pl-9" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loan ID</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Tenure</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">{loan.id}</TableCell>
                    <TableCell>{loan.user}</TableCell>
                    <TableCell>₹{loan.amount.toLocaleString()}</TableCell>
                    <TableCell>{loan.tenure} Months</TableCell>
                    <TableCell>{loan.date}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(loan.status)}>
                        {loan.status.replace("_", " ").toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {loan.status === "underwriting" || loan.status === "kyc_pending" ? (
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleApprove(loan.id, loan.user)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" /> Approve
                          </Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="sm">View Details</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
