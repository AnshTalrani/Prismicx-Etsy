import { useState } from "react";
import { motion } from "framer-motion";
import { Inbox as InboxIcon, MessageSquare, Filter, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import AppLayout from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UnifiedInbox } from "@/features/unifiedInbox/UnifiedInbox";
import { useToast } from "@/hooks/use-toast";

const Inbox = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const handleFilter = () => {
    setShowFilters(!showFilters);
    toast({ title: showFilters ? "Filters hidden" : "Filters active", description: showFilters ? "Filter panel closed." : "Use the search bar to filter conversations by keyword." });
  };

  return (
    <AppLayout>
      <div className="h-[calc(100vh-3rem)] flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t("inbox.title")}</h1>
            <p className="text-muted-foreground mt-1">
              {t("inbox.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("inbox.searchPlaceholder")}
                className="pl-10 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              className={`p-2.5 rounded-lg transition-colors ${showFilters ? 'bg-primary/20 text-primary' : 'bg-secondary hover:bg-secondary/80'}`}
              onClick={handleFilter}
            >
              <Filter className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </motion.div>

        {/* Unified Inbox (integrated) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex-1"
        >
          <Card className="h-full w-full p-0 overflow-hidden">
            <div className="h-full">
              <UnifiedInbox />
            </div>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
};

export default Inbox;
