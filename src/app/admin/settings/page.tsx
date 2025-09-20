import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AdminSettingsPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Admin Settings</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                    Configuration options for the admin dashboard would be available here.
                </p>
            </CardContent>
        </Card>
    );
}