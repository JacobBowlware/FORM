import { ExerciseSetInput, ExerciseSetRecord } from './ExerciseSetRecord';

export interface WorkoutExercise {
  id: string;
  name: string;
  category: string;
  sets: ExerciseSetRecord[];
}

export interface WorkoutExerciseInput {
  name: string;
  category: string;
  sets: ExerciseSetInput[];
}