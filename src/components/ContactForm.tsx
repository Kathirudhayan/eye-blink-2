import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { emailService } from "@/lib/emailService";
import { Mail, Send, Settings } from "lucide-react";

interface ContactFormProps {
  className?: string;
}

export const ContactForm = ({ className }: ContactFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [emailJSConfig, setEmailJSConfig] = useState({
    serviceId: localStorage.getItem("emailjs_service_id") || "",
    templateId: localStorage.getItem("emailjs_template_id") || "",
    publicKey: localStorage.getItem("emailjs_public_key") || "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEmailJSConfig(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveEmailJSConfig = () => {
    emailService.saveConfig(
      emailJSConfig.serviceId,
      emailJSConfig.templateId,
      emailJSConfig.publicKey
    );
    toast({
      title: "Settings Saved",
      description: "EmailJS configuration has been saved.",
    });
    setShowSettings(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.email.includes("@")) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await emailService.sendContactEmail(formData);

      toast({
        title: "Message Sent!",
        description: "Your message has been sent successfully.",
      });

      // Reset form
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Failed to send contact email:", error);

      // Fallback to mailto
      const subject = encodeURIComponent(`Contact Form: ${formData.subject}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
      );
      window.location.href = `mailto:support@example.com?subject=${subject}&body=${body}`;

      toast({
        title: "Email Client Opened",
        description: "Configure EmailJS in settings for automatic sending, or check your email client.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isConfigured = emailService.isConfigured();

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Contact Us
            </CardTitle>
            <CardDescription>
              Send us a message and we'll get back to you soon.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Email Settings
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {showSettings ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">EmailJS Configuration</h3>
            <p className="text-sm text-muted-foreground">
              Get your free EmailJS keys at{" "}
              <a
                href="https://www.emailjs.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                emailjs.com
              </a>{" "}
              (200 emails/month free)
            </p>

            <div className="space-y-3">
              <div>
                <Label htmlFor="serviceId">Service ID</Label>
                <Input
                  id="serviceId"
                  name="serviceId"
                  placeholder="service_xxx"
                  value={emailJSConfig.serviceId}
                  onChange={handleConfigChange}
                />
              </div>

              <div>
                <Label htmlFor="templateId">Template ID</Label>
                <Input
                  id="templateId"
                  name="templateId"
                  placeholder="template_xxx"
                  value={emailJSConfig.templateId}
                  onChange={handleConfigChange}
                />
              </div>

              <div>
                <Label htmlFor="publicKey">Public Key</Label>
                <Input
                  id="publicKey"
                  name="publicKey"
                  placeholder="your_public_key"
                  value={emailJSConfig.publicKey}
                  onChange={handleConfigChange}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={saveEmailJSConfig} className="flex-1">
                Save Settings
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowSettings(false)}
                className="flex-1"
              >
                Back to Form
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="What's this about?"
                value={formData.subject}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="message">Message *</Label>
              <Textarea
                id="message"
                name="message"
                placeholder="Tell us how we can help you..."
                rows={5}
                value={formData.message}
                onChange={handleInputChange}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center gap-2"
            >
              {isSubmitting ? (
                "Sending..."
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Message
                </>
              )}
            </Button>

            {!isConfigured && (
              <p className="text-xs text-center text-muted-foreground">
                💡 Configure EmailJS settings for automatic email sending. Without it, emails will open in your default email client.
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
};