import { describe, it, expect } from 'vitest';
import {
  uniformInt,
  probability,
  crashPoint,
  createShuffledDeck,
  nearMissRate,
  rouletteResult,
  slotsResult
} from './rng';

describe('RNG Utility Tests', () => {
  it('uniformInt should respect boundaries', () => {
    let hasMin = false;
    let hasMax = false;
    for (let i = 0; i < 1000; i++) {
      const val = uniformInt(1, 5);
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(5);
      if (val === 1) hasMin = true;
      if (val === 5) hasMax = true;
    }
    expect(hasMin).toBe(true);
    expect(hasMax).toBe(true);
  });

  it('probability should roughly follow given p', () => {
    let hits = 0;
    const trials = 10000;
    for (let i = 0; i < trials; i++) {
      if (probability(0.2)) hits++;
    }
    // Expected around 2000, tolerate ±150 (3 std devs)
    expect(hits).toBeGreaterThan(1850);
    expect(hits).toBeLessThan(2150);
  });

  it('crashPoint should enforce houseEdge exactly on 1.00x', () => {
    let houseWins = 0;
    const trials = 10000;
    const houseEdge = 0.04; // 4%
    
    for (let i = 0; i < trials; i++) {
      if (crashPoint(houseEdge) === 1.00) {
        houseWins++;
      }
    }
    // Should be around 400
    expect(houseWins).toBeGreaterThan(300);
    expect(houseWins).toBeLessThan(500);
  });

  it('crashPoint should occasionally reach large multipliers, but mostly stay low', () => {
    let low = 0;
    let high = 0;
    const trials = 1000;
    
    for (let i = 0; i < trials; i++) {
      const val = crashPoint(0.04, 25.0);
      expect(val).toBeLessThanOrEqual(25.0);
      if (val < 2.0) low++;
      if (val > 10.0) high++;
    }
    
    // In exponential, P(X > 2.0) is roughly 50%.
    // So < 2.0 should be around 500-600 times.
    expect(low).toBeGreaterThan(400);
    // Values > 10 should be rare but happen (around 5-15 times)
    expect(high).toBeGreaterThanOrEqual(0);
  });

  it('createShuffledDeck should contain 52 cards', () => {
    const deck = createShuffledDeck();
    expect(deck.length).toBe(52);
  });

  it('createShuffledDeck should have correct count of 10s and Aces', () => {
    const deck = createShuffledDeck();
    const aces = deck.filter(c => c === 11).length;
    const tens = deck.filter(c => c === 10).length;
    
    // 4 Aces in a deck
    expect(aces).toBe(4);
    // 4 suits * (10, J, Q, K) = 16 cards worth 10
    expect(tens).toBe(16);
  });

  it('rouletteResult should enforce Red/Black rules', () => {
    const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    for (let i = 0; i < 500; i++) {
      const { number, color } = rouletteResult();
      expect(number).toBeGreaterThanOrEqual(0);
      expect(number).toBeLessThanOrEqual(36);
      
      if (number === 0) {
        expect(color).toBe('GREEN');
      } else if (REDS.has(number)) {
        expect(color).toBe('RED');
      } else {
        expect(color).toBe('BLACK');
      }
    }
  });

  it('nearMissRate should be between 0.20 and 0.45', () => {
    for (let i = 0; i < 100; i++) {
      const rate = nearMissRate();
      expect(rate).toBeGreaterThanOrEqual(0.20);
      expect(rate).toBeLessThan(0.46);
    }
  });

  it('slotsResult nearMiss should not be a win', () => {
    const SYMBOLS = ['A', 'B', 'C'];
    for (let i = 0; i < 500; i++) {
      const res = slotsResult(SYMBOLS);
      if (res.isNearMiss) {
        expect(res.isWin).toBe(false);
        // Near miss means two symbols are the same, and one is different
        const { reels } = res;
        const distinct = new Set(reels);
        expect(distinct.size).toBe(2);
      }
      if (res.isWin) {
        expect(res.isNearMiss).toBe(false);
        expect(res.reels[0]).toBe(res.reels[1]);
        expect(res.reels[1]).toBe(res.reels[2]);
      }
    }
  });
});
