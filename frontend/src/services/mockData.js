// Mock data service for bacterial growth simulation
export class BacterialGrowthSimulator {
  static calculateGrowth(params, timePoints = 100) {
    const { initialPopulation, nutrientLevel, temperature, antibiotics, duration } = params;
    
    // Calculate carrying capacity based on nutrient level (0-100%)
    const baseCarryingCapacity = 1000000; // 1 million bacteria
    const K = baseCarryingCapacity * (nutrientLevel / 100);
    
    // Calculate growth rate based on temperature
    // Optimal temperature is 37°C, rate decreases as it moves away
    const optimalTemp = 37;
    const tempDifference = Math.abs(temperature - optimalTemp);
    const baseGrowthRate = 0.5;
    const r = baseGrowthRate * Math.exp(-0.05 * tempDifference) * (1 - antibiotics / 200);
    
    const data = [];
    const timeStep = duration / timePoints;
    
    for (let i = 0; i <= timePoints; i++) {
      const t = i * timeStep;
      
      // Logistic growth equation: P(t) = K / (1 + ((K - P0) / P0) * e^(-rt))
      const denominator = 1 + ((K - initialPopulation) / initialPopulation) * Math.exp(-r * t);
      let population = K / denominator;
      
      // Add some realistic noise
      population += (Math.random() - 0.5) * population * 0.02;
      
      // Ensure population doesn't go negative
      population = Math.max(0, population);
      
      data.push({
        time: t,
        population: Math.round(population),
        growthRate: r,
        carryingCapacity: K
      });
    }
    
    return data;
  }
  
  static getPresets() {
    return [
      {
        id: 'optimal',
        name: 'Optimal Conditions',
        initialPopulation: 1000,
        nutrientLevel: 90,
        temperature: 37,
        antibiotics: 0,
        duration: 24
      },
      {
        id: 'low_nutrients',
        name: 'Low Nutrients',
        initialPopulation: 1000,
        nutrientLevel: 30,
        temperature: 37,
        antibiotics: 0,
        duration: 24
      },
      {
        id: 'cold_environment',
        name: 'Cold Environment',
        initialPopulation: 1000,
        nutrientLevel: 80,
        temperature: 15,
        antibiotics: 0,
        duration: 24
      },
      {
        id: 'with_antibiotics',
        name: 'With Antibiotics',
        initialPopulation: 1000,
        nutrientLevel: 80,
        temperature: 37,
        antibiotics: 60,
        duration: 24
      }
    ];
  }
  
  static generateId() {
    return Math.random().toString(36).substr(2, 9);
  }
  
  static formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }
}

// Mock simulation history
export const mockHistory = [
  {
    id: '1',
    name: 'Optimal Growth Test',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    parameters: {
      initialPopulation: 1000,
      nutrientLevel: 90,
      temperature: 37,
      antibiotics: 0,
      duration: 24
    },
    maxPopulation: 890000,
    finalPopulation: 890000
  },
  {
    id: '2',
    name: 'Antibiotic Resistance Study',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    parameters: {
      initialPopulation: 1000,
      nutrientLevel: 80,
      temperature: 37,
      antibiotics: 40,
      duration: 24
    },
    maxPopulation: 320000,
    finalPopulation: 280000
  }
];