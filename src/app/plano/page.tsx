'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Target, Calendar, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Clock, MapPin, Zap, Loader2 } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { adjustWeeklyPlan } from '@/lib/plan-generator';
import type { Workout, WorkoutLog } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function PlanoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [goalId, setGoalId] = useState<string | null>(null);
  const [semanaAtual, setSemanaAtual] = useState(1);
  const [totalSemanas, setTotalSemanas] = useState(12);
  const [workouts, setWorkouts] = useState<(Workout & { log?: WorkoutLog })[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    loadData();
  }, [semanaAtual]);

  async function loadData() {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }

      setUserId(user.id);

      // Buscar objetivo ativo
      const { data: goal } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('ativo', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!goal) {
        router.push('/onboarding');
        return;
      }

      setGoalId(goal.id);
      setTotalSemanas(goal.prazo_semanas);

      // Buscar treinos da semana
      const { data: workoutsData, error: workoutsError } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', user.id)
        .eq('goal_id', goal.id)
        .eq('semana_numero', semanaAtual)
        .order('data_treino', { ascending: true });

      if (workoutsError) throw workoutsError;

      // Buscar logs dos treinos
      const workoutIds = workoutsData?.map((w) => w.id) || [];
      const { data: logsData } = await supabase
        .from('workout_logs')
        .select('*')
        .in('workout_id', workoutIds);

      // Combinar workouts com logs
      const workoutsWithLogs = workoutsData?.map((workout) => ({
        ...workout,
        log: logsData?.find((log) => log.workout_id === workout.id),
      })) || [];

      setWorkouts(workoutsWithLogs);
    } catch (error) {
      console.error('Erro ao carregar plano:', error);
      toast.error('Erro ao carregar plano');
    } finally {
      setLoading(false);
    }
  }

  async function handleWorkoutClick(workout: Workout) {
    setSelectedWorkout(workout);
    setShowDialog(true);
  }

  async function handleMarkComplete(concluido: boolean) {
    if (!selectedWorkout || !userId) return;

    try {
      const existingLog = workouts.find((w) => w.id === selectedWorkout.id)?.log;

      if (existingLog) {
        // Atualizar log existente
        await supabase
          .from('workout_logs')
          .update({
            concluido,
            feedback_intensidade: feedback || 'ok',
            data_realizacao: new Date().toISOString(),
          })
          .eq('id', existingLog.id);
      } else {
        // Criar novo log
        await supabase.from('workout_logs').insert({
          workout_id: selectedWorkout.id,
          user_id: userId,
          concluido,
          feedback_intensidade: feedback || 'ok',
          data_realizacao: new Date().toISOString(),
        });
      }

      toast.success(concluido ? 'Treino marcado como concluído!' : 'Treino marcado como não concluído');
      setShowDialog(false);
      setFeedback('');
      loadData();
    } catch (error) {
      console.error('Erro ao salvar log:', error);
      toast.error('Erro ao salvar');
    }
  }

  async function handleAdjustPlan() {
    if (!userId || !goalId) return;

    setAdjusting(true);
    try {
      const result = await adjustWeeklyPlan(userId, goalId, semanaAtual);
      toast.success(result.message);
      
      // Avançar para próxima semana
      if (semanaAtual < totalSemanas) {
        setSemanaAtual(semanaAtual + 1);
      }
    } catch (error) {
      console.error('Erro ao ajustar plano:', error);
      toast.error('Erro ao ajustar plano');
    } finally {
      setAdjusting(false);
    }
  }

  const diasSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  
  const workoutsPorDia = diasSemana.map((dia) => ({
    dia,
    workout: workouts.find((w) => w.dia_semana === dia),
  }));

  const tipoTreinoLabel: Record<string, string> = {
    caminhada: 'Caminhada',
    corrida_leve: 'Corrida Leve',
    intervalado: 'Intervalado',
    treino_longo: 'Treino Longo',
    descanso: 'Descanso',
  };

  const tipoTreinoColor: Record<string, string> = {
    caminhada: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    corrida_leve: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    intervalado: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    treino_longo: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    descanso: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  };

  const treinosCompletos = workouts.filter((w) => w.log?.concluido).length;
  const totalTreinos = workouts.length;
  const podeAjustar = treinosCompletos >= totalTreinos * 0.5; // Pelo menos 50% concluídos

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Target className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold">PaceUp</h1>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Dashboard
              </Link>
              <Link href="/plano" className="text-blue-600 font-semibold">
                Meu Plano
              </Link>
              <Link href="/progresso" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                Progresso
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Meu Plano de Treino
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Semana {semanaAtual} de {totalSemanas}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSemanaAtual(Math.max(1, semanaAtual - 1))}
                disabled={semanaAtual === 1}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSemanaAtual(Math.min(totalSemanas, semanaAtual + 1))}
                disabled={semanaAtual === totalSemanas}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Progresso da Semana */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Progresso da Semana
                  </p>
                  <p className="text-2xl font-bold">
                    {treinosCompletos} de {totalTreinos} treinos
                  </p>
                </div>
                {podeAjustar && semanaAtual < totalSemanas && (
                  <Button
                    onClick={handleAdjustPlan}
                    disabled={adjusting}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {adjusting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Ajustando...
                      </>
                    ) : (
                      'Atualizar Próxima Semana'
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendário Semanal */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {workoutsPorDia.map(({ dia, workout }) => {
            const diaLabel = dia.charAt(0).toUpperCase() + dia.slice(1);
            const isCompleted = workout?.log?.concluido;
            const isFailed = workout?.log && !workout.log.concluido;

            return (
              <Card
                key={dia}
                className={`cursor-pointer transition hover:shadow-lg ${
                  !workout ? 'opacity-50' : ''
                } ${isCompleted ? 'border-green-500' : ''} ${
                  isFailed ? 'border-red-500' : ''
                }`}
                onClick={() => workout && handleWorkoutClick(workout)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-sm font-medium">
                      {diaLabel === 'Terca' ? 'Terça' : diaLabel === 'Sabado' ? 'Sábado' : diaLabel}
                    </CardTitle>
                    {isCompleted && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                    {isFailed && <XCircle className="w-5 h-5 text-red-600" />}
                  </div>
                  {workout ? (
                    <>
                      <Badge className={tipoTreinoColor[workout.tipo_treino]}>
                        {tipoTreinoLabel[workout.tipo_treino]}
                      </Badge>
                      <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        {workout.distancia_alvo_km && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{workout.distancia_alvo_km} km</span>
                          </div>
                        )}
                        {workout.tempo_alvo_min && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{workout.tempo_alvo_min} min</span>
                          </div>
                        )}
                        {workout.ritmo_sugerido && (
                          <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            <span className="capitalize">{workout.ritmo_sugerido}</span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      Descanso
                    </p>
                  )}
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </main>

      {/* Dialog de Detalhes do Treino */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {selectedWorkout && tipoTreinoLabel[selectedWorkout.tipo_treino]}
            </DialogTitle>
            <DialogDescription>
              {selectedWorkout?.dia_semana.charAt(0).toUpperCase() + selectedWorkout?.dia_semana.slice(1)}
            </DialogDescription>
          </DialogHeader>

          {selectedWorkout && (
            <div className="space-y-6">
              {/* Informações do Treino */}
              <div className="grid grid-cols-3 gap-4">
                {selectedWorkout.distancia_alvo_km && (
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <MapPin className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{selectedWorkout.distancia_alvo_km} km</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Distância</p>
                  </div>
                )}
                {selectedWorkout.tempo_alvo_min && (
                  <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <Clock className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{selectedWorkout.tempo_alvo_min} min</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tempo</p>
                  </div>
                )}
                {selectedWorkout.ritmo_sugerido && (
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-lg font-bold capitalize">{selectedWorkout.ritmo_sugerido}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Ritmo</p>
                  </div>
                )}
              </div>

              {/* Objetivo do Treino */}
              {selectedWorkout.objetivo_treino && (
                <div>
                  <h3 className="font-semibold mb-2">Objetivo do Treino</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedWorkout.objetivo_treino}
                  </p>
                </div>
              )}

              {/* Instruções */}
              {selectedWorkout.instrucoes && (
                <div>
                  <h3 className="font-semibold mb-2">Instruções</h3>
                  <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line">
                    {selectedWorkout.instrucoes}
                  </p>
                </div>
              )}

              {/* Feedback */}
              <div>
                <h3 className="font-semibold mb-3">Como foi o treino?</h3>
                <RadioGroup value={feedback} onValueChange={setFeedback}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="muito_facil" id="muito_facil" />
                      <Label htmlFor="muito_facil" className="cursor-pointer">
                        😊 Muito fácil
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ok" id="ok" />
                      <Label htmlFor="ok" className="cursor-pointer">
                        👍 Ok, no ponto certo
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="dificil" id="dificil" />
                      <Label htmlFor="dificil" className="cursor-pointer">
                        😓 Difícil
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao_conclui" id="nao_conclui" />
                      <Label htmlFor="nao_conclui" className="cursor-pointer">
                        ❌ Não consegui concluir
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3">
                <Button
                  onClick={() => handleMarkComplete(true)}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Marcar como Concluído
                </Button>
                <Button
                  onClick={() => handleMarkComplete(false)}
                  variant="outline"
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Não Consegui Fazer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
