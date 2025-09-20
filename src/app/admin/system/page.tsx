import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function AdminSystemPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>System Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center justify-between">
                    <p>AI Generation Service (Genkit)</p>
                    <Badge variant="secondary" className="text-green-600 bg-green-100">Operational</Badge>
               </div>
               <Separator />
                <div className="flex items-center justify-between">
                    <p>Database (PostgreSQL)</p>
                    <Badge variant="secondary" className="text-green-600 bg-green-100">Operational</Badge>
               </div>
               <Separator />
                <div className="flex items-center justify-between">
                    <p>Image Analysis (OCR)</p>
                     <Badge variant="secondary" className="text-yellow-600 bg-yellow-100">Degraded</Badge>
               </div>
                <Separator />
                 <div className="flex items-center justify-between">
                    <p>Food Suggestions API</p>
                    <Badge variant="destructive">Outage</Badge>
               </div>
            </CardContent>
        </Card>
    );
}