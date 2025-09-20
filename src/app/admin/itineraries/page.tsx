import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AdminItinerariesPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Generated Itineraries</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                    A list of all user-generated itineraries would be displayed here for review and analysis.
                </p>
            </CardContent>
        </Card>
    );
}