"use client";

import { useData } from "@/context/DataContext";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const { refreshing, refreshData } = useData();

  return (
    <header className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-2xl p-3 shadow-lg">
              <div className="text-3xl" role="img" aria-label="chicken icon">🐔</div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white font-headline">
                Chicken Ledger
              </h1>
              <p className="text-emerald-100 text-sm mt-1">
                Système professionnel multi-fermes
              </p>
            </div>
          </div>
          <Button
            onClick={refreshData}
            disabled={refreshing}
            className="px-6 py-3 bg-white text-emerald-600 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 hover:bg-white/90"
            size="lg"
          >
            <RefreshCw
              size={20}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Actualisation..." : "Actualiser"}
          </Button>
        </div>
      </div>
    </header>
  );
}
