export interface Farm {
  id: number;
  name: string;
  location: string;
  capacity: number;
  arrivalDate: string;
  createdAt: string;
}

export interface Production {
  id: number;
  farmId: number;
  date: string;
  quantity: number;
  notes?: string;
}

export interface Consumption {
  id: number;
  farmId: number;
  date: string;
  feed: number;
  water: number;
}

export interface Health {
  id: number;
  farmId: number;
  date: string;
  mortality: number;
  disease?: string;
  status: 'normal' | 'alert' | 'critical';
  notes?: string;
}

export interface Sale {
  id: number;
  farmId: number;
  date: string;
  quantity: number;
  amount: number;
  client?: string;
}

export interface Expense {
  id: number;
  farmId: number;
  date: string;
  category: 'feed' | 'medicine' | 'salary' | 'maintenance' | 'other';
  amount: number;
  description: string;
}

export interface Inventory {
  id: number;
  farmId: number;
  type: 'feed' | 'medicine';
  quantity: number;
  alertThreshold?: number;
  lastUpdate: string;
}

export interface AdvancedStats {
  todayEggs: number;
  weekEggs: number;
  monthRevenue: number;
  monthCosts: number;
  profit: number;
  todayDeaths: number;
  totalBirds: number;
  liveBirds: number;
  totalDeaths: number;
  activeFarms: number;
  layingRate: string;
  pricePerEgg: string;
  costPerEgg: string;
  profitMargin: string;
  mortalityRate: string;
  feedPerBird: string;
  monthEggsSold: number;
}
