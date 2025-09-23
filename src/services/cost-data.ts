
'use server';

export interface CostSettings {
    basePrice: number;
    promo: {
        price: number;
        startDate: string | null;
        endDate: string | null;
    };
}

// In-memory store for cost settings. In a real app, this would be a database.
let costSettings: CostSettings = {
    basePrice: 249.1,
    promo: {
        price: 124.55,
        startDate: null,
        endDate: null,
    }
};

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getCostSettings(): Promise<CostSettings> {
    await mockDelay(100);
    return Promise.resolve(costSettings);
}

export async function updateCostSettings(newSettings: Partial<CostSettings>): Promise<CostSettings> {
    await mockDelay(200);
    costSettings = { ...costSettings, ...newSettings };
    return Promise.resolve(costSettings);
}
