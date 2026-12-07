import express from 'express';
import mongoose from 'mongoose';
import Workout from '../models/Workout.js';

const router = express.Router();

const serializeWorkout = (workout) => ({
    id: workout._id.toString(),
    name: workout.name,
    startedAt: workout.startedAt.toISOString(),
    endedAt: workout.endedAt.toISOString(),
    bodyWeight: workout.bodyWeight ?? null,
    notes: workout.notes,
    exercises: workout.exercises.map((exercise) => ({
        id: exercise._id.toString(),
        name: exercise.name,
        category: exercise.category,
        sets: exercise.sets.map((set) => ({
            id: set._id.toString(),
            weight: set.weight ?? null,
            reps: set.reps ?? null,
        })),
    })),
    createdAt: workout.createdAt.toISOString(),
    updatedAt: workout.updatedAt.toISOString(),
});

const requireAuth = (req, res) => {
    if (!req.auth?.userId) {
        res.status(401).json({ message: 'Authentication required.' });
        return false;
    }
    return true;
};

router.get('/all', async (req, res) => {
    if (!requireAuth(req, res)) return;

    const workouts = await Workout.find({ userId: req.auth.userId })
        .sort({ endedAt: -1 });
    res.json(workouts.map(serializeWorkout));
});

router.get('/:id', async (req, res) => {
    if (!requireAuth(req, res)) return;
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid workout ID.' });
    }

    const workout = await Workout.findOne({
        _id: req.params.id,
        userId: req.auth.userId,
    });

    if (!workout) {
        return res.status(404).json({ message: 'Workout not found.' });
    }

    return res.json(serializeWorkout(workout));
});

router.post('/', async (req, res) => {
    if (!requireAuth(req, res)) return;

    const { name, startedAt, endedAt, bodyWeight, notes, exercises } = req.body;
    const workout = await Workout.create({
        userId: req.auth.userId,
        name,
        startedAt,
        endedAt,
        bodyWeight,
        notes,
        exercises,
    });

    return res.status(201).json(serializeWorkout(workout));
});

export default router;