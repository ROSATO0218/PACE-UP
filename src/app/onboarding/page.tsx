'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Target, Loader2, ChevronRight, ChevronLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/auth';
import { generateTrainingPlan } from '@/lib/plan-generator';
import { toast } from 'sonner';

const TOTAL_STEPS = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    objetivo: '',
    prazo: 12,
    diasPorSemana: 3,
    diasDaSemana: [] as string[],
    nivelInicial: '',
    restricoes: false,
    restricoesTexto: '',
  });

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUserId(user.id);

      // Se já completou onboarding, redirecionar
      if (user.onboarding_completo) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Erro ao verificar usuário:', error);
      router.push('/login');
    }
  }

  const handleNext = () => {
    // Validações por etapa
    if (currentStep === 1 && !formData.objetivo) {
      toast.error('Selecione um objetivo');
      return;
    }
    if (currentStep === 3 && formData.diasDaSemana.length === 0) {
      toast.error('Selecione pelo menos um dia da semana');
      return;
    }
    if (currentStep === 4 && !formData.nivelInicial) {
      toast.error('Selecione seu nível atual');
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleDiaToggle = (dia: string) => {
    setFormData((prev) => {
      const dias = prev.diasDaSemana.includes(dia)
        ? prev.diasDaSemana.filter((d) => d !== dia)
        : [...prev.diasDaSemana, dia];
      return { ...prev, diasDaSemana: dias };
    });
  };

  const handleSubmit = async () => {
    if (!userId) {
      toast.error('Usuário não identificado');
      return;
    }

    setLoading(true);

    try {
      // Criar objetivo
      const { data: goal, error: goalError } = await supabase
        .from('goals')
        .insert({
          user_id: userId,
          tipo_objetivo: formData.objetivo,
          prazo_semanas: formData.prazo,
          dias_por_semana: formData.diasPorSemana,
          dias_da_semana: formData.diasDaSemana,
          nivel_inicial: formData.nivelInicial,
          restricoes_saude: formData.restricoes ? formData.restricoesTexto : null,
          ativo: true,
        })
        .select()
        .single();

      if (goalError) throw goalError;

      // Gerar plano de treino
      await generateTrainingPlan(goal);

      // Atualizar usuário como onboarding completo
      await supabase
        .from('users')
        .update({ onboarding_completo: true })
        .eq('id', userId);

      toast.success('Plano criado com sucesso!');
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Erro ao criar plano:', error);
      toast.error('Erro ao criar plano. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const progress = (currentStep / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-8">
          <Target className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Vamos criar seu plano personalizado
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Etapa {currentStep} de {TOTAL_STEPS}
          </p>
          <Progress value={progress} className="mt-4" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {currentStep === 1 && 'Qual é seu objetivo principal?'}
              {currentStep === 2 && 'Em quanto tempo quer alcançar?'}
              {currentStep === 3 && 'Quantos dias por semana pode treinar?'}
              {currentStep === 4 && 'Como você se considera hoje?'}
              {currentStep === 5 && 'Tem alguma restrição de saúde?'}
              {currentStep === 6 && 'Confirme suas escolhas'}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && 'Escolha a distância que deseja completar'}
              {currentStep === 2 && 'Selecione o prazo ideal para você'}
              {currentStep === 3 && 'Escolha os dias que funcionam melhor'}
              {currentStep === 4 && 'Isso nos ajuda a calibrar o plano inicial'}
              {currentStep === 5 && 'Queremos garantir sua segurança'}
              {currentStep === 6 && 'Revise antes de gerar seu plano'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Etapa 1: Objetivo */}
            {currentStep === 1 && (
              <RadioGroup value={formData.objetivo} onValueChange={(value) => setFormData({ ...formData, objetivo: value })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="iniciar" id="iniciar" />
                    <Label htmlFor="iniciar" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Começar a correr do zero</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Para quem está começando agora
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="5k" id="5k" />
                    <Label htmlFor="5k" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Correr 5km</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Distância ideal para iniciantes
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="10k" id="10k" />
                    <Label htmlFor="10k" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Correr 10km</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Desafio intermediário popular
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="21k" id="21k" />
                    <Label htmlFor="21k" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Meia Maratona (21km)</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Para corredores experientes
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="42k" id="42k" />
                    <Label htmlFor="42k" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Maratona (42km)</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        O desafio máximo
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}

            {/* Etapa 2: Prazo */}
            {currentStep === 2 && (
              <RadioGroup value={formData.prazo.toString()} onValueChange={(value) => setFormData({ ...formData, prazo: parseInt(value) })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="8" id="8" />
                    <Label htmlFor="8" className="flex-1 cursor-pointer">
                      <div className="font-semibold">8 semanas</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Ritmo acelerado</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="12" id="12" />
                    <Label htmlFor="12" className="flex-1 cursor-pointer">
                      <div className="font-semibold">12 semanas</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Recomendado</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="16" id="16" />
                    <Label htmlFor="16" className="flex-1 cursor-pointer">
                      <div className="font-semibold">16 semanas</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Progressão gradual</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="20" id="20" />
                    <Label htmlFor="20" className="flex-1 cursor-pointer">
                      <div className="font-semibold">20 semanas</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Ritmo confortável</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}

            {/* Etapa 3: Dias da semana */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <RadioGroup value={formData.diasPorSemana.toString()} onValueChange={(value) => setFormData({ ...formData, diasPorSemana: parseInt(value) })}>
                  <div className="flex gap-3">
                    {[3, 4, 5, 6].map((num) => (
                      <div key={num} className="flex-1">
                        <RadioGroupItem value={num.toString()} id={`dias-${num}`} className="peer sr-only" />
                        <Label
                          htmlFor={`dias-${num}`}
                          className="flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50 dark:peer-data-[state=checked]:bg-blue-950 hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          <span className="text-2xl font-bold">{num}</span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">dias</span>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>

                <div className="mt-6">
                  <Label className="mb-3 block">Quais dias da semana?</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'].map((dia) => (
                      <div key={dia} className="flex items-center space-x-2 p-3 border rounded-lg">
                        <Checkbox
                          id={dia}
                          checked={formData.diasDaSemana.includes(dia)}
                          onCheckedChange={() => handleDiaToggle(dia)}
                        />
                        <Label htmlFor={dia} className="flex-1 cursor-pointer capitalize">
                          {dia === 'terca' ? 'Terça' : dia === 'sabado' ? 'Sábado' : dia.charAt(0).toUpperCase() + dia.slice(1)}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {formData.diasDaSemana.length !== formData.diasPorSemana && (
                    <p className="text-sm text-amber-600 mt-2">
                      Selecione exatamente {formData.diasPorSemana} dias
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Etapa 4: Nível inicial */}
            {currentStep === 4 && (
              <RadioGroup value={formData.nivelInicial} onValueChange={(value) => setFormData({ ...formData, nivelInicial: value })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="sedentario" id="sedentario" />
                    <Label htmlFor="sedentario" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Sedentário</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Não pratico atividades físicas</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="caminho_as_vezes" id="caminho" />
                    <Label htmlFor="caminho" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Caminho às vezes</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Faço caminhadas ocasionais</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="corro_1_3km" id="corro1" />
                    <Label htmlFor="corro1" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Já corro 1-3km</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Consigo correr distâncias curtas</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="corro_5km" id="corro5" />
                    <Label htmlFor="corro5" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Já corro 5km</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Completo 5km regularmente</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <RadioGroupItem value="corro_10km_ou_mais" id="corro10" />
                    <Label htmlFor="corro10" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Já corro 10km ou mais</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Corredor experiente</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}

            {/* Etapa 5: Restrições */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <RadioGroup value={formData.restricoes.toString()} onValueChange={(value) => setFormData({ ...formData, restricoes: value === 'true' })}>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                      <RadioGroupItem value="false" id="nao" />
                      <Label htmlFor="nao" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Não</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Estou apto para treinar</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                      <RadioGroupItem value="true" id="sim" />
                      <Label htmlFor="sim" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Sim</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Tenho alguma restrição</div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>

                {formData.restricoes && (
                  <div className="mt-4">
                    <Label htmlFor="restricoes">Descreva suas restrições (opcional)</Label>
                    <Textarea
                      id="restricoes"
                      placeholder="Ex: problema no joelho, pressão alta, etc."
                      value={formData.restricoesTexto}
                      onChange={(e) => setFormData({ ...formData, restricoesTexto: e.target.value })}
                      className="mt-2"
                      rows={4}
                    />
                    <p className="text-sm text-amber-600 mt-2">
                      ⚠️ Recomendamos consultar um médico antes de iniciar qualquer programa de exercícios
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Etapa 6: Confirmação */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h3 className="font-semibold mb-3">Resumo do seu plano:</h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <span className="font-medium">Objetivo:</span>{' '}
                      {formData.objetivo === 'iniciar' && 'Começar a correr'}
                      {formData.objetivo === '5k' && 'Correr 5km'}
                      {formData.objetivo === '10k' && 'Correr 10km'}
                      {formData.objetivo === '21k' && 'Meia Maratona (21km)'}
                      {formData.objetivo === '42k' && 'Maratona (42km)'}
                    </li>
                    <li>
                      <span className="font-medium">Prazo:</span> {formData.prazo} semanas
                    </li>
                    <li>
                      <span className="font-medium">Frequência:</span> {formData.diasPorSemana} dias por semana
                    </li>
                    <li>
                      <span className="font-medium">Dias:</span>{' '}
                      {formData.diasDaSemana.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')}
                    </li>
                    <li>
                      <span className="font-medium">Nível atual:</span> {formData.nivelInicial.replace(/_/g, ' ')}
                    </li>
                  </ul>
                </div>

                <div className="p-4 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Vamos gerar um plano personalizado com {formData.prazo} semanas de treinos, 
                    adaptado ao seu nível e objetivo. Você poderá ajustar o plano semanalmente 
                    com base no seu desempenho.
                  </p>
                </div>
              </div>
            )}

            {/* Botões de navegação */}
            <div className="flex gap-3 mt-6">
              {currentStep > 1 && (
                <Button variant="outline" onClick={handleBack} disabled={loading}>
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              )}
              
              {currentStep < TOTAL_STEPS ? (
                <Button
                  onClick={handleNext}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={
                    (currentStep === 3 && formData.diasDaSemana.length !== formData.diasPorSemana) ||
                    loading
                  }
                >
                  Próximo
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gerando plano...
                    </>
                  ) : (
                    'Gerar meu plano'
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
