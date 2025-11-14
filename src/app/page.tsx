import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Target, TrendingUp, Calendar, Award, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PaceUp</h1>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#beneficios" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition">
              Benefícios
            </a>
            <a href="#como-funciona" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition">
              Como Funciona
            </a>
            <a href="#planos" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition">
              Planos
            </a>
            <a href="#faq" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link href="/cadastro">
              <Button className="bg-blue-600 hover:bg-blue-700">Começar Agora</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Seu Plano de Corrida <span className="text-blue-600">Personalizado</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Alcance seus objetivos na corrida com treinos adaptados ao seu nível, ritmo e disponibilidade. 
            Do iniciante à maratona, temos o plano perfeito para você.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">
                Criar Conta Grátis
              </Button>
            </Link>
            <Link href="#como-funciona">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Saiba Mais
              </Button>
            </Link>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            7 dias grátis • Cancele quando quiser
          </p>
        </div>
      </section>

      {/* Benefícios */}
      <section id="beneficios" className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
          Por que escolher o PaceUp?
        </h3>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <Target className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>100% Personalizado</CardTitle>
              <CardDescription>
                Planos criados especificamente para seu nível, objetivo e disponibilidade de tempo
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <TrendingUp className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>Ajuste Inteligente</CardTitle>
              <CardDescription>
                Seu plano se adapta semanalmente com base no seu desempenho e feedback
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <Calendar className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>Flexível</CardTitle>
              <CardDescription>
                Escolha quantos dias por semana treinar e quais dias funcionam melhor para você
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <Award className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>Objetivos Claros</CardTitle>
              <CardDescription>
                De iniciante a maratonista: 5km, 10km, 21km ou 42km. Você escolhe sua meta
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <CheckCircle2 className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>Acompanhamento</CardTitle>
              <CardDescription>
                Marque treinos concluídos, registre feedback e veja seu progresso em gráficos
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-500 transition">
            <CardHeader>
              <Users className="w-12 h-12 text-blue-600 mb-4" />
              <CardTitle>Suporte Total</CardTitle>
              <CardDescription>
                Instruções detalhadas para cada treino e dicas para evoluir com segurança
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Como Funciona */}
      <section id="como-funciona" className="bg-gray-50 dark:bg-gray-800 py-20">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Como Funciona
          </h3>
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                1
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Crie sua conta e responda o questionário
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  Conte-nos sobre seu nível atual, objetivo (5km, 10km, 21km, 42km ou começar do zero), 
                  quantos dias pode treinar e seu prazo desejado.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                2
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Receba seu plano personalizado
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  Geramos automaticamente um plano de treinos dividido em semanas, com cada dia 
                  detalhado: tipo de treino, distância, tempo e instruções completas.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                3
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Treine e registre seu progresso
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  A cada treino, marque como concluído e dê feedback sobre a dificuldade. 
                  Acompanhe suas estatísticas e evolução em tempo real.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                4
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Ajuste automático semanal
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  No fim de cada semana, o sistema analisa seu desempenho e ajusta o plano: 
                  reduz se estiver difícil, aumenta se estiver fácil, ou mantém a progressão normal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Planos */}
      <section id="planos" className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
          Escolha Seu Plano
        </h3>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-12">
          Comece com 7 dias grátis. Cancele quando quiser.
        </p>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">Mensal</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">R$ 29,90</span>
                <span className="text-gray-600 dark:text-gray-300">/mês</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Plano de treino personalizado</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Ajuste semanal automático</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Acompanhamento de progresso</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Estatísticas detalhadas</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Suporte por email</span>
                </li>
              </ul>
              <Link href="/cadastro" className="block mt-6">
                <Button className="w-full" variant="outline">
                  Começar Teste Grátis
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-600 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
              Mais Popular
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">Anual</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">R$ 249,90</span>
                <span className="text-gray-600 dark:text-gray-300">/ano</span>
              </div>
              <p className="text-sm text-green-600 font-semibold">
                Economize R$ 109 (30% de desconto)
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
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
                  <span>Acesso antecipado a novos recursos</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>Relatórios mensais personalizados</span>
                </li>
              </ul>
              <Link href="/cadastro" className="block mt-6">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Começar Teste Grátis
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-gray-50 dark:bg-gray-800 py-20">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Perguntas Frequentes
          </h3>
          <div className="max-w-3xl mx-auto space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Como funciona o período de teste?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Você tem 7 dias grátis para testar todos os recursos do PaceUp. Não cobramos nada 
                  durante o período de teste e você pode cancelar a qualquer momento.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Posso mudar meu objetivo depois?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Sim! Você pode criar um novo objetivo a qualquer momento e terá um novo plano 
                  personalizado gerado automaticamente.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">E se eu perder um treino?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Sem problemas! O sistema considera isso no ajuste semanal e adapta o plano para 
                  evitar sobrecarga. Você também pode marcar treinos como não concluídos.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preciso de equipamento especial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Não! Você só precisa de um tênis adequado para corrida. O PaceUp funciona 
                  independente de relógios ou dispositivos GPS, mas você pode registrar seus dados manualmente.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Como cancelo minha assinatura?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Você pode cancelar a qualquer momento direto no seu perfil. Não fazemos perguntas 
                  e você mantém acesso até o fim do período pago.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Pronto para começar sua jornada?
          </h3>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Junte-se a milhares de corredores que já alcançaram seus objetivos com o PaceUp
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-12 py-6">
              Criar Conta Grátis
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-lg">PaceUp</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Seu plano de corrida personalizado para alcançar qualquer objetivo.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#beneficios" className="hover:text-gray-900 dark:hover:text-white">Benefícios</a></li>
                <li><a href="#como-funciona" className="hover:text-gray-900 dark:hover:text-white">Como Funciona</a></li>
                <li><a href="#planos" className="hover:text-gray-900 dark:hover:text-white">Planos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#faq" className="hover:text-gray-900 dark:hover:text-white">FAQ</a></li>
                <li><a href="mailto:suporte@paceup.com.br" className="hover:text-gray-900 dark:hover:text-white">Contato</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="/termos" className="hover:text-gray-900 dark:hover:text-white">Termos de Uso</a></li>
                <li><a href="/privacidade" className="hover:text-gray-900 dark:hover:text-white">Política de Privacidade</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            <p>© 2024 PaceUp. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
