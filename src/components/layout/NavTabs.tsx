"use client";

import { Home, Package, DollarSign, TrendingDown, Activity, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Tab } from "@/app/page";

interface NavTabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const tabs: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: 'dashboard', icon: Home, label: 'Tableau de Bord' },
  { id: 'farms', icon: Users, label: 'Fermes' },
  { id: 'production', icon: Package, label: 'Production' },
  { id: 'sales', icon: DollarSign, label: 'Ventes' },
  { id: 'expenses', icon: TrendingDown, label: 'Dépenses' },
  { id: 'health', icon: Activity, label: 'Santé' }
];

export default function NavTabs({ activeTab, setActiveTab }: NavTabsProps) {
  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-2 overflow-x-auto py-3">
          {tabs.map(tab => (
            <Button
              key={tab.id}
              variant="ghost"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-xl whitespace-nowrap font-semibold transition-all h-auto",
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              <tab.icon size={20} />
              {tab.label}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
