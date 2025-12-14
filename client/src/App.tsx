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
import { useEffect } from "react";

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  const { user } = useLoan();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation("/auth");
    }
  }, [user, setLocation]);

  if (!user) return null;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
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
        <PrivateRoute component={DatabasePage} />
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
