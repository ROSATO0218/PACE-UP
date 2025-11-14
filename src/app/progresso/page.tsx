'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, TrendingUp, Award, Calendar } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function ProgressoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalKm: 0,
    treinosCompletos: 0,
    totalTreinos: 0,
    aderencia: 0,
    semanasCompletas: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: goal } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('ativo', true)
        .single();

      if (!goal) return;

      // Buscar todos os logs
      const { data: logs } = await supabase
        .from('workout_logs')
        .select('*, workouts!inner(*)')
        .eq('user_id', user.id)
        .eq('workouts.goal_id', goal.id);

      const { data: workouts } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', user.id)
        .eq('goal_id', goal.id);

      const treinosCompletos = logs?.filter((l) => l.concluido).length || 0;
      const totalTreinos = workouts?.length || 0;
      const totalKm = logs
        ?.filter((l) => l.concluido && l.distancia_real_km)
        .reduce((sum, l) => sum + (l.distancia_real_km || 0), 0) || 0;

      const aderencia = totalTreinos > 0 ? Math.round((treinosCompletos / totalTreinos) * 100) : 0;

      // Agrupar por semana
      const semanas = new Map();
      workouts?.forEach((w) => {
        if (!semanas.has(w.semana_numero)) {
          semanas.set(w.semana_numero, {
            semana: w.semana_numero,
            planejado: 0,
            concluido: 0,
          });
        }
        const semana = semanas.get(w.semana_numero);
        semana.planejado += w.distancia_alvo_km || 0;
      });

      logs?.forEach((l) => {
        if (l.concluido && l.workouts) {
          const semanaNum = l.workouts.semana_numero;
          if (semanas.has(semanaNum)) {
            const semana = semanas.get(semanaNum);
            semana.concluido += l.distancia_real_km || l.workouts.distancia_alvo_km || 0;
          }
        }
      });

      const chartData = Array.from(semanas.values()).sort((a, b) => a.semana - b.semana);

      setStats({
        totalKm: Math.round(totalKm * 10) / 10,
        treinosCompletos,
        totalTreinos,
        aderencia,
        semanasCompletas: chartData.length,
      });
      setChartData(chartData);
    } catch (error) {
      console.error('Erro ao carregar progresso:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Target className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold">PaceUp</h1>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Seu Progresso
        </h2>

        {/* Cards de Estatísticas */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardDescription>Total Percorrido</CardDescription>
              <CardTitle className="text-3xl">{stats.totalKm} km</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Treinos Completos</CardDescription>
              <CardTitle className="text-3xl">{stats.treinosCompletos}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Taxa de Aderência</CardDescription>
              <CardTitle className="text-3xl">{stats.aderencia}%</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Semanas Completas</CardDescription>
              <CardTitle className="text-3xl">{stats.semanasCompletas}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Gráfico */}
        <Card>
          <CardHeader>
            <CardTitle>Distância Planejada vs Concluída</CardTitle>
            <CardDescription>Comparação semanal do seu desempenho</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="semana" label={{ value: 'Semana', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'Km', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="planejado" fill="#3b82f6" name="Planejado" />
                <Bar dataKey="concluido" fill="#10b981" name="Concluído" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Mensagem Motivacional */}
        <Card className="mt-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Award className="w-12 h-12" />
              <div>
                <h3 className="text-xl font-bold mb-1">
                  Parabéns pelo seu progresso!
                </h3>
                <p className="opacity-90">
                  Você completou {stats.treinosCompletos} de {stats.totalTreinos} treinos. Continue assim!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
