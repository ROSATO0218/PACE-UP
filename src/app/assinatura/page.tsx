'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, CheckCircle2, Crown } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import type { User } from '@/lib/supabase/client';

export default function AssinaturaPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const userData = await getCurrentUser();
      if (!userData) {
        router.push('/login');
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    } finally {
      setLoading(false);
    }
  }

  const statusLabel = {
    trial: 'Período de Teste',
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

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Minha Assinatura
        </h2>

        {/* Status Atual */}
        {user && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Status da Assinatura</CardTitle>
                  <CardDescription>Informações do seu plano atual</CardDescription>
                </div>
                <Badge className={statusColor[user.status_assinatura]}>
                  {statusLabel[user.status_assinatura]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Plano:</span>{' '}
                  {user.tipo_plano === 'mensal' ? 'Mensal' : user.tipo_plano === 'anual' ? 'Anual' : 'Trial'}
                </p>
                {user.data_inicio_assinatura && (
                  <p>
                    <span className="font-medium">Início:</span>{' '}
                    {new Date(user.data_inicio_assinatura).toLocaleDateString('pt-BR')}
                  </p>
                )}
                {user.data_fim_assinatura && (
                  <p>
                    <span className="font-medium">Renovação:</span>{' '}
                    {new Date(user.data_fim_assinatura).toLocaleDateString('pt-BR')}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Planos Disponíveis */}
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Planos Disponíveis
        </h3>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Mensal</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">R$ 29,90</span>
                <span className="text-gray-600 dark:text-gray-300">/mês</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Plano personalizado completo</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Ajuste semanal automático</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Estatísticas e progresso</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Suporte por email</span>
                </li>
              </ul>
              <Button className="w-full" variant="outline">
                Assinar Plano Mensal
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-600 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
              <Crown className="w-4 h-4" />
              Recomendado
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">Anual</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">R$ 249,90</span>
                <span className="text-gray-600 dark:text-gray-300">/ano</span>
              </div>
              <p className="text-sm text-green-600 font-semibold">
                Economize R$ 109 (30% de desconto)
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Tudo do plano mensal</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>30% de desconto</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Suporte prioritário</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Acesso antecipado a recursos</span>
                </li>
              </ul>
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                Assinar Plano Anual
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-8">
          Pagamento seguro processado por gateway confiável. Cancele quando quiser.
        </p>
      </main>
    </div>
  );
}
