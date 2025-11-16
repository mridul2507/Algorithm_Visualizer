import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlgorithmInfo } from '../types';

interface CodeDisplayProps {
  algorithmInfo: AlgorithmInfo;
}

export function CodeDisplay({ algorithmInfo }: CodeDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{algorithmInfo.name}</CardTitle>
        <p className="text-sm text-muted-foreground">{algorithmInfo.description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div>
            <span className="text-sm">Time Complexity:</span>
            <div className="flex gap-2 mt-1 flex-wrap">
              <Badge variant="outline">Best: {algorithmInfo.timeComplexity.best}</Badge>
              <Badge variant="outline">Avg: {algorithmInfo.timeComplexity.average}</Badge>
              <Badge variant="outline">Worst: {algorithmInfo.timeComplexity.worst}</Badge>
            </div>
          </div>
          <div>
            <span className="text-sm">Space Complexity:</span>
            <Badge variant="outline" className="ml-2">{algorithmInfo.spaceComplexity}</Badge>
          </div>
        </div>

        <div>
          <div className="text-sm mb-2">Implementation:</div>
          <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
            <code>{algorithmInfo.code}</code>
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
