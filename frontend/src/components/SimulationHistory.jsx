import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Trash2, Eye, Download, Calendar } from 'lucide-react';
import { BacterialGrowthSimulator } from '../services/mockData';

const SimulationHistory = ({ history, onLoadSimulation, onDeleteSimulation, onExportSimulation }) => {
  const [selectedSimulation, setSelectedSimulation] = useState(null);

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getConditionColor = (parameters) => {
    if (parameters.antibiotics > 50) return 'destructive';
    if (parameters.temperature < 20 || parameters.temperature > 45) return 'secondary';
    if (parameters.nutrientLevel < 40) return 'outline';
    return 'default';
  };

  const getConditionLabel = (parameters) => {
    if (parameters.antibiotics > 50) return 'High Antibiotics';
    if (parameters.temperature < 20) return 'Cold';
    if (parameters.temperature > 45) return 'Hot';
    if (parameters.nutrientLevel < 40) return 'Low Nutrients';
    return 'Optimal';
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center">
          <Calendar className="w-5 h-5 mr-2" />
          Simulation History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No simulations yet</p>
              <p className="text-sm">Run your first simulation to see it here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((simulation) => (
                <div
                  key={simulation.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{simulation.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(simulation.timestamp)}
                      </p>
                    </div>
                    <Badge variant={getConditionColor(simulation.parameters)} className="text-xs">
                      {getConditionLabel(simulation.parameters)}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                    <div>
                      <span className="text-muted-foreground">Max Population:</span>
                      <p className="font-medium">
                        {BacterialGrowthSimulator.formatNumber(simulation.maxPopulation)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Final Population:</span>
                      <p className="font-medium">
                        {BacterialGrowthSimulator.formatNumber(simulation.finalPopulation)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onLoadSimulation(simulation)}
                      className="text-xs"
                    >
                      Load
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-xs">
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>{simulation.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold mb-2">Parameters</h4>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              <div>Initial Pop: {simulation.parameters.initialPopulation.toLocaleString()}</div>
                              <div>Nutrients: {simulation.parameters.nutrientLevel}%</div>
                              <div>Temperature: {simulation.parameters.temperature}°C</div>
                              <div>Antibiotics: {simulation.parameters.antibiotics}%</div>
                              <div>Duration: {simulation.parameters.duration}h</div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-semibold mb-2">Results</h4>
                            <div className="text-sm space-y-1">
                              <div>Max Population: {BacterialGrowthSimulator.formatNumber(simulation.maxPopulation)}</div>
                              <div>Final Population: {BacterialGrowthSimulator.formatNumber(simulation.finalPopulation)}</div>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportSimulation(simulation)}
                      className="text-xs"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Export
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDeleteSimulation(simulation.id)}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default SimulationHistory;