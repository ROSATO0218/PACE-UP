import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Types do banco de dados
export type User = {
  id: string;
  nome: string;
  email: string;
  idade?: number;
  peso?: number;
  altura?: number;
  sexo?: 'masculino' | 'feminino' | 'outro' | 'prefiro_nao_informar';
  cidade?: string;
  estado?: string;
  nivel_corrida?: 'iniciante' | 'intermediario' | 'avancado';
  melhor_distancia_km?: number;
  tempo_melhor_distancia_min?: number;
  status_assinatura: 'trial' | 'ativa' | 'cancelada' | 'expirada';
  tipo_plano?: 'mensal' | 'anual' | 'trial';
  data_inicio_assinatura?: string;
  data_fim_assinatura?: string;
  papel: 'user' | 'admin';
  onboarding_completo: boolean;
  created_at: string;
  updated_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  tipo_objetivo: 'iniciar' | '5k' | '10k' | '21k' | '42k';
  prazo_semanas: 8 | 12 | 16 | 20;
  dias_por_semana: 3 | 4 | 5 | 6;
  dias_da_semana: string[];
  nivel_inicial: string;
  restricoes_saude?: string;
  data_inicio_plano: string;
  data_fim_plano?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
};

export type TrainingPlan = {
  id: string;
  user_id: string;
  goal_id: string;
  nome_plano: string;
  semana_numero: number;
  descricao_semana?: string;
  data_inicio_semana: string;
  data_fim_semana: string;
  carga_total_km?: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
};

export type Workout = {
  id: string;
  training_plan_id: string;
  user_id: string;
  goal_id: string;
  semana_numero: number;
  dia_semana: 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';
  data_treino: string;
  tipo_treino: 'corrida_leve' | 'intervalado' | 'treino_longo' | 'caminhada' | 'descanso';
  distancia_alvo_km?: number;
  tempo_alvo_min?: number;
  ritmo_sugerido?: 'confortavel' | 'facil' | 'moderado' | 'intenso';
  instrucoes?: string;
  objetivo_treino?: string;
  created_at: string;
  updated_at: string;
};

export type WorkoutLog = {
  id: string;
  workout_id: string;
  user_id: string;
  data_realizacao: string;
  concluido: boolean;
  feedback_intensidade?: 'muito_facil' | 'ok' | 'dificil' | 'nao_conclui';
  distancia_real_km?: number;
  tempo_real_min?: number;
  observacoes?: string;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  tipo_plano: 'mensal' | 'anual' | 'trial';
  status: 'trial' | 'ativa' | 'cancelada' | 'expirada' | 'pendente';
  valor: number;
  moeda: string;
  data_inicio: string;
  data_fim: string;
  gateway_transacao_id?: string;
  gateway_nome?: string;
  cancelada_em?: string;
  created_at: string;
  updated_at: string;
};

export type PlanTemplate = {
  id: string;
  tipo_objetivo: 'iniciar' | '5k' | '10k' | '21k' | '42k';
  nivel: 'iniciante' | 'intermediario' | 'avancado';
  duracao_semanas: number;
  carga_semanal_base_km: number;
  progressao_percentual: number;
  descricao?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
};
