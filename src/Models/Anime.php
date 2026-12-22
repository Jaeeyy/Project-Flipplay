<?php

namespace FlipPlay\Models;

class Anime extends Media
{
    private int $episodes;
    private float $score;
    private string $status;

    public function __construct(
        string $id,
        string $title,
        string $genre,
        int $releaseYear,
        int $episodes,
        float $score,
        string $status
    ) {
        parent::__construct($id, $title, $genre, $releaseYear);
        $this->episodes = $episodes;
        $this->score = $score;
        $this->status = $status;
    }

    public function getEpisodes(): int { return $this->episodes; }
    public function getScore(): float { return $this->score; }
    public function getStatus(): string { return $this->status; }

    public function getDetails(): string
    {
        return "ID: {$this->id}\nJudul: {$this->title}\nGenre: {$this->genre}\nTahun: {$this->releaseYear}\nEpisode: {$this->episodes}\nRating: {$this->score}\nStatus: {$this->status}";
    }
}
