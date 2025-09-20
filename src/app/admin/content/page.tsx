import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AdminContentPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Content Management</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                    This is where you would manage dynamic content for the app, such as popular destinations, recommended hotels, and more.
                </p>
            </CardContent>
        </Card>
    );
}