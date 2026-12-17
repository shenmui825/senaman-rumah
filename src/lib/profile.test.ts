import { describe, expect, it } from 'vitest'
import { ageOn, bmiLabel, bodyMassIndex, restingCalories } from './profile'

describe('profile', () => {
  it('counts age in full years', () => {
    expect(ageOn('1990-12-17', '2026-12-16')).toBe(35)
    expect(ageOn('1990-12-17', '2026-12-17')).toBe(36)
  })

  it('works out BMI and its category', () => {
    expect(bodyMassIndex(70, 170)).toBeCloseTo(24.22, 2)
    expect([18.4, 18.5, 24.9, 24.96, 29.9, 30].map(bmiLabel)).toEqual([
      'Kurang berat', 'Normal', 'Normal', 'Berlebihan berat', 'Berlebihan berat', 'Obes',
    ])
  })

  it('works out resting calories', () => {
    expect(restingCalories('male', 70, 170, 30)).toBe(1617.5)
    expect(restingCalories('female', 70, 170, 30)).toBe(1451.5)
  })
})
