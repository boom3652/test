
"use client";

import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect } from "react";

const formSchemas = {
  farm: z.object({
    name: z.string().min(1, "Nom requis"),
    location: z.string().min(1, "Localisation requise"),
    capacity: z.coerce.number().min(1, "Capacité invalide"),
    arrivalDate: z.string().min(1, "Date requise"),
  }),
  production: z.object({
    farmId: z.string().min(1, "Ferme requise"),
    date: z.string().optional(),
    quantity: z.coerce.number().min(1, "Quantité requise"),
    notes: z.string().optional(),
  }),
  sale: z.object({
    farmId: z.string().min(1, "Ferme requise"),
    date: z.string().optional(),
    quantity: z.coerce.number().min(1, "Quantité requise"),
    amount: z.coerce.number().min(1, "Montant requis"),
    client: z.string().optional(),
  }),
  expense: z.object({
    farmId: z.string().min(1, "Ferme requise"),
    date: z.string().optional(),
    category: z.enum(['feed', 'medicine', 'salary', 'maintenance', 'other']),
    amount: z.coerce.number().min(1, "Montant requis"),
    description: z.string().min(1, "Description requise"),
  }),
  health: z.object({
    farmId: z.string().min(1, "Ferme requise"),
    date: z.string().optional(),
    mortality: z.coerce.number().min(0, "Mortalité ne peut être négative"),
    disease: z.string().optional(),
    status: z.enum(['normal', 'alert', 'critical']),
    notes: z.string().optional(),
  }),
  // Other schemas can be added here
};

const defaultFormValues = {
    farm: { name: '', location: '', capacity: 0, arrivalDate: '' },
    production: { farmId: '', date: new Date().toISOString().split('T')[0], quantity: 0, notes: '' },
    sale: { farmId: '', date: new Date().toISOString().split('T')[0], quantity: 0, amount: 0, client: '' },
    expense: { farmId: '', date: new Date().toISOString().split('T')[0], category: 'other', amount: 0, description: '' },
    health: { farmId: '', date: new Date().toISOString().split('T')[0], mortality: 0, status: 'normal', disease: '', notes: '' },
};

const titles = {
  farm: 'Nouvelle Ferme',
  production: 'Enregistrer Production',
  consumption: 'Consommation Journalière',
  health: 'Rapport Sanitaire',
  sale: 'Nouvelle Vente',
  expense: 'Enregistrer Dépense',
  inventory: 'Ajouter Stock'
};

export default function AddDataDialog() {
  const { isModalOpen, setIsModalOpen, modalType, addFarm, addProduction, addSale, addExpense, addHealth, farms, editingFarm, updateFarm, setEditingFarm } = useData();
  
  const currentSchema = modalType ? formSchemas[modalType as keyof typeof formSchemas] : z.object({});
  const form = useForm({
    resolver: zodResolver(currentSchema),
  });

  useEffect(() => {
    if(isModalOpen && modalType) {
        if (editingFarm && modalType === 'farm') {
            form.reset(editingFarm);
        } else {
            const defaultValues = defaultFormValues[modalType as keyof typeof defaultFormValues];
            const farmId = farms.length > 0 ? farms[0].id : '';
            form.reset({...defaultValues, farmId});
        }
    }
  }, [isModalOpen, modalType, editingFarm, form, farms]);


  const onSubmit = (values: any) => {
    const dataWithDate = {
        ...values,
        date: values.date || new Date().toISOString().split('T')[0],
    };

    if (modalType === 'farm') {
        if(editingFarm) {
            updateFarm(editingFarm.id, values);
        } else {
            addFarm(values);
        }
    }
    if (modalType === 'production') addProduction(dataWithDate);
    if (modalType === 'sale') addSale(dataWithDate);
    if (modalType === 'expense') addExpense(dataWithDate);
    if (modalType === 'health') addHealth(dataWithDate);
    
    handleClose();
  };

  const handleClose = () => {
    form.reset();
    setEditingFarm(null);
    setIsModalOpen(false);
  };
  
  if (!modalType) return null;

  return (
    <Dialog open={isModalOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingFarm ? `Modifier la ferme ${editingFarm.name}`: titles[modalType]}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-1 pr-4">
            
            {/* FARM FORM */}
            {modalType === 'farm' && (
              <>
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Nom de la ferme *</FormLabel><FormControl><Input placeholder="Ex: Ferme Abengourou" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem><FormLabel>Localisation *</FormLabel><FormControl><Input placeholder="Ex: Abengourou" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="capacity" render={({ field }) => (
                  <FormItem><FormLabel>Nombre de poussins *</FormLabel><FormControl><Input type="number" placeholder="Ex: 10000" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="arrivalDate" render={({ field }) => (
                  <FormItem><FormLabel>Date d'arrivée *</FormLabel><FormControl><Input type="date" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                )} />
              </>
            )}

            {/* SHARED FARM SELECT */}
            {['production', 'sale', 'expense', 'health'].includes(modalType) && (
              <FormField control={form.control} name="farmId" render={({ field }) => (
                <FormItem><FormLabel>Ferme *</FormLabel><Select onValueChange={field.onChange} value={String(field.value || '')}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner une ferme" /></SelectTrigger></FormControl><SelectContent>{farms.map(f => (<SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>
              )} />
            )}

            {/* PRODUCTION FORM */}
            {modalType === 'production' && (
                <>
                    <FormField control={form.control} name="date" render={({ field }) => (
                      <FormItem><FormLabel>Date *</FormLabel><FormControl><Input type="date" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="quantity" render={({ field }) => (<FormItem><FormLabel>Nombre d'oeufs *</FormLabel><FormControl><Input type="number" placeholder="Ex: 8500" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Observations</FormLabel><FormControl><Textarea placeholder="Remarques..." {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                </>
            )}

            {/* SALE FORM */}
            {modalType === 'sale' && (
                <>
                    <FormField control={form.control} name="quantity" render={({ field }) => (<FormItem><FormLabel>Quantité *</FormLabel><FormControl><Input type="number" placeholder="Ex: 5000" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Montant (FCFA) *</FormLabel><FormControl><Input type="number" placeholder="Ex: 750000" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="client" render={({ field }) => (<FormItem><FormLabel>Client</FormLabel><FormControl><Input placeholder="Nom du client" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                </>
            )}

            {/* EXPENSE FORM */}
            {modalType === 'expense' && (
                <>
                    <FormField control={form.control} name="category" render={({ field }) => (<FormItem><FormLabel>Catégorie *</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger></FormControl><SelectContent><SelectItem value="feed">Aliments</SelectItem><SelectItem value="medicine">Médicaments</SelectItem><SelectItem value="salary">Salaires</SelectItem><SelectItem value="maintenance">Entretien</SelectItem><SelectItem value="other">Autre</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Montant (FCFA) *</FormLabel><FormControl><Input type="number" placeholder="Ex: 450000" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description *</FormLabel><FormControl><Textarea placeholder="Détails..." {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                </>
            )}

            {/* HEALTH FORM */}
            {modalType === 'health' && (
                 <>
                    <FormField control={form.control} name="mortality" render={({ field }) => (<FormItem><FormLabel>Nombre de morts *</FormLabel><FormControl><Input type="number" placeholder="Ex: 25" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Statut *</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger></FormControl><SelectContent><SelectItem value="normal">Normal</SelectItem><SelectItem value="alert">Alerte</SelectItem><SelectItem value="critical">Critique</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="disease" render={({ field }) => (<FormItem><FormLabel>Maladie (si connue)</FormLabel><FormControl><Input placeholder="Ex: Newcastle" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Observations</FormLabel><FormControl><Textarea placeholder="Symptômes, actions prises..." {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>)} />
                </>
            )}

            <DialogFooter className="pt-4">
              <DialogClose asChild><Button type="button" variant="secondary">Annuler</Button></DialogClose>
              <Button type="submit">{editingFarm ? 'Modifier' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
