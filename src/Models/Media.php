<?php


namespace FlipPlay\Models;

abstract class Media
{
    protected string $id;
    protected string $title;
    protected string $genre;
    protected int $releaseYear;

    public function __construct(string $id, string $title, string $genre, int $releaseYear)
    {
        $this->id = $id;
        $this->title = $title;
        $this->genre = $genre;
        $this->releaseYear = $releaseYear;
    }

    public function getId(): string { return $this->id; }
    public function getTitle(): string { return $this->title; }
    public function getGenre(): string { return $this->genre; }
    public function getReleaseYear(): int { return $this->releaseYear; }

    // polimorph //
    abstract public function getDetails(): string;
}
