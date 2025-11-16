
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { DataProvider } from "@/context/DataContext";
import Header from "@/components/layout/Header";
import NavTabs from "@/components/layout/NavTabs";
import Dashboard from "@/components/Dashboard";
import FarmList from "@/components/FarmList";
import ProductionTable from "@/components/data-tables/ProductionTable";
import SalesTable from "@/components/data-tables/SalesTable";
import ExpensesTable from "@/components/data-tables/ExpensesTable";
import HealthTable from "@/components/data-tables/HealthTable";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider, useUser } from "@/firebase";
import Loading from "./loading";

export type Tab = "dashboard" | "farms" | "production" | "sales" | "expenses" | "health";
export type ModalType = "farm" | "production" | "consumption" | "health" | "sale" | "expense" | "inventory";

const MainPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <Loading />;
  }


  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "farms":
        return <FarmList />;
      case "production":
        return <ProductionTable />;
      case "sales":
        return <SalesTable />;
      case "expenses":
        return <ExpensesTable />;
      case "health":
        return <HealthTable />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <DataProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Header />
        <NavTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </main>
      </div>
    </DataProvider>
  );
};

export default function Home() {
  return (
    <FirebaseClientProvider>
      <MainPage />
    </FirebaseClientProvider>
  );
}
