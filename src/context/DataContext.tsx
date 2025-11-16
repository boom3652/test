
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { generateHealthStatusAlerts } from '@/ai/flows/health-status-alerts';
import type { Farm, Production, Consumption, Health, Sale, Expense, Inventory, AdvancedStats } from '@/lib/types';
import type { ModalType } from '@/app/page';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { addDoc, collection, deleteDoc, doc, setDoc, serverTimestamp, getDocs, writeBatch } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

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
  addFarm: (data: Omit<Farm, 'id' | 'userId'>) => Promise<void>;
  updateFarm: (id: string, data: Partial<Farm>) => Promise<void>;
  deleteFarm: (id: string) => Promise<void>;
  addProduction: (data: Omit<Production, 'id'>) => Promise<void>;
  deleteProduction: (id: string) => Promise<void>;
  addConsumption: (data: Omit<Consumption, 'id'>) => Promise<void>;
  addHealth: (data: Omit<Health, 'id'>) => Promise<void>;
  deleteHealth: (id: string) => Promise<void>;
  addSale: (data: Omit<Sale, 'id'>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;
  addExpense: (data: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addInventory: (data: Omit<Inventory, 'id'>) => Promise<void>;
  refreshData: () => void;
  getLiveBirds: (farmId: string) => number;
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
  const { firestore } = useFirebase();
  const { user } = useUser();

  const [refreshing, setRefreshing] = useState(false);

  const [modalType, setModalType] = useState<ModalType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  
  // Firestore data
  const farmsQuery = useMemoFirebase(() => user && firestore ? collection(firestore, 'users', user.uid, 'farms') : null, [firestore, user]);
  const { data: farms, isLoading: loadingFarms } = useCollection<Farm>(farmsQuery);

  const productionsQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'production') : null, [firestore, user, selectedFarm]);
  const { data: productions } = useCollection<Production>(productionsQuery);

  const consumptionsQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'consumption') : null, [firestore, user, selectedFarm]);
  const { data: consumptions } = useCollection<Consumption>(consumptionsQuery);
  
  const healthQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'health') : null, [firestore, user, selectedFarm]);
  const { data: health } = useCollection<Health>(healthQuery);
  
  const salesQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'sales') : null, [firestore, user, selectedFarm]);
  const { data: sales } = useCollection<Sale>(salesQuery);
  
  const expensesQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'expenses') : null, [firestore, user, selectedFarm]);
  const { data: expenses } = useCollection<Expense>(expensesQuery);
  
  const inventoryQuery = useMemoFirebase(() => user && firestore && selectedFarm ? collection(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'inventory') : null, [firestore, user, selectedFarm]);
  const { data: inventory } = useCollection<Inventory>(inventoryQuery);

  const loading = loadingFarms;

  const refreshData = useCallback(() => {
    setRefreshing(true);
    // Data is real-time, so we just give feedback
    setTimeout(() => {
      setRefreshing(false);
      toast({ title: "Données synchronisées", description: "Les informations sont à jour." });
    }, 500);
  }, [toast]);
  
  const getLiveBirds = useCallback((farmId: string) => {
    if (!farms || !health) return 0;
    const farm = farms.find(f => f.id === farmId);
    if (!farm) return 0;
    const totalDeaths = health
      .filter(h => h.farmId === farmId)
      .reduce((sum, h) => sum + Number(h.mortality || 0), 0);
    return Number(farm.capacity || 0) - totalDeaths;
  }, [farms, health]);

  const stats = useMemo<AdvancedStats | null>(() => {
    if (loading || !farms || !productions || !sales || !expenses || !health || !consumptions) return null;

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


  const addFarm = async (data: Omit<Farm, 'id' | 'userId'>) => {
    if (!user || !firestore) return;
    const farmId = uuidv4();
    const newFarm = { ...data, id: farmId, userId: user.uid };
    const farmRef = doc(firestore, 'users', user.uid, 'farms', farmId);
    setDoc(farmRef, newFarm).catch(e => console.error(e));
    toast({ title: `Ferme "${data.name}" ajoutée`, variant: 'default' });
  };

  const updateFarm = async (id: string, data: Partial<Farm>) => {
    if (!user || !firestore) return;
    const farmRef = doc(firestore, 'users', user.uid, 'farms', id);
    setDoc(farmRef, data, { merge: true }).catch(e => console.error(e));
    toast({ title: 'Ferme modifiée avec succès', variant: 'default' });
  };

  const deleteFarm = async (id: string) => {
    if (!user || !firestore) return;
    const farmRef = doc(firestore, 'users', user.uid, 'farms', id);

    // This is a simplified deletion. In a real app, you might want to use a Cloud Function
    // to recursively delete all subcollections for better performance and reliability.
    const subcollections = ['production', 'sales', 'expenses', 'health', 'consumption', 'inventory'];
    const batch = writeBatch(firestore);

    for (const sub of subcollections) {
        const subcollectionRef = collection(firestore, farmRef.path, sub);
        const snapshot = await getDocs(subcollectionRef);
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
    }
    
    batch.delete(farmRef);

    batch.commit().catch(e => console.error(e));
    toast({ title: 'Ferme supprimée avec succès', variant: 'default' });
  };

  const addProduction = async (data: Omit<Production, 'id'>) => {
    if (!user || !firestore) return;
    const id = uuidv4();
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'production');
    addDoc(ref, {...data, id}).catch(e => console.error(e));
    toast({ title: 'Production enregistrée', variant: 'default' });
  };

  const deleteProduction = async (id: string) => {
    if (!user || !firestore || !selectedFarm) return;
    const ref = doc(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'production', id);
    deleteDoc(ref).catch(e => console.error(e));
    toast({ title: 'Production supprimée', variant: 'default' });
  };
  
  const addConsumption = async (data: Omit<Consumption, 'id'>) => {
     if (!user || !firestore) return;
    const id = uuidv4();
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'consumption');
    addDoc(ref, {...data, id}).catch(e => console.error(e));
    toast({ title: 'Consommation enregistrée', variant: 'default' });
  };
  
  const addHealth = async (data: Omit<Health, 'id'>) => {
    if (!user || !firestore || !farms) return;
    const id = uuidv4();
    const newHealth = { ...data, id };
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'health');
    addDoc(ref, newHealth).catch(e => console.error(e));
    
    const farm = farms.find(f => f.id === data.farmId);
    if (farm) {
      toast({ title: `Rapport sanitaire pour ${farm.name} enregistré`, description: `${data.mortality} mort(s)`, variant: 'default' });
      // The AI logic can be triggered here if needed
    }
  };

  const deleteHealth = async (id: string) => {
    if (!user || !firestore || !selectedFarm) return;
    const ref = doc(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'health', id);
    deleteDoc(ref).catch(e => console.error(e));
    toast({ title: 'Rapport sanitaire supprimé', variant: 'default' });
  };

  const addSale = async (data: Omit<Sale, 'id'>) => {
    if (!user || !firestore) return;
    const id = uuidv4();
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'sales');
    addDoc(ref, {...data, id}).catch(e => console.error(e));
    toast({ title: `Vente enregistrée: ${Number(data.amount).toLocaleString()} FCFA`, variant: 'default' });
  };

  const deleteSale = async (id: string) => {
    if (!user || !firestore || !selectedFarm) return;
    const ref = doc(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'sales', id);
    deleteDoc(ref).catch(e => console.error(e));
    toast({ title: 'Vente supprimée', variant: 'default' });
  };

  const addExpense = async (data: Omit<Expense, 'id'>) => {
    if (!user || !firestore) return;
    const id = uuidv4();
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'expenses');
    addDoc(ref, {...data, id}).catch(e => console.error(e));
    toast({ title: 'Dépense enregistrée', variant: 'default' });
  };

  const deleteExpense = async (id: string) => {
    if (!user || !firestore || !selectedFarm) return;
    const ref = doc(firestore, 'users', user.uid, 'farms', selectedFarm.id, 'expenses', id);
    deleteDoc(ref).catch(e => console.error(e));
    toast({ title: 'Dépense supprimée', variant: 'default' });
  };

  const addInventory = async (data: Omit<Inventory, 'id'>) => {
    if (!user || !firestore) return;
    const id = uuidv4();
    const newInv = { ...data, id, lastUpdate: new Date().toISOString() };
    const ref = collection(firestore, 'users', user.uid, 'farms', data.farmId, 'inventory');
    addDoc(ref, newInv).catch(e => console.error(e));
    toast({ title: 'Stock ajouté', variant: 'default' });
  };

  const value: DataContextProps = {
    farms: farms || [], 
    productions: productions || [], 
    consumptions: consumptions || [], 
    health: health || [], 
    sales: sales || [], 
    expenses: expenses || [], 
    inventory: inventory || [],
    stats, loading, refreshing,
    addFarm, updateFarm, deleteFarm,
    addProduction, deleteProduction,
    addConsumption, addHealth, deleteHealth,
    addSale, deleteSale,
    addExpense, deleteExpense,
    addInventory,
    refreshData,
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
