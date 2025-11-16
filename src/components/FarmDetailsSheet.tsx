
"use client";

import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { X, Edit2, Trash2, Calendar, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { formatAge } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function FarmDetailsSheet() {
  const { selectedFarm, setSelectedFarm, isSheetOpen, setIsSheetOpen, getLiveBirds, productions, sales, expenses, health, setEditingFarm, setIsModalOpen, setModalType, deleteFarm } = useData();

  const handleClose = () => {
    setIsSheetOpen(false);
    setSelectedFarm(null);
  }

  const handleEdit = () => {
    if(!selectedFarm) return;
    setEditingFarm(selectedFarm);
    setModalType('farm');
    setIsModalOpen(true);
  }

  if (!selectedFarm) return null;

  const farmProds = productions.filter(p => p.farmId === selectedFarm.id);
  const farmSales = sales.filter(s => s.farmId === selectedFarm.id);
  const farmExpenses = expenses.filter(e => e.farmId === selectedFarm.id);
  const farmHealth = health.filter(h => h.farmId === selectedFarm.id);

  const totalEggs = farmProds.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
  const totalRevenue = farmSales.reduce((sum, s) => sum + Number(s.amount || 0), 0);
  const totalCosts = farmExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const profit = totalRevenue - totalCosts;

  return (
    <Sheet open={isSheetOpen} onOpenChange={handleClose}>
      <SheetContent className="w-full sm:max-w-2xl p-0">
        <SheetHeader className="p-6 bg-gradient-to-r from-primary to-teal-600 text-primary-foreground">
          <SheetTitle className="text-2xl text-white">{selectedFarm.name}</SheetTitle>
          <SheetDescription className="text-emerald-100">{selectedFarm.location}</SheetDescription>
        </SheetHeader>
        <div className="p-6 space-y-6 overflow-y-auto h-[calc(100vh-160px)]">
            <Card>
                <CardHeader>
                    <CardTitle>Statistiques Clés</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                        <p className="text-sm font-medium text-gray-500">Vivants</p>
                        <p className="text-3xl font-bold">{getLiveBirds(selectedFarm.id)}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-medium text-gray-500">Capacité</p>
                        <p className="text-3xl font-bold">{selectedFarm.capacity}</p>
                    </div>
                     <div className="text-center">
                        <p className="text-sm font-medium text-gray-500">Âge</p>
                        <p className="text-3xl font-bold">{formatAge(selectedFarm.arrivalDate)}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-medium text-gray-500">Œufs Totals</p>
                        <p className="text-3xl font-bold">{totalEggs.toLocaleString()}</p>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Données Financières</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2 mb-1"><TrendingUp size={16} className="text-green-600" /><p className="text-sm font-semibold text-green-800">Revenus</p></div>
                        <p className="text-2xl font-bold text-green-700">{(totalRevenue / 1000).toFixed(1)}K</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex items-center gap-2 mb-1"><TrendingDown size={16} className="text-red-600" /><p className="text-sm font-semibold text-red-800">Dépenses</p></div>
                        <p className="text-2xl font-bold text-red-700">{(totalCosts / 1000).toFixed(1)}K</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="flex items-center gap-2 mb-1"><DollarSign size={16} className="text-purple-600" /><p className="text-sm font-semibold text-purple-800">Bénéfice</p></div>
                        <p className={`text-2xl font-bold ${profit >= 0 ? 'text-purple-700' : 'text-red-700'}`}>{(profit / 1000).toFixed(1)}K</p>
                    </div>
                </CardContent>
            </Card>
            
            {/* Placeholder for more charts and details */}
            <Card>
              <CardHeader><CardTitle>Historique de Santé</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {farmHealth.slice(-5).reverse().map(h => (
                    <li key={h.id} className="flex justify-between text-sm p-2 rounded bg-gray-50">
                      <span>{new Date(h.date).toLocaleDateString('fr-FR')}</span>
                      <span>{h.mortality} mort(s)</span>
                      <span className="capitalize">{h.status}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

        </div>
        <SheetFooter className="p-6 bg-gray-50 border-t flex gap-2">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive"><Trash2 size={18} />Supprimer</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer la ferme "{selectedFarm.name}"?</AlertDialogTitle>
                        <AlertDialogDescription>
                            ATTENTION: Cette action est irréversible. Toutes les données associées (productions, ventes, dépenses, santé) seront définitivement supprimées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => { deleteFarm(selectedFarm.id); handleClose(); }} className="bg-destructive hover:bg-destructive/90">Confirmer la suppression</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Button onClick={handleEdit}><Edit2 size={18} /> Modifier</Button>
            <Button variant="outline" onClick={handleClose} className="ml-auto">Fermer</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
