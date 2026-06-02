import os

filepath = r'c:\Users\Usuario\Downloads\BetEdu\frontend\src\components\Games.css'

with open(filepath, 'a', encoding='utf-8') as f:
    f.write('''
/* Melhorias extras de responsividade na Roleta e Slots */
@media (max-width: 576px) {
  .slot-reel {
    width: 65px !important;
    height: 80px !important;
    font-size: 2rem !important;
  }
  
  .game-screen {
    padding: 1.5rem !important;
  }
  
  .roulette-grid-wrapper {
    /* Mostra de forma sutil que dá pra arrastar para os lados no mobile */
    box-shadow: inset -10px 0 10px -10px rgba(255,255,255,0.3);
    padding-bottom: 15px;
  }
}
''')
print('Extra CSS appended successfully!')
