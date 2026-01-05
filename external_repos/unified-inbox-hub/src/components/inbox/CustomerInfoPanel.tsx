import { Phone, Mail, Tag, PhoneCall } from "lucide-react";
import type { Contact } from "@/types/inbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface CustomerInfoPanelProps {
  contact: Contact;
  onCallAgent?: () => void;
}

export function CustomerInfoPanel({ contact, onCallAgent }: CustomerInfoPanelProps) {
  return (
    <div className="h-full bg-card rounded-xl border shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <h2 className="text-lg font-semibold">Customer Info</h2>
      </div>

      {/* Profile */}
      <div className="p-6 border-b flex flex-col items-center text-center">
        <Avatar className="w-20 h-20 mb-4">
          <AvatarImage src={contact.avatar} alt={contact.name} />
          <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
            {contact.name.split(" ").map((n) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        <h3 className="text-lg font-semibold">{contact.name}</h3>
        {contact.tags && contact.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2 justify-center">
            {contact.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 text-xs font-medium rounded-full bg-primary text-primary-foreground"
              >
                {tag}
              </span>
            ))}
            {contact.tags.length > 2 && contact.tags.slice(2).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground border"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Contact Details */}
      <div className="p-4 space-y-3 flex-1">
        {contact.email && (
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted">
              <Mail className="w-4 h-4 text-muted-foreground" />
            </div>
            <span className="text-foreground">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted">
              <Phone className="w-4 h-4 text-muted-foreground" />
            </div>
            <span className="text-foreground">{contact.phone}</span>
          </div>
        )}
        
        {/* Quick Actions */}
        <div className="pt-4 space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Customer Info
          </h4>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-status-active-bg">
              <PhoneCall className="w-4 h-4 text-status-active" />
            </div>
            <span className="text-status-active font-medium">Call active</span>
          </div>
        </div>

        {/* Client Type */}
        <div className="pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Customer Info
          </h4>
          <select className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:outline-none">
            <option>Client</option>
            <option>Lead</option>
            <option>Partner</option>
            <option>VIP</option>
          </select>
        </div>
      </div>

      {/* Footer Action */}
      <div className="p-4 border-t">
        <Button 
          onClick={onCallAgent}
          className="w-full gap-2"
          variant="default"
        >
          <PhoneCall className="w-4 h-4" />
          Call Agent
        </Button>
      </div>
    </div>
  );
}
