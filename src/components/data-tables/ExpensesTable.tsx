
"use client";

import { useData } from "@/context/DataContext";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import AddDataDialog from "../AddDataDialog";

const categoryLabels = {
  feed: 'Aliments',
  medicine: 'Médicaments',
  salary: 'Salaires',
  maintenance: 'Entretien',
  other: 'Autre'
};

export default function ExpensesTable() {
  const { expenses, farms, setModalType, setIsModalOpen, deleteExpense } = useData();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Dépenses</h2>
        <Button onClick={() => { setModalType('expense'); setIsModalOpen(true); }} className="bg-gradient-to-r from-red-500 to-orange-500">
          <Plus size={20} />
          Nouvelle Dépense
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ferme</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Montant (FCFA)</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.slice().reverse().map((exp) => {
                const farm = farms.find(f => f.id === exp.farmId);
                return (
                  <TableRow key={exp.id}>
                    <TableCell className="font-medium">{new Date(exp.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell><Badge variant="secondary">{farm?.name || 'N/A'}</Badge></TableCell>
                    <TableCell>{categoryLabels[exp.category]}</TableCell>
                    <TableCell className="text-sm text-gray-600">{exp.description}</TableCell>
                    <TableCell className="text-right font-bold text-destructive text-lg">{Number(exp.amount).toLocaleString()}</TableCell>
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
                            <AlertDialogDescription>Cette action est irréversible et supprimera cette dépense.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteExpense(exp.id, exp.farmId)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {expenses.length === 0 && <p className="text-center text-gray-500 py-8">Aucune dépense enregistrée.</p>}
        </CardContent>
      </Card>
      <AddDataDialog />
    </div>
  );
}

    