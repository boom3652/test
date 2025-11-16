
"use client";

import { useData } from "@/context/DataContext";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import AddDataDialog from "../AddDataDialog";
import { cn } from "@/lib/utils";

export default function HealthTable() {
  const { health, farms, setModalType, setIsModalOpen, deleteHealth } = useData();

  const statusStyles = {
    normal: "bg-green-100 text-green-800",
    alert: "bg-yellow-100 text-yellow-800",
    critical: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Suivi Sanitaire</h2>
        <Button onClick={() => { setModalType('health'); setIsModalOpen(true); }} className="bg-gradient-to-r from-red-600 to-rose-600">
          <Plus size={20} />
          Nouveau Rapport
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ferme</TableHead>
                <TableHead className="text-center">Morts</TableHead>
                <TableHead>Maladie</TableHead>
                <TableHead className="text-center">Statut</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {health.slice().reverse().map((h) => {
                const farm = farms.find(f => f.id === h.farmId);
                return (
                  <TableRow key={h.id}>
                    <TableCell className="font-medium">{new Date(h.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell><Badge variant="secondary">{farm?.name || 'N/A'}</Badge></TableCell>
                    <TableCell className="text-center font-bold text-red-600 text-2xl">{h.mortality || 0}</TableCell>
                    <TableCell>{h.disease || '-'}</TableCell>
                    <TableCell className="text-center">
                      <Badge className={cn("capitalize", statusStyles[h.status])}>{h.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{h.notes || '-'}</TableCell>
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
                            <AlertDialogDescription>Cette action est irréversible et supprimera ce rapport sanitaire.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteHealth(h.id, h.farmId)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
           {health.length === 0 && <p className="text-center text-gray-500 py-8">Aucun rapport sanitaire enregistré.</p>}
        </CardContent>
      </Card>
      <AddDataDialog />
    </div>
  );
}

    