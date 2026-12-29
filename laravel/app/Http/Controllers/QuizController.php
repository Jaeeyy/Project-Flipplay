<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\QuizQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    /**
     * Fetch a new quiz question for the authenticated user.
     */
    public function fetchQuestion(): JsonResponse
    {
        $user = auth('api')->user();

        $correctMedia = Media::whereNotNull('synopsis')
            ->where('synopsis', '!=', '')
            ->inRandomOrder()
            ->first();

        if (!$correctMedia) {
            return response()->json([
                'message' => 'No media with synopsis available for quiz.',
            ], 422);
        }

        $distractors = Media::where('id', '!=', $correctMedia->id)
            ->inRandomOrder()
            ->limit(3)
            ->get();

        if ($distractors->count() < 3) {
            return response()->json([
                'message' => 'Catalog must contain at least 4 media items to generate a quiz question.',
            ], 422);
        }

        $options = $distractors->push($correctMedia)
            ->shuffle()
            ->values()
            ->map(fn (Media $media) => [
                'id' => $media->id,
                'title' => $media->title,
            ]);

        $question = QuizQuestion::create([
            'user_id' => $user->id,
            'correct_media_id' => $correctMedia->id,
        ]);

        return response()->json([
            'question_id' => $question->id,
            'synopsis' => $correctMedia->synopsis,
            'options' => $options,
        ], 201);
    }

    /**
     * Submit an answer for a specific quiz question.
     */
    public function submitAnswer(Request $request, QuizQuestion $question): JsonResponse
    {
        $user = auth('api')->user();

        if ($question->user_id !== $user->id) {
            return response()->json([
                'message' => 'Forbidden: you can only answer your own questions.',
            ], 403);
        }

        if ($question->user_answer_media_id !== null || $question->is_correct !== null) {
            return response()->json([
                'message' => 'This question has already been answered.',
            ], 409);
        }

        $validated = $request->validate([
            'media_id' => ['required', 'integer', 'exists:media,id'],
        ]);

        $selectedMediaId = (int) $validated['media_id'];
        $isCorrect = $selectedMediaId === (int) $question->correct_media_id;

        $question->update([
            'user_answer_media_id' => $selectedMediaId,
            'is_correct' => $isCorrect,
        ]);

        $correctMedia = $question->correctMedia;

        return response()->json([
            'question_id' => $question->id,
            'is_correct' => $isCorrect,
            'user_answer_media_id' => $selectedMediaId,
            'correct_media' => [
                'id' => $correctMedia->id,
                'title' => $correctMedia->title,
                'file_path' => $correctMedia->file_path,
            ],
        ]);
    }

    /**
     * Get the authenticated user's quiz score.
     */
    public function score(): JsonResponse
    {
        $user = auth('api')->user();

        $score = QuizQuestion::where('user_id', $user->id)
            ->where('is_correct', true)
            ->count();

        $totalAnswered = QuizQuestion::where('user_id', $user->id)
            ->whereNotNull('is_correct')
            ->count();

        return response()->json([
            'score' => $score,
            'total_answered' => $totalAnswered,
        ]);
    }
}
