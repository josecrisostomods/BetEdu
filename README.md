# 🎲 BetEdu (TruthBet Educational Platform)

BetEdu é uma plataforma educacional desenvolvida para simular ambientes de apostas e, principalmente, **conscientizar os usuários sobre as armadilhas psicológicas e matemáticas** presentes nestes sistemas. Ao invés de um cassino real, o BetEdu é uma ferramenta de aprendizado prático que expõe os gatilhos usados pelas plataformas reais para prender a atenção e o dinheiro dos jogadores.

## 🚀 Funcionalidades Principais

O projeto conta com diversas funcionalidades projetadas para simular e educar o usuário sobre o ambiente de apostas:

### 👤 1. Gestão de Usuários e Carteira Virtual
- **Autenticação Simples**: Cadastro básico de usuários para isolar os dados das sessões.
- **Carteira Educacional (Wallet)**: Todo usuário inicia com um saldo virtual fictício (ex: $1.000,00). O objetivo é tentar manter o saldo ou observar como ele se comporta matematicamente a longo prazo.

### 🎮 2. Simulação de Jogos e Apostas
O sistema simula os principais jogos encontrados no mercado, permitindo apostas controladas com cálculos reais de probabilidade:
- ROULETTE (Roleta)
- SLOTS (Caça-níqueis)
- CRASH (Gráfico que sobe e quebra)
- SPORTS (Apostas Esportivas - com margem de lucro "overround" embutida)
- BLACKJACK (Vinte-e-um)

### 🧠 3. Rastreamento de Gatilhos Psicológicos (Psychological Triggers)
Essa é a principal funcionalidade educacional do sistema. A plataforma monitora as ações do usuário em tempo real e identifica comportamentos que ativam vieses cognitivos:
- **GAMBLERS_FALLACY (Falácia do Apostador)**: Achar que, por ter perdido várias vezes, a próxima aposta tem mais chance de ganhar.
- **NEAR_MISS (Quase-vitória)**: Quando o resultado do jogo chega "quase" lá (ex: dois símbolos iguais num slot e o terceiro logo acima do alvo), causando a falsa sensação de que a vitória está próxima.
- **FOMO (Fear Of Missing Out)**: Medo de ficar de fora, ativado por pressão de tempo ou falsas notificações de ganho de terceiros.
- **ILLUSION_OF_CONTROL (Ilusão de Controle)**: O jogador acha que a forma como clica ou escolhe os números afeta jogos puramente aleatórios.

### ⏱️ 4. Monitoramento de Sessões de Jogo
- Rastreia o momento de início e término das sessões de jogo, mapeando o tempo logado.
- Demonstra ao usuário o quão rápido o tempo passa durante os jogos, alertando sobre a **perda da noção de tempo**.

### 📊 5. Dashboard e Histórico de Apostas
- Histórico completo de todas as apostas realizadas (Vitória/Derrota, valor apostado, multiplicador/odd).
- Gráficos e visualizações para o usuário entender como a matemática do jogo (House Edge) sempre favorece a casa no longo prazo.

---

## 🛠️ Tecnologias Utilizadas

**Backend:**
- Java 17
- Spring Boot 3
- Spring Data JPA
- PostgreSQL (Produção/Docker) / H2 (Memória para desenvolvimento local)
- Maven

**Frontend:**
- React 19 (com Vite)
- Bootstrap (Estilização)
- Zustand (Gerenciamento de Estado)
- Framer Motion (Animações e interações dinâmicas)
- Recharts (Geração de gráficos educativos)
- Lucide React (Ícones)
- React Router DOM (Roteamento)

**Infraestrutura:**
- Docker & Docker Compose

---

## 🐳 Como Rodar o Projeto com Docker

Para facilitar o uso e garantir que o projeto funcione independentemente da máquina (Windows, Mac ou Linux), tudo está configurado via Docker.

### Pré-requisitos
- Ter o **Docker** e o **Docker Desktop** (ou Docker Compose) instalados e em execução.

### Passos
1. Abra o terminal na raiz do projeto (onde está o arquivo `docker-compose.yml`).
2. Execute o comando:
   ```bash
   docker-compose up --build -d
   ```
3. Aguarde o download e a compilação de todas as imagens.
4. Acesse:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:8080](http://localhost:8080)

Para parar os serviços:
```bash
docker-compose down
```

---

## 💡 Propósito Educacional

O TruthBet **não promove apostas**. Pelo contrário, seu código fonte e suas interfaces são construídas para revelar as regras muitas vezes injustas e as táticas psicológicas utilizadas por operadoras de jogos de azar para viciar usuários. Use esta ferramenta para aprender e disseminar a educação sobre os perigos do vício em apostas.
