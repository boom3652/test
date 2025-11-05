"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { useToast } from "@/hooks/use-toast";
import { generateHealthStatusAlerts } from '@/ai/flows/health-status-alerts';
import type { Farm, Production, Consumption, Health, Sale, Expense, Inventory, AdvancedStats } from '@/lib/types';
import type { ModalType } from '@/app/page';

interface DataContextProps {
  farms: Farm[];
  productions: Production[];
  consumptions: Consumption[];
  health: Health[];
  sales: Sale[];
  expenses: Expense[];
  inventory: Inventory[];
  stats: AdvancedStats | null;
  loading: boolean;
  refreshing: boolean;
  lastUpdate: Date;
  addFarm: (data: Omit<Farm, 'id' | 'createdAt'>) => Promise<void>;
  updateFarm: (id: number, data: Partial<Farm>) => Promise<void>;
  deleteFarm: (id: number) => Promise<void>;
  addProduction: (data: Omit<Production, 'id'>) => Promise<void>;
  deleteProduction: (id: number) => Promise<void>;
  addConsumption: (data: Omit<Consumption, 'id'>) => Promise<void>;
  addHealth: (data: Omit<Health, 'id'>) => Promise<void>;
  deleteHealth: (id: number) => Promise<void>;
  addSale: (data: Omit<Sale, 'id'>) => Promise<void>;
  deleteSale: (id: number) => Promise<void>;
  addExpense: (data: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  addInventory: (data: Omit<Inventory, 'id'>) => Promise<void>;
  refreshData: () => void;
  getLiveBirds: (farmId: number) => number;
  modalType: ModalType | null;
  setModalType: (type: ModalType | null) => void;
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  editingFarm: Farm | null;
  setEditingFarm: (farm: Farm | null) => void;
  selectedFarm: Farm | null;
  setSelectedFarm: (farm: Farm | null) => void;
  isSheetOpen: boolean;
  setIsSheetOpen: (isOpen: boolean) => void;
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const [farms, setFarms] = useLocalStorage<Farm[]>('farms', []);
  const [productions, setProductions] = useLocalStorage<Production[]>('productions', []);
  const [consumptions, setConsumptions] = useLocalStorage<Consumption[]>('consumptions', []);
  const [health, setHealth] = useLocalStorage<Health[]>('health', []);
  const [sales, setSales] = useLocalStorage<Sale[]>('sales', []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [inventory, setInventory] = useLocalStorage<Inventory[]>('inventory', []);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const [modalType, setModalType] = useState<ModalType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    // Initial load simulation
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const refreshData = useCallback(() => {
    setRefreshing(true);
    // useLocalStorage hook re-reads from localStorage on component mount,
    // so we just need to trigger a re-render or simulate a data fetch.
    // For this app, data is always "fresh" from localStorage.
    setTimeout(() => {
      setLastUpdate(new Date());
      setRefreshing(false);
      toast({ title: "Données actualisées", description: "Les informations ont été mises à jour." });
    }, 500);
  }, [toast]);
  
  const getLiveBirds = useCallback((farmId: number) => {
    const farm = farms.find(f => f.id === farmId);
    if (!farm) return 0;
    const totalDeaths = health
      .filter(h => h.farmId == farmId)
      .reduce((sum, h) => sum + Number(h.mortality || 0), 0);
    return Number(farm.capacity || 0) - totalDeaths;
  }, [farms, health]);

  const stats = useMemo<AdvancedStats | null>(() => {
    if (loading) return null;

    const today = new Date().toISOString().split('T')[0];
    
    let totalLiveBirds = 0;
    farms.forEach(farm => {
        totalLiveBirds += getLiveBirds(farm.id);
    });

    const todayProds = productions.filter(p => p.date === today);
    const todayEggs = todayProds.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
    
    const now = new Date();
    const monthSales = sales.filter(s => {
      const saleDate = new Date(s.date);
      return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
    });
    const monthRevenue = monthSales.reduce((sum, s) => sum + Number(s.amount || 0), 0);
    const monthEggsSold = monthSales.reduce((sum, s) => sum + Number(s.quantity || 0), 0);

    const monthExpenses = expenses.filter(e => {
      const expDate = new Date(e.date);
      return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
    });
    const monthCosts = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const todayHealth = health.filter(h => h.date === today);
    const todayDeaths = todayHealth.reduce((sum, h) => sum + Number(h.mortality || 0), 0);

    const totalBirds = farms.reduce((sum, f) => sum + Number(f.capacity || 0), 0);
    const totalDeaths = health.reduce((sum, h) => sum + Number(h.mortality || 0), 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekProds = productions.filter(p => new Date(p.date) >= weekAgo);
    const weekEggs = weekProds.reduce((sum, p) => sum + Number(p.quantity || 0), 0);

    const layingRate = totalLiveBirds > 0 ? ((todayEggs / totalLiveBirds) * 100).toFixed(1) : "0.0";
    const pricePerEgg = monthEggsSold > 0 ? (monthRevenue / monthEggsSold).toFixed(0) : "0";
    const costPerEgg = weekEggs > 0 ? ((monthCosts/30*7) / weekEggs).toFixed(0) : "0";
    const profitMargin = monthRevenue > 0 ? (((monthRevenue - monthCosts) / monthRevenue) * 100).toFixed(1) : "0.0";
    const mortalityRate = totalBirds > 0 ? ((totalDeaths / totalBirds) * 100).toFixed(2) : "0.00";

    const weekCons = consumptions.filter(c => new Date(c.date) >= weekAgo);
    const weekFeed = weekCons.reduce((sum, c) => sum + Number(c.feed || 0), 0);
    const feedPerBird = totalLiveBirds > 0 ? ((weekFeed * 1000) / (totalLiveBirds * 7)).toFixed(1) : "0.0";

    return {
      todayEggs, weekEggs, monthRevenue, monthCosts, profit: monthRevenue - monthCosts,
      todayDeaths, totalBirds, liveBirds: totalLiveBirds, totalDeaths, activeFarms: farms.length,
      layingRate, pricePerEgg, costPerEgg, profitMargin, mortalityRate, feedPerBird: feedPerBird, monthEggsSold
    };
  }, [loading, farms, productions, sales, expenses, health, consumptions, getLiveBirds]);


  const addFarm = async (data: Omit<Farm, 'id'|'createdAt'>) => {
    const newFarm = { id: Date.now(), createdAt: new Date().toISOString(), ...data };
    setFarms([...farms, newFarm]);
    toast({ title: `Ferme "${data.name}" ajoutée`, variant: 'default' });
  };

  const updateFarm = async (id: number, data: Partial<Farm>) => {
    setFarms(farms.map(f => f.id === id ? { ...f, ...data } : f));
    toast({ title: 'Ferme modifiée avec succès', variant: 'default' });
  };

  const deleteFarm = async (id: number) => {
    setProductions(productions.filter(p => p.farmId != id));
    setSales(sales.filter(s => s.farmId != id));
    setExpenses(expenses.filter(e => e.farmId != id));
    setHealth(health.filter(h => h.farmId != id));
    setFarms(farms.filter(f => f.id !== id));
    toast({ title: 'Ferme supprimée avec succès', variant: 'default' });
  };

  const addProduction = async (data: Omit<Production, 'id'>) => {
    const newProd = { id: Date.now(), ...data };
    setProductions([...productions, newProd]);
    toast({ title: 'Production enregistrée', variant: 'default' });
  };

  const deleteProduction = async (id: number) => {
    setProductions(productions.filter(p => p.id !== id));
    toast({ title: 'Production supprimée', variant: 'default' });
  };
  
  const addConsumption = async (data: Omit<Consumption, 'id'>) => {
    const newCons = { id: Date.now(), ...data };
    setConsumptions([...consumptions, newCons]);
    
    const stockItem = inventory.find(i => i.farmId == data.farmId && i.type === 'feed');
    if (stockItem) {
      setInventory(inventory.map(i => 
        i.id === stockItem.id 
          ? { ...i, quantity: Number(i.quantity) - Number(data.feed || 0) }
          : i
      ));
    }
    toast({ title: 'Consommation enregistrée', variant: 'default' });
  };
  
  const addHealth = async (data: Omit<Health, 'id'>) => {
    const newHealth = { id: Date.now(), ...data };
    const updatedHealth = [...health, newHealth];
    setHealth(updatedHealth);
    
    const farm = farms.find(f => f.id == data.farmId);
    if (farm) {
      toast({ title: `Rapport sanitaire pour ${farm.name} enregistré`, description: `${data.mortality} mort(s)`, variant: 'default' });

      const farmHealthLogs = updatedHealth.filter(h => h.farmId === data.farmId).slice(-30);
      if (farmHealthLogs.length > 0) {
        try {
          const result = await generateHealthStatusAlerts({
            farmId: String(data.farmId),
            healthLogs: JSON.stringify(farmHealthLogs),
          });
          if (result.isAlert) {
            toast({
              variant: 'destructive',
              title: `🚨 Alerte Sanitaire - ${farm.name}`,
              description: result.alertMessage,
              duration: 9000,
            });
          }
        } catch (e) {
          console.error("AI Alert Generation Failed:", e);
        }
      }
    }
  };

  const deleteHealth = async (id: number) => {
    setHealth(health.filter(h => h.id !== id));
    toast({ title: 'Rapport sanitaire supprimé', variant: 'default' });
  };

  const addSale = async (data: Omit<Sale, 'id'>) => {
    const newSale = { id: Date.now(), ...data };
    setSales([...sales, newSale]);
    toast({ title: `Vente enregistrée: ${Number(data.amount).toLocaleString()} FCFA`, variant: 'default' });
  };

  const deleteSale = async (id: number) => {
    setSales(sales.filter(s => s.id !== id));
    toast({ title: 'Vente supprimée', variant: 'default' });
  };

  const addExpense = async (data: Omit<Expense, 'id'>) => {
    const newExpense = { id: Date.now(), ...data };
    setExpenses([...expenses, newExpense]);
    toast({ title: 'Dépense enregistrée', variant: 'default' });
  };

  const deleteExpense = async (id: number) => {
    setExpenses(expenses.filter(e => e.id !== id));
    toast({ title: 'Dépense supprimée', variant: 'default' });
  };

  const addInventory = async (data: Omit<Inventory, 'id'>) => {
    const newInv = { id: Date.now(), ...data, lastUpdate: new Date().toISOString() };
    setInventory([...inventory, newInv]);
    toast({ title: 'Stock ajouté', variant: 'default' });
  };

  const value: DataContextProps = {
    farms, productions, consumptions, health, sales, expenses, inventory,
    stats, loading, refreshing, lastUpdate, refreshData,
    addFarm, updateFarm, deleteFarm,
    addProduction, deleteProduction,
    addConsumption, addHealth, deleteHealth,
    addSale, deleteSale,
    addExpense, deleteExpense,
    addInventory,
    getLiveBirds,
    modalType, setModalType,
    isModalOpen, setIsModalOpen,
    editingFarm, setEditingFarm,
    selectedFarm, setSelectedFarm,
    isSheetOpen, setIsSheetOpen,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
