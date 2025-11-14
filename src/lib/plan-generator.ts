import { supabase } from './supabase/client';
import type { Goal, PlanTemplate } from './supabase/client';

// Mapeamento de dias da semana
const diasSemanaMap: Record<string, number> = {
  domingo: 0,
  segunda: 1,
  terca: 2,
  quarta: 3,
  quinta: 4,
  sexta: 5,
  sabado: 6,
};

// Tipos de treino por nível e objetivo
const tiposTreinoPorNivel = {
  iniciante: ['caminhada', 'corrida_leve'],
  intermediario: ['corrida_leve', 'intervalado', 'treino_longo'],
  avancado: ['corrida_leve', 'intervalado', 'treino_longo'],
};

export async function generateTrainingPlan(goal: Goal) {
  // Buscar template adequado
  const nivel = determinarNivel(goal.nivel_inicial);
  
  const { data: template, error: templateError } = await supabase
    .from('plan_templates')
    .select('*')
    .eq('tipo_objetivo', goal.tipo_objetivo)
    .eq('nivel', nivel)
    .eq('ativo', true)
    .single();

  if (templateError || !template) {
    throw new Error('Template de plano não encontrado');
  }

  const semanas = goal.prazo_semanas;
  const diasPorSemana = goal.dias_por_semana;
  const dataInicio = new Date(goal.data_inicio_plano);

  // Criar planos semanais
  for (let semana = 1; semana <= semanas; semana++) {
    const dataInicioSemana = new Date(dataInicio);
    dataInicioSemana.setDate(dataInicio.getDate() + (semana - 1) * 7);
    
    const dataFimSemana = new Date(dataInicioSemana);
    dataFimSemana.setDate(dataInicioSemana.getDate() + 6);

    // Calcular carga da semana com progressão
    const progressao = 1 + (template.progressao_percentual / 100) * (semana - 1);
    const cargaSemana = template.carga_semanal_base_km * progressao;

    // Criar training plan
    const { data: trainingPlan, error: planError } = await supabase
      .from('training_plans')
      .insert({
        user_id: goal.user_id,
        goal_id: goal.id,
        nome_plano: `${getNomeObjetivo(goal.tipo_objetivo)} - Semana ${semana}`,
        semana_numero: semana,
        descricao_semana: getDescricaoSemana(semana, semanas, nivel),
        data_inicio_semana: dataInicioSemana.toISOString().split('T')[0],
        data_fim_semana: dataFimSemana.toISOString().split('T')[0],
        carga_total_km: cargaSemana,
        ativo: true,
      })
      .select()
      .single();

    if (planError) throw planError;

    // Gerar treinos da semana
    await generateWeekWorkouts(
      trainingPlan.id,
      goal,
      semana,
      dataInicioSemana,
      cargaSemana,
      nivel,
      template
    );
  }

  return true;
}

async function generateWeekWorkouts(
  trainingPlanId: string,
  goal: Goal,
  semanaNumero: number,
  dataInicio: Date,
  cargaSemana: number,
  nivel: string,
  template: PlanTemplate
) {
  const diasTreino = goal.dias_da_semana;
  const workouts = [];

  // Distribuir carga entre os dias
  const cargaPorDia = cargaSemana / diasTreino.length;

  for (let i = 0; i < diasTreino.length; i++) {
    const dia = diasTreino[i];
    const diaSemanaNum = diasSemanaMap[dia];
    
    const dataTreino = new Date(dataInicio);
    dataTreino.setDate(dataInicio.getDate() + diaSemanaNum);

    // Determinar tipo de treino
    const tipoTreino = determineTipoTreino(i, diasTreino.length, nivel, semanaNumero);
    const distancia = calculateDistancia(tipoTreino, cargaPorDia, i, diasTreino.length);
    const tempo = calculateTempo(distancia, nivel);
    const ritmo = determineRitmo(tipoTreino);
    const instrucoes = getInstrucoes(tipoTreino, distancia, tempo, nivel);
    const objetivo = getObjetivoTreino(tipoTreino);

    workouts.push({
      training_plan_id: trainingPlanId,
      user_id: goal.user_id,
      goal_id: goal.id,
      semana_numero: semanaNumero,
      dia_semana: dia,
      data_treino: dataTreino.toISOString().split('T')[0],
      tipo_treino: tipoTreino,
      distancia_alvo_km: distancia,
      tempo_alvo_min: tempo,
      ritmo_sugerido: ritmo,
      instrucoes,
      objetivo_treino: objetivo,
    });
  }

  const { error } = await supabase.from('workouts').insert(workouts);
  if (error) throw error;
}

function determinarNivel(nivelInicial: string): 'iniciante' | 'intermediario' | 'avancado' {
  if (nivelInicial.includes('sedentário') || nivelInicial.includes('caminho')) {
    return 'iniciante';
  }
  if (nivelInicial.includes('1-3km') || nivelInicial.includes('5km')) {
    return 'intermediario';
  }
  return 'avancado';
}

function determineTipoTreino(
  diaIndex: number,
  totalDias: number,
  nivel: string,
  semana: number
): 'corrida_leve' | 'intervalado' | 'treino_longo' | 'caminhada' | 'descanso' {
  // Iniciantes começam com caminhada
  if (nivel === 'iniciante' && semana <= 2) {
    return diaIndex === totalDias - 1 ? 'corrida_leve' : 'caminhada';
  }

  // Último dia da semana é treino longo
  if (diaIndex === totalDias - 1) {
    return 'treino_longo';
  }

  // Meio da semana é intervalado
  if (diaIndex === Math.floor(totalDias / 2)) {
    return nivel === 'iniciante' ? 'corrida_leve' : 'intervalado';
  }

  return 'corrida_leve';
}

function calculateDistancia(
  tipo: string,
  cargaBase: number,
  diaIndex: number,
  totalDias: number
): number {
  if (tipo === 'caminhada') return Math.max(2, cargaBase * 0.6);
  if (tipo === 'corrida_leve') return Math.max(3, cargaBase * 0.8);
  if (tipo === 'intervalado') return Math.max(4, cargaBase * 0.9);
  if (tipo === 'treino_longo') return Math.max(5, cargaBase * 1.3);
  return cargaBase;
}

function calculateTempo(distancia: number, nivel: string): number {
  // Pace médio por nível (min/km)
  const paces = {
    iniciante: 8,
    intermediario: 6.5,
    avancado: 5.5,
  };
  
  const pace = paces[nivel as keyof typeof paces] || 7;
  return Math.round(distancia * pace);
}

function determineRitmo(tipo: string): 'confortavel' | 'facil' | 'moderado' | 'intenso' {
  if (tipo === 'caminhada') return 'confortavel';
  if (tipo === 'corrida_leve') return 'facil';
  if (tipo === 'intervalado') return 'intenso';
  if (tipo === 'treino_longo') return 'moderado';
  return 'facil';
}

function getInstrucoes(tipo: string, distancia: number, tempo: number, nivel: string): string {
  const instrucoes: Record<string, string> = {
    caminhada: `Caminhe ${distancia.toFixed(1)}km em ritmo confortável. Mantenha uma postura ereta e respire naturalmente. Tempo estimado: ${tempo} minutos.`,
    corrida_leve: `Aquecimento: 5 min de caminhada. Corrida leve de ${distancia.toFixed(1)}km em ritmo confortável (você deve conseguir conversar). Desaquecimento: 5 min de caminhada. Tempo total: ~${tempo} minutos.`,
    intervalado: `Aquecimento: 10 min leve. Treino: 6-8 tiros de 400m em ritmo forte com 2 min de recuperação entre cada. Total: ${distancia.toFixed(1)}km. Desaquecimento: 10 min leve. Tempo: ~${tempo} minutos.`,
    treino_longo: `Corrida contínua de ${distancia.toFixed(1)}km em ritmo moderado e constante. Mantenha o ritmo controlado durante todo o percurso. Hidrate-se bem. Tempo estimado: ${tempo} minutos.`,
    descanso: 'Dia de descanso ativo. Alongue-se bem e mantenha-se hidratado.',
  };

  return instrucoes[tipo] || instrucoes.corrida_leve;
}

function getObjetivoTreino(tipo: string): string {
  const objetivos: Record<string, string> = {
    caminhada: 'Adaptação cardiovascular e fortalecimento inicial',
    corrida_leve: 'Desenvolver resistência aeróbica base',
    intervalado: 'Melhorar velocidade e capacidade anaeróbica',
    treino_longo: 'Aumentar resistência e capacidade de manter ritmo',
    descanso: 'Recuperação muscular e prevenção de lesões',
  };

  return objetivos[tipo] || 'Treino de corrida';
}

function getDescricaoSemana(semana: number, totalSemanas: number, nivel: string): string {
  const percentual = (semana / totalSemanas) * 100;

  if (percentual <= 25) {
    return nivel === 'iniciante' 
      ? 'Fase de adaptação - foco em criar o hábito e base aeróbica'
      : 'Fase de base - construindo fundação aeróbica';
  }
  if (percentual <= 50) {
    return 'Fase de desenvolvimento - aumentando volume gradualmente';
  }
  if (percentual <= 75) {
    return 'Fase de intensificação - treinos mais desafiadores';
  }
  return 'Fase final - preparação para o objetivo';
}

function getNomeObjetivo(tipo: string): string {
  const nomes: Record<string, string> = {
    iniciar: 'Começar a Correr',
    '5k': 'Corrida 5km',
    '10k': 'Corrida 10km',
    '21k': 'Meia Maratona',
    '42k': 'Maratona',
  };
  return nomes[tipo] || 'Plano de Corrida';
}

// Função para ajustar plano baseado em feedback
export async function adjustWeeklyPlan(userId: string, goalId: string, currentWeek: number) {
  // Buscar logs da semana atual
  const { data: logs, error: logsError } = await supabase
    .from('workout_logs')
    .select('*, workouts!inner(*)')
    .eq('user_id', userId)
    .eq('workouts.goal_id', goalId)
    .eq('workouts.semana_numero', currentWeek);

  if (logsError) throw logsError;

  if (!logs || logs.length === 0) {
    return { adjustment: 'normal', message: 'Continue com o plano normal' };
  }

  // Analisar feedback
  const totalTreinos = logs.length;
  const concluidos = logs.filter(l => l.concluido).length;
  const muitoFacil = logs.filter(l => l.feedback_intensidade === 'muito_facil').length;
  const dificil = logs.filter(l => l.feedback_intensidade === 'dificil').length;

  const taxaConclusao = concluidos / totalTreinos;
  const taxaFacil = muitoFacil / totalTreinos;
  const taxaDificil = dificil / totalTreinos;

  let adjustment = 'normal';
  let message = 'Continue com a progressão normal';
  let fatorAjuste = 1.0;

  // Regras de ajuste
  if (taxaConclusao < 0.5 || taxaDificil > 0.5) {
    adjustment = 'reduzir';
    message = 'Vamos reduzir um pouco a carga para você se recuperar melhor';
    fatorAjuste = 0.9;
  } else if (taxaConclusao > 0.9 && taxaFacil > 0.6) {
    adjustment = 'aumentar';
    message = 'Você está indo muito bem! Vamos aumentar o desafio';
    fatorAjuste = 1.15;
  }

  // Ajustar próxima semana
  const proximaSemana = currentWeek + 1;
  
  const { data: proximoPlan, error: planError } = await supabase
    .from('training_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('goal_id', goalId)
    .eq('semana_numero', proximaSemana)
    .single();

  if (!planError && proximoPlan) {
    // Ajustar workouts da próxima semana
    const { data: workouts, error: workoutsError } = await supabase
      .from('workouts')
      .select('*')
      .eq('training_plan_id', proximoPlan.id);

    if (!workoutsError && workouts) {
      for (const workout of workouts) {
        const novaDistancia = (workout.distancia_alvo_km || 0) * fatorAjuste;
        const novoTempo = (workout.tempo_alvo_min || 0) * fatorAjuste;

        await supabase
          .from('workouts')
          .update({
            distancia_alvo_km: Math.round(novaDistancia * 10) / 10,
            tempo_alvo_min: Math.round(novoTempo),
          })
          .eq('id', workout.id);
      }
    }
  }

  return { adjustment, message, fatorAjuste };
}
