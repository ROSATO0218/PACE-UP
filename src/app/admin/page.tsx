'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Target, Users, TrendingUp, DollarSign, Shield } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import type { User } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    assinaturasAtivas: 0,
    usuariosTrial: 0,
    receitaMensal: 0,
  });

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }

      if (user.papel !== 'admin') {
        router.push('/dashboard');
        toast.error('Acesso negado');
        return;
      }

      setCurrentUser(user);
      await loadData();
    } catch (error) {
      console.error('Erro ao verificar admin:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }

  async function loadData() {
    try {
      // Buscar todos os usuários
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      setUsers(usersData || []);

      // Calcular estatísticas
      const totalUsuarios = usersData?.length || 0;
      const assinaturasAtivas = usersData?.filter((u) => u.status_assinatura === 'ativa').length || 0;
      const usuariosTrial = usersData?.filter((u) => u.status_assinatura === 'trial').length || 0;

      // Buscar assinaturas ativas para calcular receita
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('valor, tipo_plano')
        .eq('status', 'ativa');

      const receitaMensal = subscriptions?.reduce((sum, sub) => {
        const valorMensal = sub.tipo_plano === 'anual' ? sub.valor / 12 : sub.valor;
        return sum + valorMensal;
      }, 0) || 0;

      setStats({
        totalUsuarios,
        assinaturasAtivas,
        usuariosTrial,
        receitaMensal: Math.round(receitaMensal * 100) / 100,
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    }
  }

  async function handleToggleAdmin(userId: string, currentRole: string) {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await supabase
        .from('users')
        .update({ papel: newRole })
        .eq('id', userId);

      toast.success(`Papel alterado para ${newRole}`);
      loadData();
    } catch (error) {
      console.error('Erro ao alterar papel:', error);
      toast.error('Erro ao alterar papel');
    }
  }

  const statusLabel = {
    trial: 'Trial',
    ativa: 'Ativa',
    cancelada: 'Cancelada',
    expirada: 'Expirada',
  };

  const statusColor = {
    trial: 'bg-amber-100 text-amber-800',
    ativa: 'bg-green-100 text-green-800',
    cancelada: 'bg-red-100 text-red-800',
    expirada: 'bg-gray-100 text-gray-800',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Target className="w-12 h-12 text-blue-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-800">
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-purple-600" />
              <h1 className="text-2xl font-bold">Painel Admin</h1>
            </div>
            <Link href="/dashboard">
              <Button variant="outline">Voltar ao Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Visão Geral
        </h2>

        {/* Cards de Estatísticas */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Total de Usuários</CardDescription>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <CardTitle className="text-3xl">{stats.totalUsuarios}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Assinaturas Ativas</CardDescription>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <CardTitle className="text-3xl">{stats.assinaturasAtivas}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Usuários em Trial</CardDescription>
                <Target className="w-5 h-5 text-amber-600" />
              </div>
              <CardTitle className="text-3xl">{stats.usuariosTrial}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Receita Mensal</CardDescription>
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <CardTitle className="text-3xl">R$ {stats.receitaMensal.toFixed(2)}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Tabela de Usuários */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários</CardTitle>
            <CardDescription>
              Gerencie usuários e suas assinaturas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Plano</TableHead>
                    <TableHead>Papel</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.nome}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge className={statusColor[user.status_assinatura]}>
                          {statusLabel[user.status_assinatura]}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">
                        {user.tipo_plano || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.papel === 'admin' ? 'default' : 'outline'}>
                          {user.papel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleAdmin(user.id, user.papel)}
                          disabled={user.id === currentUser?.id}
                        >
                          {user.papel === 'admin' ? 'Remover Admin' : 'Tornar Admin'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
