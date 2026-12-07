import { WorkoutExercise, WorkoutExerciseInput } from './WorkoutExercise';

export interface WorkoutRecord {
  id: string;
  name: string;
  startedAt: string;
  endedAt: string;
  bodyWeight: number | null;
  notes: string;
  exercises: WorkoutExercise[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWorkoutInput {
  name: string;
  startedAt: string;
  endedAt: string;
  bodyWeight?: number;
  notes: string;
  exercises: WorkoutExerciseInput[];
}

export const getWorkoutDurationMinutes = (
  workout: Pick<WorkoutRecord, 'startedAt' | 'endedAt'>
) =>
  Math.max(
    1,
    Math.round(
      (new Date(workout.endedAt).getTime() -
        new Date(workout.startedAt).getTime()) /
        60000
    )
  );