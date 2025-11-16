
"use client";

import { useData } from "@/context/DataContext";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import AddDataDialog from "../AddDataDialog";


export default function ProductionTable() {
  const { productions, farms, setModalType, setIsModalOpen, deleteProduction } = useData();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Production d'Œufs</h2>
        <Button onClick={() => { setModalType('production'); setIsModalOpen(true); }} className="bg-gradient-to-r from-primary to-teal-600">
          <Plus size={20} />
          Nouvelle Production
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ferme</TableHead>
                <TableHead className="text-right">Quantité</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productions.slice().reverse().map((prod) => {
                const farm = farms.find(f => f.id === prod.farmId);
                return (
                  <TableRow key={prod.id}>
                    <TableCell className="font-medium">{new Date(prod.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell><Badge variant="secondary">{farm?.name || 'N/A'}</Badge></TableCell>
                    <TableCell className="text-right font-bold text-primary text-lg">{Number(prod.quantity).toLocaleString()}</TableCell>
                    <TableCell className="text-sm text-gray-600">{prod.notes || '-'}</TableCell>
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
                            <AlertDialogDescription>
                              Cette action est irréversible et supprimera définitivement cet enregistrement de production.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteProduction(prod.id, prod.farmId)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
           {productions.length === 0 && <p className="text-center text-gray-500 py-8">Aucune production enregistrée.</p>}
        </CardContent>
      </Card>
      <AddDataDialog />
    </div>
  );
}

    