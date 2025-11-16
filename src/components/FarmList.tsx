
"use client";

import { useData } from "@/context/DataContext";
import { Plus, Users, Calendar, Activity, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatAge } from "@/lib/utils";
import FarmDetailsSheet from "./FarmDetailsSheet";
import AddDataDialog from "./AddDataDialog";
import type { Farm } from "@/lib/types";

export default function FarmList() {
  const { farms, getLiveBirds, health, setModalType, setIsModalOpen, setSelectedFarm, setIsSheetOpen } = useData();

  const handleAddFarm = () => {
    setModalType('farm');
    setIsModalOpen(true);
  };
  
  const handleViewDetails = (farm: Farm) => {
    setSelectedFarm(farm);
    setIsSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Gestion des Fermes</h2>
          <p className="text-gray-600 mt-1">Gérez vos exploitations</p>
        </div>
        <Button onClick={handleAddFarm} className="bg-gradient-to-r from-primary to-teal-600">
          <Plus size={20} />
          Nouvelle Ferme
        </Button>
      </div>

      {farms.length === 0 ? (
        <Card className="text-center py-20 text-gray-500">
            <CardContent>
                <Users size={48} className="mx-auto mb-3 opacity-50" />
                <p className="font-medium text-lg">Aucune ferme enregistrée</p>
                <p className="text-sm mt-1">Commencez par en ajouter une pour démarrer le suivi.</p>
            </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {farms.map(farm => {
            const liveBirds = getLiveBirds(farm.id);
            const totalDeaths = health.filter(h => h.farmId === farm.id).reduce((sum, h) => sum + Number(h.mortality || 0), 0);
            const rate = farm.capacity > 0 ? (totalDeaths / Number(farm.capacity)) * 100 : 0;
            const status = rate > 10 ? 'critical' : rate > 5 ? 'warning' : 'good';
            
            const statusStyles = {
              good: { bg: 'bg-green-500', text: 'Excellent', border: 'border-green-100', cardBg: 'bg-green-50' },
              warning: { bg: 'bg-yellow-500', text: 'Attention', border: 'border-yellow-100', cardBg: 'bg-yellow-50' },
              critical: { bg: 'bg-red-500', text: 'Critique', border: 'border-red-100', cardBg: 'bg-red-50' },
            };

            return (
              <Card key={farm.id} className="overflow-hidden hover:shadow-xl transition-all flex flex-col">
                <div className={`h-2 ${statusStyles[status].bg}`}></div>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-2xl">{farm.name}</CardTitle>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${statusStyles[status].cardBg.replace('bg-','bg-') .replace('-50','-100')} text-${statusStyles[status].bg.replace('bg-','').replace('-500','-700')}`}>
                      {statusStyles[status].text}
                    </span>
                  </div>
                  <p className="text-gray-600">{farm.location}</p>
                </CardHeader>
                <CardContent className="flex-grow">
                  {farm.arrivalDate && (
                    <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      <Calendar size={16} />
                      Âge: {formatAge(farm.arrivalDate)}
                    </div>
                  )}
                  <div className={`grid grid-cols-2 gap-4 mt-2`}>
                      <div className={`p-4 rounded-lg ${statusStyles[status].cardBg} border ${statusStyles[status].border}`}>
                          <p className="text-sm font-medium text-gray-600">Vivants</p>
                          <p className="text-3xl font-bold text-gray-800">{liveBirds.toLocaleString()}</p>
                      </div>
                      <div className={`p-4 rounded-lg ${statusStyles[status].cardBg} border ${statusStyles[status].border}`}>
                          <p className="text-sm font-medium text-gray-600">Mortalité</p>
                          <p className={`text-3xl font-bold text-gray-800`}>{rate.toFixed(1)}%</p>
                      </div>
                  </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleViewDetails(farm)} className="w-full">
                      Voir détails
                    </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
      <AddDataDialog />
      <FarmDetailsSheet />
    </div>
  );
}
