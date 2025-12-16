import { useState } from "react";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { 
  Users, 
  Plus, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Shield,
  Loader2,
  Lock
} from "lucide-react";
import { 
  useUsers, 
  useCreateUser, 
  useUpdateUserRole,
  useUpdateResidenceAccess,
  useDeleteUser,
  useIsAdmin,
  AppRole,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  UserWithRole
} from "@/hooks/useUserManagement";
import { useResidences } from "@/hooks/useResidences";
import { useAuth } from "@/contexts/AuthContext";

// Validation schema
const userSchema = z.object({
  email: z.string().email("Email invalide").max(255, "Email trop long"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  fullName: z.string().min(2, "Le nom doit contenir au moins 2 caractères").max(255, "Nom trop long"),
  role: z.enum(['admin', 'gestionnaire', 'consultation']),
});

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const { isAdmin, isLoading: isLoadingAdmin } = useIsAdmin();
  const { data: users, isLoading: isLoadingUsers } = useUsers();
  const { data: residences, isLoading: isLoadingResidences } = useResidences();
  
  const createUser = useCreateUser();
  const updateRole = useUpdateUserRole();
  const updateAccess = useUpdateResidenceAccess();
  const deleteUser = useDeleteUser();
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  
  // Form state
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formFullName, setFormFullName] = useState("");
  const [formRole, setFormRole] = useState<AppRole>("consultation");
  const [formResidenceIds, setFormResidenceIds] = useState<string[]>([]);

  const resetForm = () => {
    setFormEmail("");
    setFormPassword("");
    setFormFullName("");
    setFormRole("consultation");
    setFormResidenceIds([]);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowAddDialog(true);
  };

  const handleOpenEdit = (user: UserWithRole) => {
    setSelectedUser(user);
    setFormRole(user.role);
    setFormResidenceIds(user.residence_access);
    setShowEditDialog(true);
  };

  const handleOpenDelete = (user: UserWithRole) => {
    setSelectedUser(user);
    setShowDeleteDialog(true);
  };

  const handleCreateUser = async () => {
    try {
      userSchema.parse({
        email: formEmail,
        password: formPassword,
        fullName: formFullName,
        role: formRole,
      });

      await createUser.mutateAsync({
        email: formEmail.trim(),
        password: formPassword,
        fullName: formFullName.trim(),
        role: formRole,
        residenceIds: formRole !== 'admin' ? formResidenceIds : [],
      });

      toast({
        title: "Utilisateur créé",
        description: "L'utilisateur a été créé avec succès. Un email de confirmation lui a été envoyé.",
      });
      setShowAddDialog(false);
      resetForm();
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          variant: "destructive",
          title: "Erreur de validation",
          description: error.errors[0].message,
        });
        return;
      }
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de créer l'utilisateur.",
      });
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    try {
      // Update role
      if (formRole !== selectedUser.role) {
        await updateRole.mutateAsync({
          userId: selectedUser.id,
          role: formRole,
        });
      }

      // Update residence access
      if (formRole !== 'admin') {
        await updateAccess.mutateAsync({
          userId: selectedUser.id,
          residenceIds: formResidenceIds,
        });
      }

      toast({
        title: "Utilisateur mis à jour",
        description: "Les modifications ont été enregistrées.",
      });
      setShowEditDialog(false);
      setSelectedUser(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de mettre à jour l'utilisateur.",
      });
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      await deleteUser.mutateAsync(selectedUser.id);
      toast({
        title: "Utilisateur supprimé",
        description: "L'utilisateur a été supprimé avec succès.",
      });
      setShowDeleteDialog(false);
      setSelectedUser(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer l'utilisateur.",
      });
    }
  };

  const toggleResidenceAccess = (residenceId: string) => {
    setFormResidenceIds(prev => 
      prev.includes(residenceId) 
        ? prev.filter(id => id !== residenceId)
        : [...prev, residenceId]
    );
  };

  const getRoleBadgeVariant = (role: AppRole) => {
    switch (role) {
      case 'admin': return 'default';
      case 'gestionnaire': return 'secondary';
      case 'consultation': return 'outline';
    }
  };

  const isLoading = isLoadingAdmin || isLoadingUsers || isLoadingResidences;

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
            <CardTitle className="text-lg">Gestion des utilisateurs</CardTitle>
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
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Gestion des utilisateurs</CardTitle>
            </div>
            <Button onClick={handleOpenAdd} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter
            </Button>
          </div>
          <CardDescription>
            Gérez les utilisateurs et leurs permissions d'accès.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users && users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Résidences</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.full_name || "Sans nom"}
                      {user.id === currentUser?.id && (
                        <Badge variant="outline" className="ml-2 text-xs">Vous</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        <Shield className="h-3 w-3 mr-1" />
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.role === 'admin' ? (
                        <span className="text-sm text-muted-foreground">Toutes</span>
                      ) : user.residence_access.length > 0 ? (
                        <span className="text-sm">
                          {user.residence_access.length} résidence(s)
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Aucune</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {user.id !== currentUser?.id && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEdit(user)}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleOpenDelete(user)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">
              Aucun utilisateur configuré. Cliquez sur "Ajouter" pour créer un utilisateur.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un utilisateur</DialogTitle>
            <DialogDescription>
              Créez un nouveau compte utilisateur avec les permissions appropriées.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nom complet</Label>
              <Input
                id="fullName"
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
                placeholder="Jean Dupont"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="jean@exemple.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rôle</Label>
              <Select value={formRole} onValueChange={(v) => setFormRole(v as AppRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['admin', 'gestionnaire', 'consultation'] as AppRole[]).map((role) => (
                    <SelectItem key={role} value={role}>
                      <div className="flex flex-col">
                        <span>{ROLE_LABELS[role]}</span>
                        <span className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formRole !== 'admin' && residences && residences.length > 0 && (
              <div className="space-y-2">
                <Label>Accès aux résidences</Label>
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {residences.map((residence) => (
                    <div key={residence.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`residence-${residence.id}`}
                        checked={formResidenceIds.includes(residence.id)}
                        onCheckedChange={() => toggleResidenceAccess(residence.id)}
                      />
                      <Label 
                        htmlFor={`residence-${residence.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {residence.nom}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateUser} disabled={createUser.isPending}>
              {createUser.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier l'utilisateur</DialogTitle>
            <DialogDescription>
              Modifiez le rôle et les accès de {selectedUser?.full_name || "l'utilisateur"}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="editRole">Rôle</Label>
              <Select value={formRole} onValueChange={(v) => setFormRole(v as AppRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['admin', 'gestionnaire', 'consultation'] as AppRole[]).map((role) => (
                    <SelectItem key={role} value={role}>
                      <div className="flex flex-col">
                        <span>{ROLE_LABELS[role]}</span>
                        <span className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formRole !== 'admin' && residences && residences.length > 0 && (
              <div className="space-y-2">
                <Label>Accès aux résidences</Label>
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {residences.map((residence) => (
                    <div key={residence.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`edit-residence-${residence.id}`}
                        checked={formResidenceIds.includes(residence.id)}
                        onCheckedChange={() => toggleResidenceAccess(residence.id)}
                      />
                      <Label 
                        htmlFor={`edit-residence-${residence.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {residence.nom}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleUpdateUser} 
              disabled={updateRole.isPending || updateAccess.isPending}
            >
              {(updateRole.isPending || updateAccess.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer l'utilisateur ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedUser?.full_name || "cet utilisateur"} ? 
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteUser.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
