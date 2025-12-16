import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  History, 
  Loader2, 
  Lock,
  Plus,
  Pencil,
  Trash2,
  LogIn,
  LogOut,
  Calendar,
  FileText,
  CreditCard,
  X
} from "lucide-react";
import { 
  useActivityLogs, 
  ActivityAction, 
  EntityType,
  getActionLabel,
  getEntityLabel
} from "@/hooks/useActivityLog";
import { useIsAdmin } from "@/hooks/useUserManagement";

const ACTION_ICONS: Record<ActivityAction, React.ReactNode> = {
  create: <Plus className="h-3 w-3" />,
  update: <Pencil className="h-3 w-3" />,
  delete: <Trash2 className="h-3 w-3" />,
  login: <LogIn className="h-3 w-3" />,
  logout: <LogOut className="h-3 w-3" />,
  extend: <Calendar className="h-3 w-3" />,
  reschedule: <Calendar className="h-3 w-3" />,
  cancel: <X className="h-3 w-3" />,
  generate_pdf: <FileText className="h-3 w-3" />,
  payment_update: <CreditCard className="h-3 w-3" />,
};

const ACTION_COLORS: Record<ActivityAction, string> = {
  create: "bg-green-500/10 text-green-600 border-green-200",
  update: "bg-blue-500/10 text-blue-600 border-blue-200",
  delete: "bg-red-500/10 text-red-600 border-red-200",
  login: "bg-purple-500/10 text-purple-600 border-purple-200",
  logout: "bg-gray-500/10 text-gray-600 border-gray-200",
  extend: "bg-amber-500/10 text-amber-600 border-amber-200",
  reschedule: "bg-orange-500/10 text-orange-600 border-orange-200",
  cancel: "bg-red-500/10 text-red-600 border-red-200",
  generate_pdf: "bg-cyan-500/10 text-cyan-600 border-cyan-200",
  payment_update: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
};

export function ActivityLog() {
  const { isAdmin, isLoading: isLoadingAdmin } = useIsAdmin();
  const { data: logs, isLoading: isLoadingLogs } = useActivityLogs(100);

  const isLoading = isLoadingAdmin || isLoadingLogs;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-32">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!isAdmin) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Journal d'activité</CardTitle>
          </div>
          <CardDescription>
            Accès réservé aux administrateurs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Vous n'avez pas les permissions nécessaires pour accéder à cette section.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg">Journal d'activité</CardTitle>
        </div>
        <CardDescription>
          Historique des actions effectuées dans l'application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {logs && logs.length > 0 ? (
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Élément</TableHead>
                  <TableHead>Détails</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {format(new Date(log.created_at), "dd MMM yyyy HH:mm", { locale: fr })}
                    </TableCell>
                    <TableCell className="font-medium">
                      {log.user_name}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`gap-1 ${ACTION_COLORS[log.action as ActivityAction] || ''}`}
                      >
                        {ACTION_ICONS[log.action as ActivityAction]}
                        {getActionLabel(log.action as ActivityAction)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {getEntityLabel(log.entity_type as EntityType)}
                        {log.entity_name && (
                          <span className="text-muted-foreground ml-1">
                            : {log.entity_name}
                          </span>
                        )}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {log.details ? JSON.stringify(log.details) : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">
            Aucune activité enregistrée pour le moment.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
