
"use client";

import { useData } from "@/context/DataContext";
import KpiCard from "@/components/KpiCard";
import PerformanceChart from "@/components/charts/PerformanceChart";
import {
  Package, Percent, TrendingUp, Target, TrendingDown,
  AlertTriangle, Home, Download, Activity, Users, AlertCircle, CheckCircle, Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Farm } from "@/lib/types";
import { formatAge } from "@/lib/utils";
import { Badge } from "./ui/badge";

const FarmOverviewCard = ({ farm }: { farm: Farm }) => {
    const { getLiveBirds, health, productions, setSelectedFarm, setIsSheetOpen } = useData();

    const liveBirds = getLiveBirds(farm.id);
    const totalDeaths = health.filter(h => h.farmId == farm.id).reduce((sum, h) => sum + Number(h.mortality || 0), 0);
    const mortalityRate = farm.capacity > 0 ? (totalDeaths / Number(farm.capacity)) * 100 : 0;
    
    const status = mortalityRate > 10 ? 'critical' : mortalityRate > 5 ? 'warning' : 'good';
    const statusColors = {
        good: 'border-green-500 bg-green-50',
        warning: 'border-yellow-500 bg-yellow-50',
        critical: 'border-red-500 bg-red-50'
    };

    const today = new Date().toISOString().split('T')[0];
    const farmProds = productions.filter(p => p.farmId == farm.id);
    const todayProds = farmProds.filter(p => p.date === today);
    const todayEggs = todayProds.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
    const layingRate = farm.capacity > 0 ? ((todayEggs / farm.capacity) * 100).toFixed(1) : "0.0";

    const handleViewDetails = () => {
        setSelectedFarm(farm);
        setIsSheetOpen(true);
    };

    return (
        <Card
            className={`shadow-md hover:shadow-xl transition-all cursor-pointer border-l-8 ${statusColors[status]}`}
            onClick={handleViewDetails}
        >
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="text-2xl font-bold text-gray-900">{farm.name}</CardTitle>
                        <p className="text-gray-600 font-medium">{farm.location}</p>
                    </div>
                     <Badge variant={status === 'critical' ? 'destructive' : status === 'warning' ? 'secondary' : 'default'}
                        className={
                            status === 'critical' ? 'bg-red-100 text-red-800' :
                            status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                        }
                     >
                        {status === 'critical' ? 'Critique' : status === 'warning' ? 'Attention' : 'Bon état'}
                     </Badge>
                </div>
                 {farm.arrivalDate && (
                    <div className="mt-2 text-sm text-purple-800 font-semibold">Âge: {formatAge(farm.arrivalDate)}</div>
                 )}
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                        <p className="text-xs font-semibold text-gray-600">VIVANTS</p>
                        <p className="text-2xl font-bold text-emerald-600">{liveBirds.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs font-semibold text-gray-600">TAUX DE PONTE</p>
                        <p className="text-2xl font-bold text-blue-600">{layingRate}%</p>
                    </div>
                     <div>
                        <p className="text-xs font-semibold text-gray-600">ŒUFS (AUJ.)</p>
                        <p className="text-2xl font-bold text-amber-600">{todayEggs.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs font-semibold text-gray-600">MORTALITÉ</p>
                        <p className="text-2xl font-bold text-red-600">{mortalityRate.toFixed(1)}%</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};


const Alerts = () => {
    const { farms, health, inventory } = useData();

    const criticalFarms = farms.filter(farm => {
        const totalDeaths = health.filter(h => h.farmId == farm.id).reduce((sum, h) => sum + Number(h.mortality || 0), 0);
        return farm.capacity > 0 && (totalDeaths / Number(farm.capacity)) * 100 > 10;
    });

    const lowStockItems = inventory.filter(item => {
        return item.alertThreshold && Number(item.quantity) <= Number(item.alertThreshold);
    });

    if (criticalFarms.length === 0 && lowStockItems.length === 0) return null;

    return (
        <div className="space-y-3">
            {criticalFarms.map(farm => {
                 const totalDeaths = health.filter(h => h.farmId == farm.id).reduce((sum, h) => sum + Number(h.mortality || 0), 0);
                 const rate = farm.capacity > 0 ? ((totalDeaths / Number(farm.capacity)) * 100).toFixed(1) : "0.0";
                return (
                    <Card key={farm.id} className="bg-red-50 border-l-4 border-red-500">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                            <div className="bg-red-500 text-white rounded-full p-3">
                                <AlertTriangle size={24} />
                            </div>
                            <div>
                                <CardTitle className="text-red-900 text-lg">Alerte Mortalité Critique</CardTitle>
                                <p className="text-sm text-red-800 font-medium">
                                    <strong>{farm.name}</strong>: {rate}% de mortalité
                                </p>
                            </div>
                        </CardHeader>
                    </Card>
                )
            })}
             {lowStockItems.map(item => {
                const farm = farms.find(f => f.id === item.farmId);
                return (
                    <Card key={item.id} className="bg-yellow-50 border-l-4 border-yellow-500">
                         <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                             <div className="bg-yellow-500 text-white rounded-full p-3">
                                <Package size={24} />
                             </div>
                             <div>
                                <CardTitle className="text-yellow-900 text-lg">Stock Faible</CardTitle>
                                <p className="text-sm text-yellow-800 font-medium">
                                    <strong>{farm?.name || 'N/A'}</strong>: Stock de {item.type === 'feed' ? 'aliments' : 'médicaments'} faible ({item.quantity} kg/unités)
                                </p>
                             </div>
                         </CardHeader>
                    </Card>
                )
            })}
        </div>
    )
}

export default function Dashboard() {
    const { stats, loading, farms } = useData();

    if (loading) {
        return <div className="text-center py-20"><Activity className="mx-auto h-12 w-12 animate-spin text-primary" /><p className="mt-4 text-gray-600">Chargement des données du tableau de bord...</p></div>;
    }

    if (!stats) {
        return (
            <div className="text-center py-20 text-gray-400 bg-white rounded-lg shadow-sm">
                <Info size={48} className="mx-auto mb-3 opacity-50" />
                <p className="font-medium">Données insuffisantes</p>
                <p className="text-sm mt-1">Commencez par ajouter une ferme et des données de production.</p>
            </div>
        );
    }

    const exportToCSV = () => {
        // Dummy function for now
        console.log("Exporting to CSV...");
    };

    return (
        <div className="space-y-6">
            <Alerts />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard title="Œufs produits" value={stats.todayEggs.toLocaleString()} subtitle="Aujourd'hui" icon={Package} color="emerald" />
                <KpiCard title="Taux de ponte" value={`${stats.layingRate}%`} subtitle="Aujourd'hui" icon={Percent} color="blue" />
                <KpiCard title="Revenus" value={`${(stats.monthRevenue / 1000000).toFixed(1)}M`} subtitle="Ce mois (FCFA)" icon={TrendingUp} color="amber" />
                <KpiCard title="Rentabilité" value={`${stats.profitMargin}%`} subtitle="Marge nette" icon={Target} color="purple" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card><CardContent className="p-4"><p className="text-sm text-gray-600 mb-1">Prix moyen / œuf</p><p className="text-2xl font-bold text-gray-900">{stats.pricePerEgg} F</p></CardContent></Card>
                <Card><CardContent className="p-4"><p className="text-sm text-gray-600 mb-1">Coût / œuf</p><p className="text-2xl font-bold text-gray-900">{stats.costPerEgg} F</p></CardContent></Card>
                <Card><CardContent className="p-4"><p className="text-sm text-gray-600 mb-1">Aliment / oiseau / jour</p><p className="text-2xl font-bold text-gray-900">{stats.feedPerBird} g</p></CardContent></Card>
                <Card><CardContent className="p-4"><p className="text-sm text-gray-600 mb-1">Taux mortalité global</p><p className="text-2xl font-bold text-gray-900">{stats.mortalityRate}%</p></CardContent></Card>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Performance des 30 derniers jours</CardTitle>
                        <Button onClick={exportToCSV}><Download size={18} /> Export CSV</Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <PerformanceChart />
                </CardContent>
            </Card>

            <div className="space-y-6">
                 <h3 className="font-bold text-2xl text-gray-800">Vue d'ensemble des fermes</h3>
                {farms.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow-sm">
                        <Users size={48} className="mx-auto mb-3 opacity-50" />
                        <p className="font-medium">Aucune ferme enregistrée</p>
                        <p className="text-sm mt-1">Commencez par ajouter une ferme</p>
                    </div>
                ) : (
                    farms.map(farm => <FarmOverviewCard key={farm.id} farm={farm} />)
                )}
            </div>
        </div>
    );
}

    
    