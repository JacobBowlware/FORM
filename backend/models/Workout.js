import mongoose from "mongoose";

const exerciseSetSchema = new mongoose.Schema(
    {
        weight: {
            type: Number,
            min: 0,
            default: null,
        },
        reps: {
            type: Number,
            min: 0,
            default: null,
        }
    }
);

const workoutExerciseSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
        },
        sets: {
            type: [exerciseSetSchema],
            default: [],
        }
        
    }
);

const workoutSchema = mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String, 
            required: true,
        },
        startedAt: {
            type: Date,
            required: true,
        },
        endedAt: {
            type: Date,
            required: true,
        },
        bodyWeight: {
            type: Number,
            min: 0,
            default: null,
        },
        notes: {
            type: String, 
            default: '',
        },
        exercises: {
            type: [workoutExerciseSchema],
            default: []
        }
    },
    {timestamps: true}
)

const Workout = mongoose.model('Workout', workoutSchema);

export default Workout;
