import React, { useState, useEffect, useRef } from 'react';
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ParameterControls from './components/ParameterControls';
import GrowthChart from './components/GrowthChart';
import SimulationHistory from './components/SimulationHistory';
import { BacterialGrowthSimulator, mockHistory } from './services/mockData';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';
import { 
  Microscope, 
  FlaskConical, 
  Save, 
  Plus, 
  Play, 
  Pause,
  BarChart3,
  History,
  Settings
} from 'lucide-react';

const BacterialGrowthApp = () => {
  const { toast } = useToast();

  // Simulation parameters
  const [parameters, setParameters] = useState({
    initialPopulation: 1000,
    nutrientLevel: 80,
    temperature: 37,
    antibiotics: 0,
    duration: 24
  });

  // Simulation state
  const [currentSimulation, setCurrentSimulation] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const simulationRef = useRef(null);

  // Multiple simulations for comparison
  const [comparisons, setComparisons] = useState([]);
  const [activeTab, setActiveTab] = useState('current');

  // History
  const [history, setHistory] = useState(mockHistory);

  // Save dialog
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [simulationName, setSimulationName] = useState('');

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

  const handleParameterChange = (param, value) => {
    setParameters(prev => ({ ...prev, [param]: value }));
  };

  const startSimulation = () => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    setSimulationProgress(0);
    setCurrentSimulation([]);

    const data = BacterialGrowthSimulator.calculateGrowth(parameters);
    let currentIndex = 0;

    simulationRef.current = setInterval(() => {
      if (currentIndex >= data.length) {
        setIsSimulating(false);
        clearInterval(simulationRef.current);
        toast({
          title: "Simulation Complete",
          description: `Final population: ${BacterialGrowthSimulator.formatNumber(data[data.length - 1].population)}`,
        });
        return;
      }

      setCurrentSimulation(prev => [...prev, data[currentIndex]]);
      setSimulationProgress((currentIndex / data.length) * 100);
      currentIndex++;
    }, 50);
  };

  const pauseSimulation = () => {
    setIsSimulating(false);
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
    }
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    setCurrentSimulation([]);
    setSimulationProgress(0);
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
    }
  };

  const saveSimulation = () => {
    if (!simulationName.trim() || currentSimulation.length === 0) {
      toast({
        title: "Error",
        description: "Please enter a name and complete a simulation first.",
        variant: "destructive"
      });
      return;
    }

    const newSimulation = {
      id: BacterialGrowthSimulator.generateId(),
      name: simulationName.trim(),
      timestamp: new Date().toISOString(),
      parameters: { ...parameters },
      maxPopulation: Math.max(...currentSimulation.map(d => d.population)),
      finalPopulation: currentSimulation[currentSimulation.length - 1].population
    };

    setHistory(prev => [newSimulation, ...prev]);
    setSaveDialogOpen(false);
    setSimulationName('');
    
    toast({
      title: "Simulation Saved",
      description: `"${newSimulation.name}" has been saved to history.`,
    });
  };

  const loadPreset = (preset) => {
    setParameters({
      initialPopulation: preset.initialPopulation,
      nutrientLevel: preset.nutrientLevel,
      temperature: preset.temperature,
      antibiotics: preset.antibiotics,
      duration: preset.duration
    });
    
    toast({
      title: "Preset Loaded",
      description: `"${preset.name}" parameters have been applied.`,
    });
  };

  const loadFromHistory = (simulation) => {
    setParameters(simulation.parameters);
    toast({
      title: "Simulation Loaded",
      description: `"${simulation.name}" parameters have been loaded.`,
    });
  };

  const deleteFromHistory = (id) => {
    setHistory(prev => prev.filter(s => s.id !== id));
    toast({
      title: "Simulation Deleted",
      description: "Simulation has been removed from history.",
    });
  };

  const addComparison = () => {
    if (currentSimulation.length === 0) {
      toast({
        title: "Error",
        description: "Complete a simulation first before adding to comparison.",
        variant: "destructive"
      });
      return;
    }

    const newComparison = {
      id: BacterialGrowthSimulator.generateId(),
      name: `Simulation ${comparisons.length + 1}`,
      data: [...currentSimulation],
      parameters: { ...parameters },
      color: colors[comparisons.length % colors.length]
    };

    setComparisons(prev => [...prev, newComparison]);
    toast({
      title: "Added to Comparison",
      description: "Current simulation added to comparison view.",
    });
  };

  const removeComparison = (id) => {
    setComparisons(prev => prev.filter(c => c.id !== id));
  };

  const exportSimulationData = (simulation) => {
    // Generate mock data for export
    const data = BacterialGrowthSimulator.calculateGrowth(simulation.parameters);
    const csvContent = [
      'Time (hours),Population,Growth Rate,Carrying Capacity',
      ...data.map(d => `${d.time},${d.population},${d.growthRate},${d.carryingCapacity}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bacterial-growth-${simulation.name.replace(/\s+/g, '-').toLowerCase()}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Export Successful",
      description: "Simulation data has been exported.",
    });
  };

  useEffect(() => {
    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full mr-4">
              <Microscope className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                Bacterial Growth Simulator
              </h1>
              <p className="text-lg text-gray-600 mt-2">
                Model bacterial population dynamics with environmental factors
              </p>
            </div>
          </div>
          
          {/* Progress bar */}
          {isSimulating && (
            <div className="max-w-md mx-auto">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${simulationProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Simulation Progress: {simulationProgress.toFixed(1)}%
              </p>
            </div>
          )}
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
            <TabsTrigger value="current" className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4" />
              Current
            </TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Compare
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel - Controls */}
              <div className="lg:col-span-1">
                <ParameterControls
                  parameters={parameters}
                  onParameterChange={handleParameterChange}
                  onSimulate={startSimulation}
                  onPause={pauseSimulation}
                  onReset={resetSimulation}
                  isSimulating={isSimulating}
                  onLoadPreset={loadPreset}
                />

                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full" disabled={currentSimulation.length === 0}>
                        <Save className="w-4 h-4 mr-2" />
                        Save Simulation
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Save Simulation</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          placeholder="Enter simulation name..."
                          value={simulationName}
                          onChange={(e) => setSimulationName(e.target.value)}
                        />
                        <Button onClick={saveSimulation} className="w-full">
                          Save
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={addComparison}
                    disabled={currentSimulation.length === 0}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Comparison
                  </Button>
                </div>
              </div>

              {/* Right Panel - Chart */}
              <div className="lg:col-span-2">
                <GrowthChart
                  data={currentSimulation}
                  title="Current Simulation"
                  color="#3b82f6"
                  isRealTime={isSimulating}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Simulation Comparison</h2>
              <Button onClick={addComparison} disabled={currentSimulation.length === 0}>
                <Plus className="w-4 h-4 mr-2" />
                Add Current
              </Button>
            </div>

            {comparisons.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No simulations to compare</p>
                <p>Run a simulation and add it to comparison to get started</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Comparison Legend */}
                <div className="flex flex-wrap gap-3">
                  {comparisons.map((comp, index) => (
                    <div key={comp.id} className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: comp.color }}
                      />
                      <span className="text-sm font-medium">{comp.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeComparison(comp.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Comparison Chart */}
                <ComparisonChart comparisons={comparisons} />
              </div>
            )}
          </TabsContent>

          <TabsContent value="history">
            <SimulationHistory
              history={history}
              onLoadSimulation={loadFromHistory}
              onDeleteSimulation={deleteFromHistory}
              onExportSimulation={exportSimulationData}
            />
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </div>
  );
};

// Comparison Chart Component
const ComparisonChart = ({ comparisons }) => {
  const canvasRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current?.parentElement) {
        const parent = canvasRef.current.parentElement;
        setDimensions({
          width: parent.clientWidth - 32,
          height: 500
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!comparisons.length || !dimensions.width) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    
    const margin = { top: 20, right: 30, bottom: 60, left: 80 };
    const chartWidth = dimensions.width - margin.left - margin.right;
    const chartHeight = dimensions.height - margin.top - margin.bottom;
    
    // Find global bounds
    const allData = comparisons.flatMap(c => c.data);
    const maxTime = Math.max(...allData.map(d => d.time));
    const maxPopulation = Math.max(...allData.map(d => d.population));
    const minPopulation = Math.min(...allData.map(d => d.population));
    
    const scaleX = (time) => margin.left + (time / maxTime) * chartWidth;
    const scaleY = (pop) => margin.top + chartHeight - ((pop - minPopulation) / (maxPopulation - minPopulation)) * chartHeight;
    
    // Draw grid and axes (same as GrowthChart)
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const x = margin.left + (i / 10) * chartWidth;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + chartHeight);
      ctx.stroke();
      
      const y = margin.top + (i / 10) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + chartWidth, y);
      ctx.stroke();
    }
    
    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top + chartHeight);
    ctx.lineTo(margin.left + chartWidth, margin.top + chartHeight);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + chartHeight);
    ctx.stroke();
    
    // Draw labels
    ctx.fillStyle = '#374151';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    
    for (let i = 0; i <= 5; i++) {
      const time = (maxTime / 5) * i;
      const x = scaleX(time);
      ctx.fillText(`${time.toFixed(1)}h`, x, margin.top + chartHeight + 20);
    }
    
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const pop = minPopulation + ((maxPopulation - minPopulation) / 5) * i;
      const y = scaleY(pop);
      const label = pop >= 1000000 ? `${(pop / 1000000).toFixed(1)}M` :
                   pop >= 1000 ? `${(pop / 1000).toFixed(1)}K` : pop.toFixed(0);
      ctx.fillText(label, margin.left - 10, y + 4);
    }
    
    // Draw data lines
    comparisons.forEach((comparison) => {
      const data = comparison.data;
      if (data.length < 2) return;
      
      ctx.strokeStyle = comparison.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      ctx.beginPath();
      ctx.moveTo(scaleX(data[0].time), scaleY(data[0].population));
      
      for (let i = 1; i < data.length; i++) {
        ctx.lineTo(scaleX(data[i].time), scaleY(data[i].population));
      }
      
      ctx.stroke();
    });
    
  }, [comparisons, dimensions]);

  return (
    <div className="border rounded-lg p-4 bg-white">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="border rounded-md"
      />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BacterialGrowthApp />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;