<?php

declare(strict_types=1);

namespace FlipPlay\Services;

use FlipPlay\Models\Media;

class MediaLibrary
{
    /** @var Media[] */
    private array $mediaItems = [];

    public function addMedia(Media $media): bool
    {
        if ($this->findById($media->getId()) !== null) {
            return false;
        }
        $this->mediaItems[] = $media;
        return true;
    }

    /** @return Media[] */
    public function getAllMedia(): array { return $this->mediaItems; }

    public function findById(string $id): ?Media
    {
        foreach ($this->mediaItems as $media) {
            if ($media->getId() === $id) return $media;
        }
        return null;
    }

    public function searchByTitle(string $keyword): array
    {
        $results = [];
        foreach ($this->mediaItems as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                $results[] = $media;
            }
        }
        return $results;
    }

    /** @return Media[] */
    public function getUserCollection(array $mediaIds): array
    {
        $collection = [];
        foreach ($mediaIds as $id) {
            $media = $this->findById($id);
            if ($media !== null) $collection[] = $media;
        }
        return $collection;
    }
}
