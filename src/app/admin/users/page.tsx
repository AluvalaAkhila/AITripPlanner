import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AdminUsersPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                    A table of all registered users would appear here, with options to view, edit, or manage their details.
                </p>
            </CardContent>
        </Card>
    );
}