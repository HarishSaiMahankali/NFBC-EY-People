import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoanProvider, useLoan } from "@/context/LoanContext";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import ApplicationsPage from "@/pages/applications";
import ProfilePage from "@/pages/profile";
import DatabasePage from "@/pages/database";
import PaymentsPage from "@/pages/payments";
import MessagesPage from "@/pages/messages";
import AdminAuthPage from "@/pages/admin-auth";
import { useEffect } from "react";

function PrivateRoute({ component: Component, adminOnly = false }: { component: React.ComponentType, adminOnly?: boolean }) {
  const { user } = useLoan();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation(adminOnly ? "/admin-login" : "/auth");
    } else if (adminOnly && !user.isAdmin) {
      setLocation("/"); // Redirect non-admins to dashboard
    }
  }, [user, setLocation, adminOnly]);

  if (!user) return null;
  if (adminOnly && !user.isAdmin) return null;
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/admin-login" component={AdminAuthPage} />
      <Route path="/">
        <PrivateRoute component={Dashboard} />
      </Route>
      <Route path="/applications">
        <PrivateRoute component={ApplicationsPage} />
      </Route>
      <Route path="/payments">
        <PrivateRoute component={PaymentsPage} />
      </Route>
      <Route path="/messages">
        <PrivateRoute component={MessagesPage} />
      </Route>
      <Route path="/database">
        <PrivateRoute component={DatabasePage} adminOnly={true} />
      </Route>
      <Route path="/profile">
        <PrivateRoute component={ProfilePage} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LoanProvider>
          <Toaster />
          <Router />
        </LoanProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
