import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CheckCircle2, RefreshCw } from "lucide-react";

interface CustomizeLoanProps {
  initialAmount: number;
  initialTenure: number;
  interestRate: number;
  onConfirm: (amount: number, tenure: number, emi: number) => void;
}

export function CustomizeLoan({ initialAmount, initialTenure, interestRate, onConfirm }: CustomizeLoanProps) {
  const [amount, setAmount] = useState(initialAmount);
  const [tenure, setTenure] = useState(initialTenure);
  const [emi, setEmi] = useState(0);

  // Calculate EMI
  useEffect(() => {
    // Formula: E = P * r * (1 + r)^n / ((1 + r)^n - 1)
    // P = Principal (amount)
    // r = Monthly interest rate (annual rate / 12 / 100)
    // n = Tenure in months
    
    const r = interestRate / 12 / 100;
    const n = tenure;
    
    if (amount > 0 && interestRate > 0 && tenure > 0) {
      const calculatedEmi = amount * r * (Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
      setEmi(Math.round(calculatedEmi));
    } else {
      setEmi(0);
    }
  }, [amount, tenure, interestRate]);

  return (
    <Card className="w-full border-primary/20 bg-white dark:bg-slate-900">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-primary flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Customize Your Loan
        </CardTitle>
        <CardDescription>Adjust the amount and tenure to fit your needs.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Amount Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium">Loan Amount</Label>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded border">
              <span className="text-xs text-muted-foreground">₹</span>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-20 text-right bg-transparent border-none text-sm font-bold focus:outline-none"
              />
            </div>
          </div>
          <Slider 
            value={[amount]} 
            min={10000} 
            max={1000000} 
            step={5000} 
            onValueChange={(val) => setAmount(val[0])}
            className="py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>₹10k</span>
            <span>₹10L</span>
          </div>
        </div>

        {/* Tenure Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium">Tenure (Months)</Label>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded border">
              <span className="text-sm font-bold">{tenure}</span>
              <span className="text-xs text-muted-foreground">months</span>
            </div>
          </div>
          <Slider 
            value={[tenure]} 
            min={6} 
            max={60} 
            step={6} 
            onValueChange={(val) => setTenure(val[0])}
            className="py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>6 mo</span>
            <span>60 mo</span>
          </div>
        </div>

        {/* Summary */}
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/10 grid grid-cols-2 gap-4">
          <div>
             <div className="text-xs text-muted-foreground">Interest Rate</div>
             <div className="font-semibold text-primary">{interestRate}% p.a.</div>
          </div>
          <div className="text-right">
             <div className="text-xs text-muted-foreground">Estimated EMI</div>
             <div className="font-bold text-xl text-primary">₹{emi.toLocaleString()}</div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full gap-2" 
          onClick={() => onConfirm(amount, tenure, emi)}
        >
          <CheckCircle2 className="h-4 w-4" /> Confirm & Proceed
        </Button>
      </CardFooter>
    </Card>
  );
}
