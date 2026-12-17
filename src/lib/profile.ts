export type Sex = 'male' | 'female'
export const SEX: Record<Sex, string> = { male: 'Lelaki', female: 'Perempuan' }

/** BMI categories and the resting energy formula are for adults. */
export const ADULT_AGE = 18

/** Full years between two "YYYY-MM-DD" days. */
export function ageOn(birthDate: string, today: string) {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4))
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years
}

export const bodyMassIndex = (kg: number, cm: number) => kg / (cm / 100) ** 2

/** World Health Organization adult categories. */
export function bmiLabel(bmi: number) {
  const rounded = Math.round(bmi * 10) / 10
  if (rounded < 18.5) return 'Kurang berat'
  if (rounded < 25) return 'Normal'
  return rounded < 30 ? 'Berlebihan berat' : 'Obes'
}

/** Energy used in a day at complete rest, in kcal (Mifflin-St Jeor). */
export const restingCalories = (sex: Sex, kg: number, cm: number, age: number) =>
  10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161)
