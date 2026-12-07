export interface ExerciseSetRecord {
  id: string;
  weight: number | null;
  reps: number | null;
}

export interface ExerciseSetInput {
  weight: number | null;
  reps: number | null;
}