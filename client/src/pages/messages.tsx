import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function MessagesPage() {
  const [activeTab, setActiveTab] = useState("sms");
  const [messageSent, setMessageSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setMessageSent(true);
    toast({
      title: "Message Sent",
      description: `Your ${activeTab === 'sms' ? 'SMS' : 'Email'} has been sent successfully.`,
    });
    
    setTimeout(() => setMessageSent(false), 3000);
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold font-heading">Communications</h2>
          <p className="text-muted-foreground">Send SMS and Email notifications</p>
        </div>

        <Tabs defaultValue="sms" onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="sms" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> SMS
            </TabsTrigger>
            <TabsTrigger value="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sms">
            <Card>
              <CardHeader>
                <CardTitle>Send SMS</CardTitle>
                <CardDescription>Send a text message to a user</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSend} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" placeholder="+91 9876543210" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sms-body">Message</Label>
                    <Textarea 
                      id="sms-body" 
                      placeholder="Type your message here..." 
                      className="min-h-[120px]"
                      maxLength={160}
                      required
                    />
                    <div className="text-xs text-muted-foreground text-right">Max 160 characters</div>
                  </div>
                  <Button type="submit" className="w-full" disabled={messageSent}>
                    {messageSent ? (
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" /> Sent
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4" /> Send SMS
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email">
            <Card>
              <CardHeader>
                <CardTitle>Send Email</CardTitle>
                <CardDescription>Send an email notification</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSend} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email-to">To</Label>
                    <Input id="email-to" type="email" placeholder="user@example.com" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="Important Update Regarding Your Loan" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email-body">Message</Label>
                    <Textarea 
                      id="email-body" 
                      placeholder="Dear User, ..." 
                      className="min-h-[200px]"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={messageSent}>
                    {messageSent ? (
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" /> Sent
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4" /> Send Email
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
