export const GAME_TUTORIALS = {
  slots: {
    eyebrow: 'Caca-niqueis',
    title: 'Como jogar Slots',
    summary: 'Gire os tres rolos, compare simbolos e observe como o quase-ganho tenta puxar outra aposta.',
    steps: [
      {
        title: '1. Defina a aposta',
        body: 'Escolha um valor virtual. O saldo e descontado antes do giro para mostrar o custo real de cada tentativa.',
        insight: 'O valor pequeno parece leve, mas repeticao rapida transforma centavos em volume alto.',
      },
      {
        title: '2. Gire os rolos',
        body: 'Tres simbolos iguais pagam pela tabela. Premios maiores aparecem menos vezes e compensam probabilidades pequenas.',
        insight: 'Multiplicador alto nao e vantagem: ele costuma sinalizar raridade.',
      },
      {
        title: '3. Identifique o quase-ganho',
        body: 'Quando dois simbolos combinam e o terceiro falha, o resultado parece quase uma vitoria.',
        insight: 'Pela pesquisa de near-miss, esse tipo de perda pode aumentar a motivacao para continuar.',
      },
      {
        title: '4. Cuidado com perdas celebradas',
        body: 'Em slots reais, luzes e sons podem comemorar retornos pequenos mesmo quando o saldo liquido caiu.',
        insight: 'Compare sempre retorno com valor apostado. Se voltou menos do que saiu, foi perda.',
      },
    ],
  },
  tigerFortune: {
    eyebrow: 'Tiger Fortune',
    title: 'Como jogar Tiger Fortune',
    summary: 'Gire uma grade 3x3, procure linhas premiadas e observe como tema, som e simbolos raros aumentam expectativa.',
    steps: [
      {
        title: '1. Defina o valor',
        body: 'Escolha uma aposta virtual. O valor e descontado antes do giro para deixar claro que cada rodada tem custo.',
        insight: 'Giros rapidos encurtam a pausa racional entre uma decisao e outra.',
      },
      {
        title: '2. Leia as 5 linhas',
        body: 'O jogo paga tres linhas horizontais e duas diagonais com tres simbolos compativeis.',
        insight: 'A grade 3x3 fica simples de entender, mas a margem estatistica continua existindo.',
      },
      {
        title: '3. Entenda o Tigre Wild',
        body: 'O Tigre substitui outros simbolos e pode melhorar uma linha, mas ele tambem e raro.',
        insight: 'Simbolo poderoso cria expectativa. Ele nao torna a proxima rodada mais provavel.',
      },
      {
        title: '4. Conte quase-ganho como perda',
        body: 'Dois simbolos bons ou um Tigre solto podem parecer progresso, mas a linha incompleta nao paga.',
        insight: 'Esse e o vies de quase-ganho: parecer perto nao altera a chance seguinte.',
      },
      {
        title: '5. Use como simulador',
        body: 'O objetivo aqui e estudar volatilidade, saldo e gatilhos visuais, nao estimular aposta real.',
        insight: 'Bonito por fora, probabilistico por dentro.',
      },
    ],
  },
  roulette: {
    eyebrow: 'Roleta europeia',
    title: 'Como jogar Roleta',
    summary: 'Escolha uma cor, gire a roda e veja como o zero verde muda a matematica do jogo.',
    steps: [
      {
        title: '1. Escolha a cor',
        body: 'Nesta simulacao, clicar em qualquer numero vermelho ou preto seleciona a cor correspondente.',
        insight: 'A escolha da cor e uma decisao, mas nao e controle sobre o resultado.',
      },
      {
        title: '2. Entenda o zero',
        body: 'Vermelho e preto tem 18 casas cada, mas existe uma casa verde: o zero.',
        insight: 'O zero faz a chance real de cada cor ser cerca de 48,6%, nao 50%.',
      },
      {
        title: '3. Historico nao preve futuro',
        body: 'Os ultimos giros aparecem para estudo, mas a roleta nao tem memoria.',
        insight: 'Achar que uma cor esta atrasada e a falacia do jogador.',
      },
      {
        title: '4. Trocas demais ensinam',
        body: 'Mudar aposta muitas vezes antes do giro ativa o alerta de ilusao de controle.',
        insight: 'Trocar no ultimo segundo pode aliviar ansiedade, mas nao muda o RNG.',
      },
    ],
  },
  crash: {
    eyebrow: 'Crash',
    title: 'Como jogar Crash',
    summary: 'Acompanhe o multiplicador subir, saque antes da quebra e perceba a pressao do FOMO.',
    steps: [
      {
        title: '1. Aposte antes da subida',
        body: 'Depois de iniciar, o multiplicador cresce ate um ponto oculto de crash.',
        insight: 'O ponto de quebra ja foi definido antes de voce ver a animacao.',
      },
      {
        title: '2. Saque a tempo',
        body: 'Se voce sacar antes do crash, recebe aposta vezes multiplicador atual.',
        insight: 'Esperar mais aumenta retorno potencial, mas tambem aumenta chance de perder tudo.',
      },
      {
        title: '3. Ignore a prova social',
        body: 'Jogadores ficticios sacando alto simulam a sensacao de que "todo mundo esta ganhando".',
        insight: 'Ver outro usuario ganhar nao melhora sua rodada nem reduz a margem.',
      },
      {
        title: '4. Observe a urgencia',
        body: 'A linha sobe de forma dramatica para acelerar decisao e reduzir pausa.',
        insight: 'Pressa e interface tambem fazem parte da experiencia de risco.',
      },
    ],
  },
  sports: {
    eyebrow: 'Apostas esportivas',
    title: 'Como apostar em Esportes',
    summary: 'Compare odds, retorno potencial e margem embutida antes de confirmar uma selecao.',
    steps: [
      {
        title: '1. Escolha um mercado',
        body: 'Cada mercado oferece resultados possiveis, como vencedor, gols ou ambos marcam.',
        insight: 'Mercados diferentes tem margens e riscos diferentes.',
      },
      {
        title: '2. Leia a odd',
        body: 'A odd mostra quanto uma aposta vencedora retorna. Odd 2.10 retorna 2,10 vezes o valor apostado.',
        insight: 'Odd alta chama atencao pelo premio, mas costuma indicar chance menor.',
      },
      {
        title: '3. Converta em probabilidade',
        body: 'O app mostra a chance implicita. Somando todas as opcoes, o total passa de 100%.',
        insight: 'O excedente e o overround, a margem embutida da casa.',
      },
      {
        title: '4. Revise no boletim',
        body: 'O boletim destaca selecao, valor e retorno potencial antes da aposta.',
        insight: 'Confirmar com calma reduz decisao por impulso, FOMO ou ancoragem no premio.',
      },
    ],
  },
  blackjack: {
    eyebrow: 'Blackjack',
    title: 'Como jogar Blackjack',
    summary: 'Some cartas, tente chegar perto de 21 e aprenda quando pedir ou manter.',
    steps: [
      {
        title: '1. Comece a rodada',
        body: 'Voce e o dealer recebem duas cartas. Uma carta do dealer fica oculta enquanto voce decide.',
        insight: 'A informacao incompleta e parte central do jogo.',
      },
      {
        title: '2. Peca carta ou mantenha',
        body: 'Pedir carta aumenta sua pontuacao. Manter encerra sua vez e deixa o dealer jogar.',
        insight: 'Passar de 21 estoura a mao e perde automaticamente.',
      },
      {
        title: '3. Nao confunda sequencia com previsao',
        body: 'Ganhar algumas rodadas pode dar a sensacao de mao quente.',
        insight: 'Boa sequencia curta pode ser variancia, nao habilidade nova.',
      },
      {
        title: '4. Cuidado com apostas dobradas',
        body: 'Dobrar depois de perder ativa o alerta de Martingale.',
        insight: 'Perseguir prejuizo faz a aposta crescer rapido e nao remove a margem.',
      },
    ],
  },
};
