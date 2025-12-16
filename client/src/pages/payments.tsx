import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { AgentHeader } from "@/components/dashboard/AgentHeader";
import { useLoan } from "@/context/LoanContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { CheckCircle2, CreditCard, Wallet, Building } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function PaymentsPage() {
  const [amount, setAmount] = useState(15000);
  const [customAmount, setCustomAmount] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const { applications, makePayment } = useLoan();

  // Dynamic calculations
  const totalOutstanding = applications.reduce((sum, app) => sum + (["active", "approved", "sanctioned"].includes(app.status?.toLowerCase()?.trim()) ? (Number(app.amount) || 0) : 0), 0);
  // We need to subtract payments too for a real "Outstanding" in the UI? 
  // But for now let's just make the payment work. 
  // Actually, wait. If I pay, "Total Outstanding" in payments page should DROP.
  // Currently it just sums app amounts.
  // I need to fetch payments here too or use them from context.

  const { payments } = useLoan();
  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const realOutstanding = Math.max(0, totalOutstanding - totalPaid);

  const rawTotalEmi = applications.reduce((sum, app) => sum + (Number(app.emi) || 0), 0) || 0;
  // If outstanding is 0, EMI is 0. If outstanding < EMI, EMI is outstanding.
  const totalEmi = Math.min(rawTotalEmi, realOutstanding);

  const handlePayment = async () => {

    // Find a loan to pay towards? Simplification: Pay towards the first active loan or distribute.
    // For this demo, let's just find the first active loan.
    const activeLoan = applications.find(app => ["approved", "sanctioned", "active"].includes(app.status));
    const loanId = activeLoan?.id;

    if (!loanId) {
      toast({ title: "No Active Loan", description: "You don't have any active loans to pay for." });
      return;
    }

    const value = customAmount ? parseInt(customAmount) : totalEmi;

    await makePayment(loanId, value);

    setPaymentSuccess(true);
    setCustomAmount("");

    toast({
      title: "Payment Successful",
      description: `Payment of ₹${value.toLocaleString()} received.`,
      duration: 3000,
    });

    setTimeout(() => setPaymentSuccess(false), 3000);
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold font-heading">Repayments</h2>
          <p className="text-muted-foreground">Manage your loan repayments and EMIs</p>
        </div>

        <AgentHeader />

        <div className="grid md:grid-cols-3 gap-6">
          {/* Summary Card */}
          <Card className="md:col-span-3 bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-lg opacity-90">Total Outstanding</CardTitle>
              <div className="text-4xl font-bold mt-2">₹{realOutstanding.toLocaleString()}</div>
              <CardDescription className="text-primary-foreground/80 mt-2">
                Monthly EMI Total: ₹{totalEmi.toLocaleString()} (Due 5th of every month)
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Payment Options */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Make a Payment</CardTitle>
                <CardDescription>Choose how you want to pay</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="emi" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="emi">Pay EMI</TabsTrigger>
                    <TabsTrigger value="custom">Custom Amount</TabsTrigger>
                  </TabsList>

                  <TabsContent value="emi" className="space-y-4">
                    <div className="p-4 border rounded-lg bg-slate-50 dark:bg-slate-900">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Total EMI Due</span>
                        <span className="font-bold text-xl">₹{totalEmi.toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Includes principal and interest for current month
                      </div>
                    </div>

                    <Button
                      className="w-full h-12 text-lg"
                      onClick={handlePayment}
                      disabled={paymentSuccess}
                    >
                      {paymentSuccess ? (
                        <span className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5" /> Paid Successfully
                        </span>
                      ) : (
                        "Pay Now"
                      )}
                    </Button>
                  </TabsContent>

                  <TabsContent value="custom" className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Enter Amount</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-muted-foreground">₹</span>
                          <Input
                            type="number"
                            placeholder="Enter amount"
                            className="pl-8"
                            value={customAmount}
                            onChange={(e) => setCustomAmount(e.target.value)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Minimum payment amount is ₹1,000
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Payment Source</Label>
                        <div className="grid grid-cols-3 gap-2">
                          <Button variant="outline" className="flex flex-col h-20 gap-1 items-center justify-center">
                            <CreditCard className="h-5 w-5" />
                            <span className="text-xs">Card</span>
                          </Button>
                          <Button variant="outline" className="flex flex-col h-20 gap-1 items-center justify-center border-primary bg-primary/5">
                            <Building className="h-5 w-5" />
                            <span className="text-xs">NetBanking</span>
                          </Button>
                          <Button variant="outline" className="flex flex-col h-20 gap-1 items-center justify-center">
                            <Wallet className="h-5 w-5" />
                            <span className="text-xs">UPI</span>
                          </Button>
                        </div>
                      </div>

                      <Button
                        className="w-full h-12 text-lg"
                        onClick={handlePayment}
                        disabled={!customAmount || paymentSuccess}
                      >
                        {paymentSuccess ? (
                          <span className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5" /> Paid Successfully
                          </span>
                        ) : (
                          `Pay ₹${customAmount || '0'}`
                        )}
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { id: 1, date: "05 Mar 2024", amount: totalEmi, status: "Success", type: "EMI Payment" },
                    { id: 2, date: "05 Feb 2024", amount: totalEmi, status: "Success", type: "EMI Payment" },
                  ].map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center py-2 border-b last:border-0">
                      <div>
                        <div className="font-medium">{tx.type}</div>
                        <div className="text-xs text-muted-foreground">{tx.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">-₹{tx.amount.toLocaleString()}</div>
                        <div className="text-xs text-green-600">{tx.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* EMI Calculator Side Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>EMI Calculator</CardTitle>
                <CardDescription>Estimate your new EMI</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Loan Amount</span>
                    <span className="font-bold">₹{amount.toLocaleString()}</span>
                  </div>
                  <Slider
                    value={[amount]}
                    min={50000}
                    max={1000000}
                    step={10000}
                    onValueChange={(val) => setAmount(val[0])}
                  />
                </div>

                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground mb-1">Estimated EMI</div>
                  <div className="text-2xl font-bold text-primary">₹{Math.round(amount * 0.02).toLocaleString()}/mo</div>
                  <div className="text-xs text-muted-foreground mt-1">@ 12% p.a. for 60 months</div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white">Need Help?</CardTitle>
                <CardDescription className="text-indigo-100">
                  Contact our support team for payment related queries.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="secondary" className="w-full">Contact Support</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
