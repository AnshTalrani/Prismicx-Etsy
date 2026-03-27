import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLandingContent, PricingPlan } from "@/contexts/LandingContentContext";
import { Plus, Trash2, Edit2, Star, Loader2, DollarSign } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface PlanFormProps {
  plan?: PricingPlan;
  onSave: (plan: Omit<PricingPlan, "id"> | PricingPlan) => void;
  onClose: () => void;
}

function PlanForm({ plan, onSave, onClose }: PlanFormProps) {
  const [formData, setFormData] = useState<Omit<PricingPlan, "id"> & { id?: string }>({
    id: plan?.id,
    name: plan?.name || "",
    description: plan?.description || "",
    monthlyPrice: plan?.monthlyPrice || 0,
    yearlyPrice: plan?.yearlyPrice || 0,
    features: plan?.features || [""],
    highlighted: plan?.highlighted || false,
    ctaText: plan?.ctaText || "Get Started",
  });

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData((prev) => ({ ...prev, features: newFeatures }));
  };

  const addFeature = () => {
    setFormData((prev) => ({ ...prev, features: [...prev.features, ""] }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = () => {
    onSave(formData as PricingPlan);
    onClose();
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Plan Name</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Pro"
          />
        </div>
        <div className="space-y-2">
          <Label>CTA Button Text</Label>
          <Input
            value={formData.ctaText}
            onChange={(e) => setFormData((prev) => ({ ...prev, ctaText: e.target.value }))}
            placeholder="Start Free Trial"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="For growing teams"
          rows={2}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Monthly Price ($)</Label>
          <Input
            type="number"
            value={formData.monthlyPrice}
            onChange={(e) => setFormData((prev) => ({ ...prev, monthlyPrice: Number(e.target.value) }))}
            placeholder="49"
          />
        </div>
        <div className="space-y-2">
          <Label>Yearly Price ($)</Label>
          <Input
            type="number"
            value={formData.yearlyPrice}
            onChange={(e) => setFormData((prev) => ({ ...prev, yearlyPrice: Number(e.target.value) }))}
            placeholder="470"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Switch
          checked={formData.highlighted}
          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, highlighted: checked }))}
        />
        <Label>Highlight this plan (recommended)</Label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Features</Label>
          <Button variant="outline" size="sm" onClick={addFeature}>
            <Plus className="w-4 h-4 mr-1" />
            Add Feature
          </Button>
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {formData.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={feature}
                onChange={(e) => handleFeatureChange(index, e.target.value)}
                placeholder="Feature description"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeFeature(index)}
                className="shrink-0 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} className="prismicx-button-gradient">
          {plan ? "Update Plan" : "Add Plan"}
        </Button>
      </div>
    </div>
  );
}

export function PricingEditor() {
  const { content, updatePricingPlan, addPricingPlan, deletePricingPlan, isSaving } = useLandingContent();
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const handleSavePlan = async (plan: Omit<PricingPlan, "id"> | PricingPlan) => {
    if ("id" in plan && plan.id) {
      await updatePricingPlan(plan as PricingPlan);
      toast({ title: "Plan updated", description: `${plan.name} has been updated.` });
    } else {
      await addPricingPlan(plan);
      toast({ title: "Plan added", description: `${plan.name} has been added.` });
    }
  };

  const handleDeletePlan = async (planId: string, planName: string) => {
    await deletePricingPlan(planId);
    toast({ title: "Plan deleted", description: `${planName} has been removed.` });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Pricing Plans
              </CardTitle>
              <CardDescription>Manage your subscription tiers and pricing</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="prismicx-button-gradient">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Plan
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add New Pricing Plan</DialogTitle>
                </DialogHeader>
                <PlanForm onSave={handleSavePlan} onClose={() => setIsAddDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isSaving && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving changes...
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {content.pricing.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-xl border p-5 ${
                  plan.highlighted ? "border-primary bg-primary/5" : "border-border bg-card"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    <Star className="w-3 h-3" />
                    Recommended
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">${plan.monthlyPrice}</span>
                    <span className="text-muted-foreground">/mo</span>
                  </div>

                  <ul className="space-y-1.5 text-sm">
                    {plan.features.slice(0, 4).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-muted-foreground">
                        <span className="text-primary mt-0.5">✓</span>
                        {feature}
                      </li>
                    ))}
                    {plan.features.length > 4 && (
                      <li className="text-muted-foreground text-xs">
                        +{plan.features.length - 4} more features
                      </li>
                    )}
                  </ul>

                  <div className="flex items-center gap-2 pt-3 border-t border-border">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditingPlan(plan)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Edit {plan.name}</DialogTitle>
                        </DialogHeader>
                        <PlanForm
                          plan={editingPlan || plan}
                          onSave={handleSavePlan}
                          onClose={() => setEditingPlan(null)}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePlan(plan.id, plan.name)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
