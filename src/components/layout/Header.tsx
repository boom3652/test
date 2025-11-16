
"use client";

import { useData } from "@/context/DataContext";
import { RefreshCw, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function Header() {
  const { refreshing, refreshData } = useData();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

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
          <div className="flex items-center gap-4">
            <Button
              onClick={refreshData}
              disabled={refreshing}
              variant="outline"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin mr-2" : "mr-2"}
              />
              {refreshing ? "Actualisation..." : "Actualiser"}
            </Button>
             <Button
              onClick={handleSignOut}
              variant="destructive"
              className="bg-red-500 hover:bg-red-600"
            >
              <LogOut size={18} className="mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
