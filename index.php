<?php

declare(strict_types=1);

require_once __DIR__ . '/src/Models/Media.php';
require_once __DIR__ . '/src/Models/Anime.php';
require_once __DIR__ . '/src/Models/User.php';
require_once __DIR__ . '/src/Services/MediaLibrary.php';

use FlipPlay\Models\Anime;
use FlipPlay\Models\User;
use FlipPlay\Services\MediaLibrary;

function printSection(string $title): void
{
    echo "\n" . str_repeat('=', 58) . "\n";
    echo strtoupper($title) . "\n";
    echo str_repeat('=', 58) . "\n";
}

// objek
$library = new MediaLibrary();
$user = new User('U001', 'Anantha');

// media to library
printSection('1. Tambah media ke library');
$sampleAnime = [
    new Anime('A001', 'Attack on Titan', 'Action, Drama', 2013, 25, 9.1, 'Finished'),
    new Anime('A002', 'Jujutsu Kaisen', 'Action, Fantasy', 2020, 24, 8.6, 'Finished'),
    new Anime('A003', 'Frieren: Beyond Journey\'s End', 'Adventure, Fantasy', 2023, 28, 9.3, 'Finished'),
    new Anime('A004', 'Spy x Family', 'Comedy, Action', 2022, 25, 8.5, 'Finished'),
];
foreach ($sampleAnime as $anime) {
    $message = $library->addMedia($anime) ? 'berhasil ditambahkan' : 'ID sudah tersedia';
    echo "{$anime->getTitle()} -> {$message}\n";
}

// tampilan all media
printSection('2. Daftar media tersedia');
foreach ($library->getAllMedia() as $index => $media) {
    echo ($index + 1) . ". {$media->getTitle()} ({$media->getReleaseYear()}) - {$media->getGenre()}\n";
}

// judul
printSection('3. Pencarian media');
$keyword = 'beyond';
$searchResults = $library->searchByTitle($keyword);
echo "Kata kunci: {$keyword}\n";
if ($searchResults === []) {
    echo "Media tidak ditemukan.\n";
} else {
    foreach ($searchResults as $media) echo "Ditemukan: {$media->getTitle()}\n";
}

// detail 1 media
printSection('4. Detail media');
$detail = $library->findById('A003');
echo $detail?->getDetails() ?? "Media tidak ditemukan.\n";
echo "\n";

// koleksi pengguna
printSection('5. Koleksi pengguna');
$user->addToCollection('A001');
$user->addToCollection('A003');
echo "Pengguna: {$user->getName()} ({$user->getUserId()})\n";
$userCollection = $library->getUserCollection($user->getCollection());
foreach ($userCollection as $index => $media) {
    echo ($index + 1) . ". {$media->getTitle()}\n";
}

printSection('Simulasi FlipPlay selesai');
echo "Seluruh proses demo berhasil dijalankan.\n";
