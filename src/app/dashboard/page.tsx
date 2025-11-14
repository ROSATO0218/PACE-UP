'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Calendar, TrendingUp, Award, LogOut, User, Settings } from 'lucide-react';
import { getCurrentUser, signOut } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import type { User, Goal } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    treinosCompletos: 0,
    totalTreinos: 0,
    kmPercorridos: 0,
    semanaAtual: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const userData = await getCurrentUser();
      if (!userData) {
        router.push('/login');
        return;
      }

      setUser(userData);

      // Buscar objetivo ativo
      const { data: goalData } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', userData.id)
        .eq('ativo', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (goalData) {
        setGoal(goalData);
        await loadStats(userData.id, goalData.id);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats(userId: string, goalId: string) {
    // Buscar estatísticas
    const { data: logs } = await supabase
      .from('workout_logs')
      .select('*, workouts!inner(*)')
      .eq('user_id', userId)
      .eq('workouts.goal_id', goalId);

    const { data: workouts } = await supabase
      .from('workouts')
      .select('*')
      .eq('user_id', userId)
      .eq('goal_id', goalId);

    const treinosCompletos = logs?.filter((l) => l.concluido).length || 0;
    const totalTreinos = workouts?.length || 0;
    const kmPercorridos = logs
      ?.filter((l) => l.concluido && l.distancia_real_km)
      .reduce((sum, l) => sum + (l.distancia_real_km || 0), 0) || 0;

    // Calcular semana atual
    const { data: plans } = await supabase
      .from('training_plans')
      .select('semana_numero')
      .eq('user_id', userId)
      .eq('goal_id', goalId)
      .order('semana_numero', { ascending: false })
      .limit(1);

    const semanaAtual = plans?.[0]?.semana_numero || 1;

    setStats({
      treinosCompletos,
      totalTreinos,
      kmPercorridos: Math.round(kmPercorridos * 10) / 10,
      semanaAtual,
    });
  }

  async function handleLogout() {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      toast.error('Erro ao sair');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Target className="w-12 h-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Bem-vindo ao PaceUp!</CardTitle>
            <CardDescription>
              Você ainda não tem um plano de treino. Vamos criar um agora?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/onboarding">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                Criar Meu Plano
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const objetivoNome = {
    iniciar: 'Começar a Correr',
    '5k': 'Corrida 5km',
    '10k': 'Corrida 10km',
    '21k': 'Meia Maratona',
    '42k': 'Maratona',
  }[goal.tipo_objetivo];

  const taxaConclusao = stats.totalTreinos > 0
    ? Math.round((stats.treinosCompletos / stats.totalTreinos) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold">PaceUp</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className="text-blue-600 font-semibold">
                Dashboard
              </Link>
              <Link href="/plano" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Meu Plano
              </Link>
              <Link href="/progresso" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Progresso
              </Link>
              <Link href="/assinatura" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Assinatura
              </Link>
              <Link href="/perfil" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Perfil
              </Link>
              {user?.papel === 'admin' && (
                <Link href="/admin" className="text-purple-600 font-semibold">
                  Admin
                </Link>
              )}
            </nav>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Olá, {user?.nome}!
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Bem-vindo de volta. Vamos treinar hoje?
          </p>
        </div>

        {/* Status da Assinatura */}
        {user?.status_assinatura === 'trial' && (
          <Card className="mb-6 border-amber-500 bg-amber-50 dark:bg-amber-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <Award className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                    Período de Teste
                  </h3>
                  <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                    Você está no período de teste gratuito. Aproveite todos os recursos!
                  </p>
                  <Link href="/assinatura">
                    <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                      Ver Planos
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cards de Estatísticas */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Objetivo Atual</CardDescription>
              <CardTitle className="text-2xl">{objetivoNome}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Semana {stats.semanaAtual} de {goal.prazo_semanas}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Taxa de Conclusão</CardDescription>
              <CardTitle className="text-2xl">{taxaConclusao}%</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {stats.treinosCompletos} de {stats.totalTreinos} treinos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Km Percorridos</CardDescription>
              <CardTitle className="text-2xl">{stats.kmPercorridos} km</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total acumulado
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Frequência</CardDescription>
              <CardTitle className="text-2xl">{goal.dias_por_semana}x</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Treinos por semana
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Ações Rápidas */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition cursor-pointer" onClick={() => router.push('/plano')}>
            <CardHeader>
              <Calendar className="w-10 h-10 text-blue-600 mb-2" />
              <CardTitle>Ver Plano Semanal</CardTitle>
              <CardDescription>
                Confira seus treinos da semana e marque como concluídos
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition cursor-pointer" onClick={() => router.push('/progresso')}>
            <CardHeader>
              <TrendingUp className="w-10 h-10 text-green-600 mb-2" />
              <CardTitle>Ver Progresso</CardTitle>
              <CardDescription>
                Acompanhe sua evolução com gráficos e estatísticas
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition cursor-pointer" onClick={() => router.push('/perfil')}>
            <CardHeader>
              <User className="w-10 h-10 text-purple-600 mb-2" />
              <CardTitle>Editar Perfil</CardTitle>
              <CardDescription>
                Atualize suas informações e preferências
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  );
}
