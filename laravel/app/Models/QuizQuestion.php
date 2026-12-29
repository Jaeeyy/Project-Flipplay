<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuizQuestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'correct_media_id',
        'user_answer_media_id',
        'is_correct',
    ];

    protected function casts(): array
    {
        return [
            'is_correct' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function correctMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'correct_media_id');
    }

    public function userAnswerMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'user_answer_media_id');
    }
}
