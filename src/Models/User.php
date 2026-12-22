<?php

namespace FlipPlay\Models;

class User
{
    private string $userId;
    private string $name;
    /** @var string[] */
    private array $collection = [];

    public function __construct(string $userId, string $name)
    {
        $this->userId = $userId;
        $this->name = $name;
    }

    public function getName(): string { return $this->name; }
    public function getUserId(): string { return $this->userId; }

    public function addToCollection(string $mediaId): void
    {
        if (!in_array($mediaId, $this->collection, true)) {
            $this->collection[] = $mediaId;
        }
    }

    /** @return string[] */
    public function getCollection(): array { return $this->collection; }
}
