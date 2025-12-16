import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BankAccounts } from "@/components/profile/BankAccounts";
import { PayslipUpload } from "@/components/profile/PayslipUpload";
import { useLoan } from "@/context/LoanContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const { user } = useLoan();

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold font-heading">My Profile</h2>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1 border-t-4 border-t-primary">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              </div>
              <CardTitle>{user?.name}</CardTitle>
              <CardDescription>{user?.email}</CardDescription>
              <div className="mt-4">
                <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">
                  {user?.isExistingCustomer ? "Verified Customer" : "New User"}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* ... existing fields ... */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input defaultValue={user?.name} />
                </div>
                <div className="space-y-2">
                  <Label>Mobile Number</Label>
                  <Input defaultValue="+91 9876543210" />
                </div>
                <div className="space-y-2">
                  <Label>Email ID</Label>
                  <Input defaultValue={user?.email} disabled />
                </div>
                <div className="space-y-2">
                  <Label>PAN Number</Label>
                  <Input defaultValue="ABCDE1234F" disabled />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Address</Label>
                <Input defaultValue="123, Tech Park Road, Bangalore, Karnataka - 560001" />
              </div>

              <div className="pt-4 flex justify-end">
                <Button>Save Changes</Button>
              </div>
            </CardContent>
          </Card>

          <BankAccounts />
          <div className="md:col-span-3">
            <PayslipUpload />
          </div>
        </div>
      </div>
    </Layout>
  );
}
