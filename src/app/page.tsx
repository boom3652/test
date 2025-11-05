"use client";

import React, { useState } from "react";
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

export type Tab = "dashboard" | "farms" | "production" | "sales" | "expenses" | "health";
export type ModalType = "farm" | "production" | "consumption" | "health" | "sale" | "expense" | "inventory";

const MainPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />
      <NavTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default function Home() {
  return (
    <DataProvider>
      <MainPage />
    </DataProvider>
  );
}
