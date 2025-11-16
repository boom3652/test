
export interface Farm {
  id: string;
  name: string;
  location: string;
  capacity: number;
  arrivalDate: string;
  userId: string;
}

export interface Production {
  id: string;
  farmId: string;
  date: string;
  quantity: number;
  notes?: string;
  userId: string;
}

export interface Consumption {
  id: string;
  farmId: string;
  date: string;
  feed: number;
  water: number;
  userId: string;
}

export interface Health {
  id:string;
  farmId: string;
  date: string;
  mortality: number;
  disease?: string;
  status: 'normal' | 'alert' | 'critical';
  notes?: string;
  userId: string;
}

export interface Sale {
  id: string;
  farmId: string;
  date: string;
  quantity: number;
  amount: number;
  client?: string;
  userId: string;
}

export interface Expense {
  id: string;
  farmId: string;
  date: string;
  category: 'feed' | 'medicine' | 'salary' | 'maintenance' | 'other';
  amount: number;
  description: string;
  userId: string;
}

export interface Inventory {
  id: string;
  farmId: string;
  type: 'feed' | 'medicine';
  quantity: number;
  alertThreshold?: number;
  lastUpdate: string;
  userId: string;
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

    