import { useState } from "react";
import { useLoan } from "@/context/LoanContext";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, ShieldAlert } from "lucide-react";
import logo from "@assets/generated_images/minimalist_fintech_logo_geometric_shape_blue_teal.png";
import { useToast } from "@/hooks/use-toast";

export default function AdminAuthPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useLoan();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // Hardcoded admin credentials for mockup
    if (username === "admin" && password === "admin123") {
      login("admin@swiftsanction.com", undefined, true);
      setLocation("/database");
      toast({
        title: "Admin Access Granted",
        description: "Welcome to the administrative dashboard.",
      });
    } else {
      toast({
        title: "Access Denied",
        description: "Invalid admin credentials.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="relative">
            <img src={logo} alt="SwiftSanction Logo" className="h-16 w-16 rounded-xl shadow-lg opacity-80" />
            <div className="absolute -bottom-2 -right-2 bg-red-500 text-white p-1 rounded-full">
              <Lock className="h-4 w-4" />
            </div>
          </div>
          <h1 className="text-3xl font-bold font-heading text-white">SwiftSanction Admin</h1>
          <p className="text-slate-400">Restricted Access Portal</p>
        </div>

        <Card className="border-t-4 border-t-red-500 shadow-xl bg-slate-950 border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              Security Check
            </CardTitle>
            <CardDescription className="text-slate-400">
              Enter administrative credentials to proceed
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Admin ID</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="bg-slate-900 border-slate-700 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-slate-900 border-slate-700 text-white"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white">
                Verify Access
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="text-center text-xs text-slate-500">
          Unauthorized access is strictly prohibited and monitored.
        </div>
      </div>
    </div>
  );
}
