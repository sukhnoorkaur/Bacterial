import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { BacterialGrowthSimulator } from '../services/mockData';
import { Play, Pause, RotateCcw } from 'lucide-react';

const ParameterControls = ({ 
  parameters, 
  onParameterChange, 
  onSimulate, 
  onPause, 
  onReset,
  isSimulating,
  onLoadPreset
}) => {
  const presets = BacterialGrowthSimulator.getPresets();

  const handleSliderChange = (param, value) => {
    onParameterChange(param, value[0]);
  };

  const handleInputChange = (param, value) => {
    const numValue = parseInt(value) || 0;
    onParameterChange(param, numValue);
  };

  const handlePresetLoad = (presetId) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      onLoadPreset(preset);
    }
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-bold">Simulation Parameters</CardTitle>
          <div className="flex gap-2">
            <Button
              onClick={isSimulating ? onPause : onSimulate}
              className="bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              {isSimulating ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {isSimulating ? 'Pause' : 'Start'}
            </Button>
            <Button variant="outline" onClick={onReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Preset Selection */}
        <div className="space-y-2">
          <Label htmlFor="preset">Load Preset</Label>
          <Select onValueChange={handlePresetLoad}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a preset..." />
            </SelectTrigger>
            <SelectContent>
              {presets.map(preset => (
                <SelectItem key={preset.id} value={preset.id}>
                  {preset.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Initial Population */}
        <div className="space-y-3">
          <Label htmlFor="initialPopulation">Initial Population</Label>
          <div className="flex items-center space-x-4">
            <Input
              id="initialPopulation"
              type="number"
              value={parameters.initialPopulation}
              onChange={(e) => handleInputChange('initialPopulation', e.target.value)}
              className="w-32"
              min="1"
              max="100000"
            />
            <span className="text-sm text-muted-foreground">bacteria</span>
          </div>
        </div>

        {/* Nutrient Level */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label htmlFor="nutrientLevel">Nutrient Level</Label>
            <span className="text-sm font-medium">{parameters.nutrientLevel}%</span>
          </div>
          <Slider
            id="nutrientLevel"
            min={0}
            max={100}
            step={1}
            value={[parameters.nutrientLevel]}
            onValueChange={(value) => handleSliderChange('nutrientLevel', value)}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Low (0%)</span>
            <span>High (100%)</span>
          </div>
        </div>

        {/* Temperature */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label htmlFor="temperature">Temperature</Label>
            <span className="text-sm font-medium">{parameters.temperature}°C</span>
          </div>
          <Slider
            id="temperature"
            min={0}
            max={50}
            step={0.5}
            value={[parameters.temperature]}
            onValueChange={(value) => handleSliderChange('temperature', value)}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Freezing (0°C)</span>
            <span>Optimal (37°C)</span>
            <span>Hot (50°C)</span>
          </div>
        </div>

        {/* Antibiotics */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label htmlFor="antibiotics">Antibiotic Concentration</Label>
            <span className="text-sm font-medium">{parameters.antibiotics}%</span>
          </div>
          <Slider
            id="antibiotics"
            min={0}
            max={100}
            step={1}
            value={[parameters.antibiotics]}
            onValueChange={(value) => handleSliderChange('antibiotics', value)}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>None (0%)</span>
            <span>High (100%)</span>
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-3">
          <Label htmlFor="duration">Simulation Duration</Label>
          <div className="flex items-center space-x-4">
            <Input
              id="duration"
              type="number"
              value={parameters.duration}
              onChange={(e) => handleInputChange('duration', e.target.value)}
              className="w-32"
              min="1"
              max="168"
            />
            <span className="text-sm text-muted-foreground">hours</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ParameterControls;