import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLandingContent } from "@/contexts/LandingContentContext";
import { Save, Loader2, Mail, Phone, MapPin, Twitter, Linkedin, Instagram, Facebook, Youtube } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function ContactEditor() {
  const { content, patchContent, isSaving } = useLandingContent();
  const [contact, setContact] = useState(content.contact);
  const [social, setSocial] = useState(content.social);
  const [footer, setFooter] = useState(content.footer);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setContact(content.contact);
    setSocial(content.social);
    setFooter(content.footer);
  }, [content]);

  const handleContactChange = (field: string, value: string) => {
    setContact((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSocialChange = (field: string, value: string) => {
    setSocial((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleFooterChange = (field: string, value: string) => {
    setFooter((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    await patchContent((current) => ({
      ...current,
      contact: { ...current.contact, ...contact },
      social: { ...current.social, ...social },
      footer: { ...current.footer, ...footer },
    }));
    
    setHasChanges(false);
    toast({ title: "Settings updated", description: "Contact & social information saved." });
  };

  const socialFields = [
    { key: "twitter", label: "Twitter / X", icon: Twitter, placeholder: "https://twitter.com/yourhandle" },
    { key: "linkedin", label: "LinkedIn", icon: Linkedin, placeholder: "https://linkedin.com/company/yourcompany" },
    { key: "instagram", label: "Instagram", icon: Instagram, placeholder: "https://instagram.com/yourhandle" },
    { key: "facebook", label: "Facebook", icon: Facebook, placeholder: "https://facebook.com/yourpage" },
    { key: "youtube", label: "YouTube", icon: Youtube, placeholder: "https://youtube.com/@yourchannel" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Contact Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-primary" />
                Contact Information
              </CardTitle>
              <CardDescription>Business contact details displayed on the site</CardDescription>
            </div>
            <Button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className="prismicx-button-gradient"
            >
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Changes
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                General Email
              </Label>
              <Input
                value={contact.email}
                onChange={(e) => handleContactChange("email", e.target.value)}
                placeholder="hello@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support Email</Label>
              <Input
                id="supportEmail"
                value={contact.supportEmail}
                onChange={(e) => handleContactChange("supportEmail", e.target.value)}
                placeholder="support@flyn.ai"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brandEmail">Brand/Press Email</Label>
              <Input
                id="brandEmail"
                value={contact.brandEmail}
                onChange={(e) => handleContactChange("brandEmail", e.target.value)}
                placeholder="brand@flyn.ai"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="careersEmail">Careers Email</Label>
              <Input
                id="careersEmail"
                value={contact.careersEmail}
                onChange={(e) => handleContactChange("careersEmail", e.target.value)}
                placeholder="careers@flyn.ai"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                Sales Email
              </Label>
              <Input
                value={contact.salesEmail}
                onChange={(e) => handleContactChange("salesEmail", e.target.value)}
                placeholder="sales@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                Phone Number
              </Label>
              <Input
                value={contact.phone}
                onChange={(e) => handleContactChange("phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                Business Address
              </Label>
              <Input
                value={contact.address}
                onChange={(e) => handleContactChange("address", e.target.value)}
                placeholder="123 Innovation Drive, San Francisco, CA"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
          <CardDescription>Connect your social profiles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {socialFields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label className="flex items-center gap-2">
                  <field.icon className="w-4 h-4 text-muted-foreground" />
                  {field.label}
                </Label>
                <Input
                  value={social[field.key as keyof typeof social]}
                  onChange={(e) => handleSocialChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Footer Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Footer Settings</CardTitle>
          <CardDescription>Customize the footer CTA and copyright</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>CTA Headline</Label>
              <Input
                value={footer.ctaHeadline}
                onChange={(e) => handleFooterChange("ctaHeadline", e.target.value)}
                placeholder="Start Running Your Organization Smarter —"
              />
            </div>
            <div className="space-y-2">
              <Label>Highlighted Text (gradient)</Label>
              <Input
                value={footer.ctaHighlightedText}
                onChange={(e) => handleFooterChange("ctaHighlightedText", e.target.value)}
                placeholder="Today"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Copyright Text</Label>
              <Input
                value={footer.copyrightText}
                onChange={(e) => handleFooterChange("copyrightText", e.target.value)}
                placeholder="Prismicx.AI. All rights reserved."
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
