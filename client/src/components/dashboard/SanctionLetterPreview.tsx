import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Printer } from "lucide-react";
import logo from "@assets/generated_images/minimalist_fintech_logo_geometric_shape_blue_teal.png";

interface SanctionLetterProps {
  customerName: string;
  amount: number;
  id: string;
  date: string;
}

export function SanctionLetterPreview({ customerName, amount, id, date }: SanctionLetterProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
           View Sanction Letter
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 gap-0 bg-white text-slate-900">
        <div className="flex items-center justify-between p-4 border-b">
          <DialogTitle>Sanction Letter Preview</DialogTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Printer className="h-4 w-4 mr-2" /> Print
            </Button>
            <Button size="sm" className="bg-indigo-600 text-white">
              <Download className="h-4 w-4 mr-2" /> Download
            </Button>
          </div>
        </div>
        
        <ScrollArea className="flex-1 p-8 bg-slate-50">
          <div className="max-w-2xl mx-auto bg-white p-8 shadow-lg min-h-[800px] text-sm leading-relaxed">
            {/* Letter Header */}
            <div className="flex justify-between items-start mb-8 border-b pb-6">
              <div className="flex items-center gap-3">
                <img src={logo} alt="Logo" className="h-12 w-12" />
                <div>
                  <h1 className="text-xl font-bold font-heading text-slate-900">FinAgent NBFC Ltd.</h1>
                  <p className="text-slate-500 text-xs">Regd. Office: 123 Finance Plaza, Mumbai</p>
                </div>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p>Ref: {id}</p>
                <p>Date: {date}</p>
              </div>
            </div>

            {/* Letter Body */}
            <div className="space-y-6">
              <div>
                <p className="font-bold">To,</p>
                <p>{customerName}</p>
                <p>Bangalore, Karnataka</p>
              </div>

              <p className="font-bold text-base underline">Subject: Sanction of Personal Loan Application</p>

              <p>Dear {customerName},</p>

              <p>
                We are pleased to inform you that based on your application and credit evaluation, 
                FinAgent NBFC Ltd. has approved a Personal Loan facility as per the terms mentioned below:
              </p>

              <table className="w-full border-collapse border border-slate-200 mt-4 mb-4">
                <tbody>
                  <tr>
                    <td className="border border-slate-200 p-2 font-medium bg-slate-50">Sanctioned Amount</td>
                    <td className="border border-slate-200 p-2 font-bold">₹{amount.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2 font-medium bg-slate-50">Interest Rate</td>
                    <td className="border border-slate-200 p-2">10.5% p.a. (Floating)</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2 font-medium bg-slate-50">Tenure</td>
                    <td className="border border-slate-200 p-2">36 Months</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2 font-medium bg-slate-50">Processing Fee</td>
                    <td className="border border-slate-200 p-2">₹{(amount * 0.02).toLocaleString()} (2%)</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2 font-medium bg-slate-50">EMI Amount</td>
                    <td className="border border-slate-200 p-2">₹{Math.round((amount * 1.105) / 36).toLocaleString()} (Approx)</td>
                  </tr>
                </tbody>
              </table>

              <div className="space-y-2">
                <p className="font-bold">Terms & Conditions:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>The loan amount will be disbursed to your registered bank account within 24 hours of acceptance.</li>
                  <li>Pre-payment charges of 2% applicable if closed within 6 months.</li>
                  <li>This offer is valid for 15 days from the date of issuance.</li>
                </ul>
              </div>

              <p>
                Please sign the duplicate copy of this letter in token of your acceptance of the terms and conditions.
              </p>

              <div className="mt-12 flex justify-between items-end">
                <div>
                  <div className="h-12 w-32 mb-2">
                     <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Signature_sample.svg/1200px-Signature_sample.svg.png" alt="Signature" className="h-full object-contain opacity-50" />
                  </div>
                  <p className="font-bold">Authorized Signatory</p>
                  <p className="text-xs text-slate-500">For FinAgent NBFC Ltd.</p>
                </div>
              </div>
            </div>
            
            <div className="mt-12 pt-6 border-t text-center text-xs text-slate-400">
               This is a computer-generated document and does not require a physical signature.
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
