import os

filepath = r'c:\Users\Usuario\Downloads\BetEdu\frontend\src\components\Games.css'

with open(filepath, 'a', encoding='utf-8') as f:
    f.write('''
/* Responsividade Mobile para os Jogos */
@media (max-width: 576px) {
  .slot-reel {
    width: 75px;
    height: 95px;
    font-size: 2.5rem;
  }
  
  .blackjack-card {
    width: 45px;
    height: 65px;
    font-size: 1.1rem;
  }

  .roulette-grid {
    min-width: 480px;
    grid-template-columns: 45px repeat(12, 1fr);
    grid-template-rows: repeat(3, 40px);
  }
  
  .grid-cell {
    font-size: 1rem;
  }
  
  .wheel-container {
    width: 200px;
    height: 200px;
    border-width: 10px;
  }
  
  .roulette-result {
    width: 50px;
    height: 50px;
    font-size: 1.25rem !important;
  }

  .sports-market-option {
    min-width: 80px;
    padding: 10px !important;
  }
}
''')
print('CSS appended successfully!')
