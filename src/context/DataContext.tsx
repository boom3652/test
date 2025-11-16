
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { generateHealthStatusAlerts } from '@/ai/flows/health-status-alerts';
import type { Farm, Production, Consumption, Health, Sale, Expense, Inventory, AdvancedStats } from '@/lib/types';
import type { ModalType } from '@/app/page';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { addDoc, collection, deleteDoc, doc, setDoc, serverTimestamp, getDocs, writeBatch, collectionGroup, query, where } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  addProduction: (data: Omit<Production, 'id' | 'userId'>) => Promise<void>;
  deleteProduction: (id: string, farmId: string) => Promise<void>;
  addConsumption: (data: Omit<Consumption, 'id' | 'userId'>) => Promise<void>;
  addHealth: (data: Omit<Health, 'id' | 'userId'>) => Promise<void>;
  deleteHealth: (id: string, farmId: string) => Promise<void>;
  addSale: (data: Omit<Sale, 'id' | 'userId'>) => Promise<void>;
  deleteSale: (id: string, farmId: string) => Promise<void>;
  addExpense: (data: Omit<Expense, 'id' | 'userId'>) => Promise<void>;
  deleteExpense: (id: string, farmId: string) => Promise<void>;
  addInventory: (data: Omit<Inventory, 'id' | 'userId'>) => Promise<void>;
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

  const [productions, setProductions] = useState<Production[]>([]);
  const [consumptions, setConsumptions] = useState<Consumption[]>([]);
  const [health, setHealth] = useState<Health[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);

  const [refreshing, setRefreshing] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const [modalType, setModalType] = useState<ModalType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  
  const farmsQuery = useMemoFirebase(() => user && firestore ? collection(firestore, 'users', user.uid, 'farms') : null, [firestore, user]);
  const { data: farms, isLoading: loadingFarms } = useCollection<Farm>(farmsQuery);

  const fetchSubcollections = useCallback(async () => {
    if (!firestore || !user || !farms || farms.length === 0) {
        if (!loadingFarms) {
            // If not loading farms and still no farms, we can stop.
            setProductions([]);
            setConsumptions([]);
            setHealth([]);
            setSales([]);
            setExpenses([]);
            setInventory([]);
            setIsDataLoading(false);
        }
        return;
    }
    setIsDataLoading(true);

    const subcollectionNames = ['production', 'consumption', 'health', 'sales', 'expenses', 'inventory'];
    const setters: { [key: string]: React.Dispatch<React.SetStateAction<any[]>> } = {
        production: setProductions,
        consumption: setConsumptions,
        health: setHealth,
        sales: setSales,
        expenses: setExpenses,
        inventory: setInventory,
    };
    
    try {
        const allData: { [key: string]: any[] } = Object.fromEntries(subcollectionNames.map(name => [name, []]));

        for (const farm of farms) {
            const farmPromises = subcollectionNames.map(async (name) => {
                const subcollectionRef = collection(firestore, 'users', user.uid, 'farms', farm.id, name);
                try {
                    const snapshot = await getDocs(subcollectionRef);
                    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    allData[name].push(...data);
                } catch (serverError: any) {
                    const permissionError = new FirestorePermissionError({
                        path: subcollectionRef.path,
                        operation: 'list',
                    });
                    errorEmitter.emit('permission-error', permissionError);
                    // We still throw to make sure the developer sees something is wrong.
                    throw serverError;
                }
            });
            await Promise.all(farmPromises);
        }
        
        // Once all data is fetched, update states
        for (const name of subcollectionNames) {
            setters[name](allData[name]);
        }

    } catch (error) {
        console.error("Failed to fetch subcollections:", error);
        toast({
            variant: "destructive",
            title: "Erreur de base de données",
            description: "La consultation des données a échoué. Vérifiez vos règles de sécurité Firestore et votre connexion.",
            duration: 9000,
        });
    } finally {
        setIsDataLoading(false);
    }
}, [firestore, user, farms, toast, loadingFarms]);

  useEffect(() => {
    fetchSubcollections();
  }, [farms, fetchSubcollections]); // Rerun when farms list changes.

  const loading = loadingFarms || isDataLoading;

  const refreshData = useCallback(() => {
    setRefreshing(true);
    fetchSubcollections().then(() => {
        setRefreshing(false);
        toast({ title: "Données synchronisées", description: "Les informations sont à jour." });
    });
  }, [fetchSubcollections, toast]);
  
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
    const newFarm = { ...data, id: farmId, userId: user.uid, createdAt: serverTimestamp() };
    const farmRef = doc(firestore, 'users', user.uid, 'farms', farmId);
    setDoc(farmRef, newFarm).catch(error => {
      const permissionError = new FirestorePermissionError({
        path: farmRef.path,
        operation: 'create',
        requestResourceData: newFarm,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
    toast({ title: `Ferme "${data.name}" ajoutée`, variant: 'default' });
  };

  const updateFarm = async (id: string, data: Partial<Farm>) => {
    if (!user || !firestore) return;
    const farmRef = doc(firestore, 'users', user.uid, 'farms', id);
    setDoc(farmRef, data, { merge: true }).catch(error => {
       const permissionError = new FirestorePermissionError({
        path: farmRef.path,
        operation: 'update',
        requestResourceData: data,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
    toast({ title: 'Ferme modifiée avec succès', variant: 'default' });
  };

  const deleteFarm = async (id: string) => {
    if (!user || !firestore) return;
    const farmRef = doc(firestore, 'users', user.uid, 'farms', id);

    const subcollections = ['production', 'sales', 'expenses', 'health', 'consumption', 'inventory'];
    const batch = writeBatch(firestore);

    for (const sub of subcollections) {
        const subcollectionRef = collection(firestore, farmRef.path, sub);
        try {
            const snapshot = await getDocs(subcollectionRef);
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
        } catch(serverError) {
            const permissionError = new FirestorePermissionError({ path: subcollectionRef.path, operation: 'list' });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError; // Stop batch commit if listing fails
        }
    }
    
    batch.delete(farmRef);

    batch.commit().catch(error => {
        // This might catch the delete error for the farmRef itself
        const permissionError = new FirestorePermissionError({ path: farmRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError);
    });
    toast({ title: 'Ferme supprimée avec succès', variant: 'default' });
  };

  const addDocToSubcollection = async (subcollection: string, data: any) => {
    if (!user || !firestore) return;
    const id = uuidv4();
    const newData = { ...data, id, userId: user.uid };
    const ref = doc(firestore, 'users', user.uid, 'farms', data.farmId, subcollection, id);
    
    setDoc(ref, newData).catch(error => {
        const permissionError = new FirestorePermissionError({
            path: ref.path,
            operation: 'create',
            requestResourceData: newData,
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const deleteDocFromSubcollection = async (subcollection: string, docId: string, farmId: string) => {
    if (!user || !firestore) return;
    const ref = doc(firestore, 'users', user.uid, 'farms', farmId, subcollection, docId);
    deleteDoc(ref).catch(error => {
        const permissionError = new FirestorePermissionError({
            path: ref.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };


  const addProduction = async (data: Omit<Production, 'id' | 'userId'>) => {
    await addDocToSubcollection('production', data);
    fetchSubcollections();
    toast({ title: 'Production enregistrée', variant: 'default' });
  };

  const deleteProduction = async (id: string, farmId: string) => {
    await deleteDocFromSubcollection('production', id, farmId);
    fetchSubcollections();
    toast({ title: 'Production supprimée', variant: 'default' });
  };
  
  const addConsumption = async (data: Omit<Consumption, 'id' | 'userId'>) => {
    await addDocToSubcollection('consumption', data);
    fetchSubcollections();
    toast({ title: 'Consommation enregistrée', variant: 'default' });
  };
  
  const addHealth = async (data: Omit<Health, 'id' | 'userId'>) => {
    if (!farms) return;
    await addDocToSubcollection('health', data);
    const farm = farms.find(f => f.id === data.farmId);
    if (farm) {
      toast({ title: `Rapport sanitaire pour ${farm.name} enregistré`, description: `${data.mortality} mort(s)`, variant: 'default' });
    }
    fetchSubcollections();
  };

  const deleteHealth = async (id: string, farmId: string) => {
    await deleteDocFromSubcollection('health', id, farmId);
    fetchSubcollections();
    toast({ title: 'Rapport sanitaire supprimé', variant: 'default' });
  };

  const addSale = async (data: Omit<Sale, 'id' | 'userId'>) => {
    await addDocToSubcollection('sales', data);
    fetchSubcollections();
    toast({ title: `Vente enregistrée: ${Number(data.amount).toLocaleString()} FCFA`, variant: 'default' });
  };

  const deleteSale = async (id: string, farmId: string) => {
    await deleteDocFromSubcollection('sales', id, farmId);
    fetchSubcollections();
    toast({ title: 'Vente supprimée', variant: 'default' });
  };

  const addExpense = async (data: Omit<Expense, 'id' | 'userId'>) => {
    await addDocToSubcollection('expenses', data);
    fetchSubcollections();
    toast({ title: 'Dépense enregistrée', variant: 'default' });
  };

  const deleteExpense = async (id: string, farmId: string) => {
    await deleteDocFromSubcollection('expenses', id, farmId);
    fetchSubcollections();
    toast({ title: 'Dépense supprimée', variant: 'default' });
  };

  const addInventory = async (data: Omit<Inventory, 'id' | 'userId'>) => {
    const dataWithTimestamp = { ...data, lastUpdate: new Date().toISOString() };
    await addDocToSubcollection('inventory', dataWithTimestamp);
    fetchSubcollections();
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
