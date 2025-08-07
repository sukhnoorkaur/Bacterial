import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, Maximize2 } from 'lucide-react';

const GrowthChart = ({ data, title, color = '#3b82f6', isRealTime = false }) => {
  const canvasRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current?.parentElement) {
        const parent = canvasRef.current.parentElement;
        setDimensions({
          width: parent.clientWidth - 32, // Account for padding
          height: 400
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!data || data.length === 0 || !dimensions.width) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    
    // Set up margins
    const margin = { top: 20, right: 30, bottom: 60, left: 80 };
    const chartWidth = dimensions.width - margin.left - margin.right;
    const chartHeight = dimensions.height - margin.top - margin.bottom;
    
    // Find data bounds
    const maxTime = Math.max(...data.map(d => d.time));
    const maxPopulation = Math.max(...data.map(d => d.population));
    const minPopulation = Math.min(...data.map(d => d.population));
    
    // Scale functions
    const scaleX = (time) => margin.left + (time / maxTime) * chartWidth;
    const scaleY = (pop) => margin.top + chartHeight - ((pop - minPopulation) / (maxPopulation - minPopulation)) * chartHeight;
    
    // Draw grid
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = margin.left + (i / 10) * chartWidth;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + chartHeight);
      ctx.stroke();
    }
    
    // Horizontal grid lines
    for (let i = 0; i <= 10; i++) {
      const y = margin.top + (i / 10) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + chartWidth, y);
      ctx.stroke();
    }
    
    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top + chartHeight);
    ctx.lineTo(margin.left + chartWidth, margin.top + chartHeight);
    ctx.stroke();
    
    // Y-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + chartHeight);
    ctx.stroke();
    
    // Draw labels
    ctx.fillStyle = '#374151';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    
    // X-axis labels
    for (let i = 0; i <= 5; i++) {
      const time = (maxTime / 5) * i;
      const x = scaleX(time);
      ctx.fillText(`${time.toFixed(1)}h`, x, margin.top + chartHeight + 20);
    }
    
    // Y-axis labels
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const pop = minPopulation + ((maxPopulation - minPopulation) / 5) * i;
      const y = scaleY(pop);
      const label = pop >= 1000000 ? `${(pop / 1000000).toFixed(1)}M` :
                   pop >= 1000 ? `${(pop / 1000).toFixed(1)}K` : pop.toFixed(0);
      ctx.fillText(label, margin.left - 10, y + 4);
    }
    
    // Draw axis titles
    ctx.textAlign = 'center';
    ctx.fillText('Time (hours)', margin.left + chartWidth / 2, dimensions.height - 10);
    
    ctx.save();
    ctx.translate(15, margin.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Population (bacteria)', 0, 0);
    ctx.restore();
    
    // Draw data line
    if (data.length > 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      ctx.beginPath();
      ctx.moveTo(scaleX(data[0].time), scaleY(data[0].population));
      
      for (let i = 1; i < data.length; i++) {
        ctx.lineTo(scaleX(data[i].time), scaleY(data[i].population));
      }
      
      ctx.stroke();
      
      // Draw points
      ctx.fillStyle = color;
      for (let i = 0; i < data.length; i += Math.max(1, Math.floor(data.length / 50))) {
        const point = data[i];
        ctx.beginPath();
        ctx.arc(scaleX(point.time), scaleY(point.population), 3, 0, 2 * Math.PI);
        ctx.fill();
      }
      
      // Highlight last point if real-time
      if (isRealTime && data.length > 0) {
        const lastPoint = data[data.length - 1];
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(scaleX(lastPoint.time), scaleY(lastPoint.population), 5, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    
  }, [data, dimensions, color, isRealTime]);

  const exportChart = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `bacterial-growth-${title.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportChart}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            className="border rounded-md bg-white"
          />
          {data && data.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-muted-foreground">Current Population</p>
                <p className="font-semibold text-lg">
                  {data.length > 0 ? 
                    (data[data.length - 1].population >= 1000000 ? 
                      `${(data[data.length - 1].population / 1000000).toFixed(2)}M` :
                      data[data.length - 1].population >= 1000 ?
                      `${(data[data.length - 1].population / 1000).toFixed(1)}K` :
                      data[data.length - 1].population.toLocaleString()
                    ) : '0'
                  }
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-muted-foreground">Max Population</p>
                <p className="font-semibold text-lg">
                  {Math.max(...data.map(d => d.population)) >= 1000000 ? 
                    `${(Math.max(...data.map(d => d.population)) / 1000000).toFixed(2)}M` :
                    Math.max(...data.map(d => d.population)) >= 1000 ?
                    `${(Math.max(...data.map(d => d.population)) / 1000).toFixed(1)}K` :
                    Math.max(...data.map(d => d.population)).toLocaleString()
                  }
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-muted-foreground">Growth Rate</p>
                <p className="font-semibold text-lg">
                  {data.length > 0 ? `${(data[0].growthRate * 100).toFixed(2)}%/h` : '0%/h'}
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-muted-foreground">Carrying Capacity</p>
                <p className="font-semibold text-lg">
                  {data.length > 0 ? 
                    (data[0].carryingCapacity >= 1000000 ? 
                      `${(data[0].carryingCapacity / 1000000).toFixed(1)}M` :
                      data[0].carryingCapacity >= 1000 ?
                      `${(data[0].carryingCapacity / 1000).toFixed(0)}K` :
                      data[0].carryingCapacity.toLocaleString()
                    ) : '0'
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GrowthChart;