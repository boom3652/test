
"use client";

import { useData } from "@/context/DataContext";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import AddDataDialog from "../AddDataDialog";

export default function SalesTable() {
  const { sales, farms, setModalType, setIsModalOpen, deleteSale } = useData();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Ventes</h2>
        <Button onClick={() => { setModalType('sale'); setIsModalOpen(true); }} className="bg-gradient-to-r from-accent to-orange-500 text-accent-foreground">
          <Plus size={20} />
          Nouvelle Vente
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ferme</TableHead>
                <TableHead>Client</TableHead>
                <TableHead className="text-right">Quantité</TableHead>
                <TableHead className="text-right">Montant (FCFA)</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.slice().reverse().map((sale) => {
                const farm = farms.find(f => f.id === sale.farmId);
                return (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{new Date(sale.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell><Badge variant="secondary">{farm?.name || 'N/A'}</Badge></TableCell>
                    <TableCell>{sale.client || '-'}</TableCell>
                    <TableCell className="text-right">{Number(sale.quantity).toLocaleString()}</TableCell>
                    <TableCell className="text-right font-bold text-primary text-lg">{Number(sale.amount).toLocaleString()}</TableCell>
                    <TableCell className="text-center">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 size={18} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
                            <AlertDialogDescription>Cette action est irréversible et supprimera cette vente.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteSale(sale.id, sale.farmId)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {sales.length === 0 && <p className="text-center text-gray-500 py-8">Aucune vente enregistrée.</p>}
        </CardContent>
      </Card>
      <AddDataDialog />
    </div>
  );
}

    