import axios from 'axios';
import type { WorkoutExercise } from '../models/WorkoutExercise';
import type { CreateWorkoutInput, WorkoutRecord } from '../models/WorkoutRecord';
import { getAuthConfig } from './AuthService';

const API_URL = process.env.REACT_APP_API_URL?.replace(/\/$/, '');
const WORKOUTS_URL = `${API_URL}/workout`;

export const getWorkouts = async (accessToken: string): Promise<WorkoutRecord[]> => {
  const response = await axios.get<WorkoutRecord[]>(
    `${WORKOUTS_URL}/all`,
    getAuthConfig(accessToken)
  );
  return response.data;
};

// Get a specific workout by its Id
export const getWorkoutById = async (id: string, accessToken: string): Promise<WorkoutRecord | undefined> => {
  const response = await axios.get<WorkoutRecord | null>(
    `${WORKOUTS_URL}/${encodeURIComponent(id)}`,
    getAuthConfig(accessToken)
  );

  return response.data ?? undefined;
};

// Save a new workout record
export const saveWorkout = async (input: CreateWorkoutInput, accessToken: string): Promise<WorkoutRecord> => {
  const response = await axios.post<WorkoutRecord>(
    WORKOUTS_URL,
    input,
    getAuthConfig(accessToken)
  );

  return response.data;
};

export const getMostRecentExercise = async (name: string, accessToken: string): Promise<WorkoutExercise | undefined> => {
  const workouts = await getWorkouts(accessToken);
  const newestFirst = [...workouts].sort(
    (first, second) =>
      new Date(second.endedAt).getTime() - new Date(first.endedAt).getTime()
  );

  for (const workout of newestFirst) {
    const exercise = workout.exercises.find(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    );
    if (exercise) {
      return exercise;
    }
  }

  return undefined;
};
